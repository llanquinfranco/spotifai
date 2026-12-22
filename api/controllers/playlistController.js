const asyncHandler = require("express-async-handler");
const mongoose = require("mongoose");
const Playlist = require("../models/Playlist");
const { extraerIdPlaylist } = require("../services/spotifyPlaylistService");
const { resolverPlaylistApify } = require("../services/apifyPlaylistService");

const parsePositiveInteger = (value, fallback) => {
    const parsed = Number(value);
    return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : fallback;
};

/**
 *  @route   GET /api/playlists
 *  @desc    Listar todas las playlists paginadas
 *  @access  Público
 */
const getPlaylists = asyncHandler(async (req, res) => {
    const page = parsePositiveInteger(req.query.page, 1);
    const limit = Math.min(parsePositiveInteger(req.query.limit, 3), 50);
    const skip = (page - 1) * limit;

    const [playlists, total] = await Promise.all([
        Playlist.find()
            .select("-canciones")
            .sort({ nombre: 1, _id: 1 })
            .collation({ locale: "es", strength: 1 })
            .skip(skip)
            .limit(limit),
        Playlist.countDocuments(),
    ]);
    
    const totalPages = Math.ceil(total / limit);
    res.status(200).json({
        playlists,
        page,
        limit,
        total,
        totalPages,
        hasMore: page < totalPages,
    });
});

/**
 *  @route   GET /api/playlists/random
 *  @desc    Obtener detalle de una playlist random
 *  @access  Público
 */
const getRandomPlaylist = asyncHandler(async (req, res) => {
    const [playlist] = await Playlist.aggregate([
        { $sample: { size: 1 } },
        {
            $addFields: {
                cantidadCanciones: { $size: { $ifNull: ["$canciones", []] } },
            },
        },
        { $project: { canciones: 0 } },
    ]);
    if (!playlist) {
        return res.status(404).json({ message: "No hay playlists disponibles" });
    }
    res.status(200).json(playlist);
});

/**
 *  @route   GET /api/playlists/:id
 *  @desc    Obtener detalle de una playlist por ID
 *  @access  Público
 */
const getPlaylistById = asyncHandler(async (req, res) => {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: "El ID proporcionado no tiene un formato válido" });
    }
    const playlist = await Playlist.findById(id);
    if (!playlist) {
        return res.status(404).json({ message: "Playlist no encontrada" });
    }
    res.status(200).json(playlist);
});

/**
 *  @route   POST /api/playlists
 *  @desc    Crear una nueva playlist
 *  @access  Privado (JWT)
 */
const createPlaylist = asyncHandler(async (req, res) => {
    const { playlistSpotifyUrl, categoria } = req.body;

    // Validación preventiva antes de persistir
    if (typeof categoria !== "string" || !categoria.trim()) {
        return res.status(400).json({ message: "La categoría es obligatoria" });
    }

    if (typeof playlistSpotifyUrl !== "string" || !playlistSpotifyUrl.trim()) {
        return res.status(400).json({ message: "La URL de Spotify es obligatoria" });
    }
    
    const urlLimpia = playlistSpotifyUrl.trim();
    const idPlaylistSpotify = extraerIdPlaylist(urlLimpia);
    if (!idPlaylistSpotify) {
        return res.status(400).json({ message: "La URL de playlist de Spotify no es válida" });
    }

    const existente = await Playlist.findOne({ idPlaylistSpotify });
    if (existente) {
        return res.status(409).json({ message: "Esa playlist ya está cargada" });
    }
    
    let datosApify;
    try {
        datosApify = await resolverPlaylistApify(urlLimpia);
    } catch (error) {
        console.error("Error creando playlist desde Apify:", error.message);
        const status = [400, 500, 504].includes(error.status) ? error.status : 502;
        const message =
            status === 504
                ? "Apify tardó demasiado en procesar la playlist. Probá de nuevo más tarde."
                : status === 400
                    ? error.message
                    : "No se pudo importar la playlist desde Apify.";
        return res.status(status).json({ message });
    }
    
    if (!Array.isArray(datosApify?.canciones) || datosApify.canciones.length === 0) {
        return res.status(422).json({
            message:
                "Apify no devolvió canciones para esta playlist. Verificá que sea pública o tenga pistas disponibles.",
        });
    }
    
    const idFinal = datosApify.idPlaylistSpotify || idPlaylistSpotify;
    if (idFinal !== idPlaylistSpotify) {
        const duplicadaPorId = await Playlist.exists({ idPlaylistSpotify: idFinal });
        if (duplicadaPorId) {
            return res.status(409).json({ message: "Esa playlist ya está cargada" });
        }
    }
    
    const nuevaPlaylist = await Playlist.create({
        idPlaylistSpotify: idFinal,
        nombre: datosApify.nombre,
        descripcion: datosApify.descripcion || "",
        categoria: categoria.trim(),
        imagenPlaylistUrl: datosApify.imagenPlaylistUrl || "",
        playlistSpotifyUrl: urlLimpia,
        canciones: datosApify.canciones,
    });
    res.status(201).json(nuevaPlaylist);
});

/**
 *  @route   PUT /api/playlists/:id
 *  @desc    Actualizar una playlist existente
 *  @access  Privado (JWT)
 */
const updatePlaylist = asyncHandler(async (req, res) => {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: "El ID proporcionado no tiene un formato válido" });
    }
    
    const actual = await Playlist.findById(id);
    if (!actual) {
        return res.status(404).json({ message: "Playlist no encontrada" });
    }
    
    const tiene = (campo) => Object.prototype.hasOwnProperty.call(req.body, campo);
    if (tiene("playlistSpotifyUrl")) {
        const url = req.body.playlistSpotifyUrl;
        if (typeof url !== "string" || url.trim() !== actual.playlistSpotifyUrl) {
            return res.status(400).json({
                message: "No se puede cambiar la URL sin volver a resolver la playlist y sus canciones.",
            });
        }
    }

    const cambios = {};
    for (const campo of ["nombre", "categoria"]) {
        if (!tiene(campo)) continue;
        if (typeof req.body[campo] !== "string" || !req.body[campo].trim()) {
            return res.status(400).json({ message: `${campo} es obligatorio y no puede estar vacío.` });
        }
        cambios[campo] = req.body[campo].trim();
    }

    if (tiene("descripcion")) {
        if (typeof req.body.descripcion !== "string") {
            return res.status(400).json({ message: "La descripción debe ser texto." });
        }
        cambios.descripcion = req.body.descripcion.trim();
    }

    if (Object.keys(cambios).length === 0) {
        return res.status(400).json({ message: "No se recibieron campos editables." });
    }

    const actualizada = await Playlist.findByIdAndUpdate(id, cambios, {
        new: true,
        runValidators: true,
    });
    return res.status(200).json(actualizada);
});

/**
 *  @route   DELETE /api/playlists/:id
 *  @desc    Eliminar una playlist por ID
 *  @access  Privado (JWT)
 */
const deletePlaylist = asyncHandler(async (req, res) => {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: "El ID proporcionado no tiene un formato válido" });
    }

    const playlistEliminada = await Playlist.findByIdAndDelete(id);
    if (!playlistEliminada) {
        return res.status(404).json({ message: "Playlist no encontrada" });
    }
    res.status(200).json({ message: "Playlist eliminada correctamente" });
});

module.exports = {
    getPlaylists,
    getRandomPlaylist,
    getPlaylistById,
    createPlaylist,
    updatePlaylist,
    deletePlaylist,
};

