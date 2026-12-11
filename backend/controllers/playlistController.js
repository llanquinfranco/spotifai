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
    const { nombre, descripcion, categoria, imagenPlaylistUrl, playlistSpotifyUrl, canciones, idJsonOrigen } = req.body;

    // Validación preventiva antes de persistir
    if (typeof nombre !== "string" || !nombre.trim()) {
        return res.status(400).json({ message: "El nombre es obligatorio" });
    }

    if (typeof playlistSpotifyUrl !== "string" || !playlistSpotifyUrl.trim()) {
        return res.status(400).json({ message: "La URL de Spotify es obligatoria" });
    }

    const urlLimpia = playlistSpotifyUrl.trim();
    const idPlaylistSpotify = urlLimpia ? extraerIdPlaylist(urlLimpia) : "";
    if (idPlaylistSpotify === null) {
        return res.status(400).json({ message: "La URL de Spotify no es válida" });
    }

    const cancionesValidadas = normalizarCanciones(canciones);
    if (cancionesValidadas.error) {
        return res.status(400).json({ message: cancionesValidadas.error });
    }

    const nuevaPlaylist = await Playlist.create({
        idPlaylistSpotify,
        nombre: nombre.trim(),
        descripcion: descripcion.trim(),
        categoria: categoria.trim(),
        imagenPlaylistUrl: imagenPlaylistUrl.trim(),
        playlistSpotifyUrl: urlLimpia,
        canciones: cancionesValidadas.canciones,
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
    const playlistActulizada = await Playlist.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
    if (!playlistActulizada) {
        return res.status(404).json({ message: "Playlist no encontrado para actualizar" });
    }
    res.status(200).json(playlistActulizada);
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
        return res.status(404).json({ message: "Playlist no encontrada para eliminar" });
    }
    res.status(200).json({ message: "Playlist eliminada correctamente" });
});

module.exports = {
    getPlaylists,
    getPlaylistById,
    createPlaylist,
    updatePlaylist,
    deletePlaylist,
};
