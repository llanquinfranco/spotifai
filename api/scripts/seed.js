require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });

const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const Playlist = require("../models/Playlist");
const { normalizarPlaylistSpotify } = require("../services/spotifyPlaylistService");

const CARPETA_JSON = path.join(__dirname, "..", "data");

const CATEGORIAS_POR_ARCHIVO = {
    "asadito-cumbiero": "Cumbia",
    "edm-hits": "EDM",
    "electronica": "Electrónica",
    "exitos-argentina": "Éxitos",
    "pop-mix": "Pop",
    "pop-up": "Pop",
    "rock-ingles": "Rock internacional",
    "rock-nacional": "Rock nacional",
};

function categoriaDesdeArchivo(nombreArchivo) {
    const clave = path.basename(nombreArchivo, ".json").toLowerCase();
    return CATEGORIAS_POR_ARCHIVO[clave] || clave.replaceAll("-", " ");
}

async function main() {
    if (!process.env.MONGODB_URI || process.env.MONGODB_URI.includes("<user>")) {
        throw new Error("Configurá MONGODB_URI en api/.env antes de ejecutar el seed.");
    }

    if (!fs.existsSync(CARPETA_JSON)) {
        throw new Error(`No existe ${CARPETA_JSON}. Copiá ahí los snapshots JSON.`);
    }

    const archivos = fs.readdirSync(CARPETA_JSON)
        .filter((archivo) => archivo.toLowerCase().endsWith(".json"))
        .sort();

    if (archivos.length === 0) {
        throw new Error(`No hay archivos .json en ${CARPETA_JSON}.`);
    }

    await mongoose.connect(process.env.MONGODB_URI);

    try {
        const idsOrigen = new Set();
        let insertadas = 0;
        let actualizadas = 0;

        for (const archivo of archivos) {
            const ruta = path.join(CARPETA_JSON, archivo);
            let snapshot;

            try {
                snapshot = JSON.parse(fs.readFileSync(ruta, "utf8"));
            } catch (error) {
                throw new Error(`No se pudo leer ${archivo} como JSON: ${error.message}`);
            }

            if (!Number.isSafeInteger(snapshot.id)) {
                throw new Error(`${archivo} debe tener un id numérico de origen.`);
            }
            if (idsOrigen.has(snapshot.id)) {
                throw new Error(`El id de origen ${snapshot.id} está repetido en los JSON.`);
            }
            idsOrigen.add(snapshot.id);

            if (!Array.isArray(snapshot.tracks?.items)) {
                throw new Error(`${archivo} no tiene el arreglo tracks.items esperado.`);
            }

            const datosNormalizados = normalizarPlaylistSpotify(
                snapshot,
                snapshot.tracks.items,
                "",
            );

            if (!datosNormalizados.nombre) {
                throw new Error(`${archivo} no tiene un nombre de playlist válido.`);
            }

            const resultado = await Playlist.updateOne(
                { idJsonOrigen: snapshot.id },
                {
                    $set: {
                        ...datosNormalizados,
                        idJsonOrigen: snapshot.id,
                        categoria: categoriaDesdeArchivo(archivo),
                        // Los JSON originales no guardan el Spotify ID de la playlist.
                        idPlaylistSpotify: "",
                        playlistSpotifyUrl: datosNormalizados.playlistSpotifyUrl || "",
                    },
                },
                { upsert: true, runValidators: true },
            );

            if (resultado.upsertedCount > 0) insertadas++;
            else if (resultado.modifiedCount > 0) actualizadas++;

            console.log(`${archivo}: ${datosNormalizados.canciones.length} canciones procesadas.`);
        }

        console.log(`Seed terminado. Nuevas: ${insertadas}; actualizadas: ${actualizadas}; leídas: ${archivos.length}.`);
    } finally {
        await mongoose.disconnect();
    }
}

main().catch((error) => {
    console.error("Falló el seed:", error.message);
    process.exitCode = 1;
});