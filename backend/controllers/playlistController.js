const asyncHandler = require("express-async-handler");
const mongoose = require("mongoose");
const Playlist = require("../models/Playlist");

/**
 *  @route   GET /api/playlists
 *  @desc    Listar todas las playlists
 *  @access  Público
 */
const getPlaylists = asyncHandler(async (req, res) => {
    const playlists = await Playlist.find().sort({ createdAt: -1 });
    res.status(200).json(playlists);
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
    const { nombre, descripcion, categoria, urlSpotify } = req.body;

    // Validación preventiva antes de persistir
    if (typeof nombre !== "string" || !nombre.trim()) {
        return res.status(400).json({ message: "El nombre es obligatorio" });
    }

    if (typeof urlSpotify !== "string" || !urlSpotify.trim()) {
        return res.status(400).json({ message: "La URL de Spotify es obligatoria" });
    }

    /* 
    const spotifyPlaylistId = extractSpotifyPlaylistId(spotifyUrl);
    if (!spotifyPlaylistId) {
        return res.status(400).json({ message: "La URL/ID de playlist no es válida" });
    }

    // Servicio a implementar: consulta Spotify o resuelve un JSON conocido.
    const snapshot = await playlistDataService.resolve(spotifyPlaylistId);
    */

    const nuevaPlaylist = await Playlist.create({
        idPlaylistSpotify,
        nombre: nombre.trim(),
        descripcion: descripcion.trim(),
        categoria: categoria.trim(),
        urlSpotify: `https://open.spotify.com/playlist/${idPlaylistSpotify}`,
        imagenUrl: datosSpotify.imagenUrl ?? "",
        canciones: datosSpotify.canciones,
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
    const productoActualizado = await Product.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
    if (!productoActualizado) {
        return res.status(404).json({ message: "Producto no encontrado para actualizar" });
    }
    res.json(productoActualizado);
});

module.exports = {
    getPlaylists,
    getPlaylistById,
    createPlaylist,
    updatePlaylist,
};
