const mongoose = require("mongoose");

const trackSchema = new mongoose.Schema(
    {
        idCancionSpotify: {
            type: String,
            trim: true,
            default: "",
        },
        titulo: {
            type: String,
            required: true,
            trim: true,
        },
        artistas: {
            type: [String],
            default: [],
        },
        nombreAlbum: {
            type: String,
            trim: true,
            default: "",
        },
        imagenAlbumUrl: {
            type: String,
            trim: true,
            default: "",
        },
        urlSpotify: {
            type: String,
            trim: true,
            default: "",
        },
        urlPreview: {
            type: String,
            trim: true,
            default: null,
        },
    },
    { _id: false },
);

const playlistSchema = new mongoose.Schema(
    {
        idJsonOrigen: Number,
        idPlaylistSpotify: {
            type: String,
            trim: true,
            default: "",
        },
        nombre: {
            type: String,
            required: [true, "El nombre de la playlist es obligatorio"],
            trim: true,
        },
        descripcion: {
            type: String,
            trim: true,
            default: "",
        },
        categoria: {
            type: String,
            trim: true,
            default: "",
        },
        imagenUrl: {
            type: String,
            trim: true,
            default: "",
        },
        urlSpotify: {
            type: String,
            trim: true,
            default: "",
        },
        canciones: {
            type: [trackSchema],
            default: [],
        },
    },
    {
        timestamps: true,
        versionKey: false,
    },
);

const Playlist = mongoose.model("Playlist", playlistSchema);

module.exports = Playlist;
