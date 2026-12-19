require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });

const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Playlist = require("../models/Playlist");
const User = require("../models/User");
const { normalizarPlaylistApify, enriquecerTracksConAlbumesApify, cargarCacheAlbumes } = require("../services/spotifyPlaylistService");

const CARPETA_JSON = path.join(__dirname, "..", "data");

function hashIdNumerico(texto) {
    let hash = 0;
    const str = String(texto);
    for (let i = 0; i < str.length; i++) {
        hash = (hash * 31 + str.charCodeAt(i)) % 1000000000;
    }
    return Math.abs(hash) + 10000;
}

async function main() {
    if (!process.env.MONGODB_URI || process.env.MONGODB_URI.includes("<user>")) {
        throw new Error("Configurá MONGODB_URI en api/.env antes de ejecutar el seed.");
    }

    if (!fs.existsSync(CARPETA_JSON)) {
        throw new Error(`No existe ${CARPETA_JSON}. Copiá ahí los snapshots JSON.`);
    }

    const archivos = fs
        .readdirSync(CARPETA_JSON)
        .filter((archivo) => archivo.toLowerCase().endsWith(".json"))
        .sort();

    if (archivos.length === 0) {
        throw new Error(`No hay archivos .json en ${CARPETA_JSON}.`);
    }

    await mongoose.connect(process.env.MONGODB_URI);

    try {
        const cacheAlbumes = await cargarCacheAlbumes();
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

            const datosNormalizados = normalizarPlaylistApify(snapshot);

            if (!datosNormalizados.categoria) {
                throw new Error(`${archivo}: falta category en el JSON.`);
            }

            if (!datosNormalizados.nombre) {
                throw new Error(`${archivo} no tiene un nombre de playlist válido.`);
            }

            const idOrigen = hashIdNumerico(datosNormalizados.idPlaylistSpotify);
            if (idsOrigen.has(idOrigen)) {
                throw new Error(`El id de origen ${idOrigen} está repetido en los JSON.`);
            }
            idsOrigen.add(idOrigen);

            datosNormalizados.canciones = await enriquecerTracksConAlbumesApify(
                datosNormalizados.canciones,
                cacheAlbumes,
            );

            const resultado = await Playlist.updateOne(
                { idJsonOrigen: idOrigen },
                {
                    $set: {
                        ...datosNormalizados,
                        idJsonOrigen: idOrigen,
                    },
                },
                { upsert: true, runValidators: true },
            );

            if (resultado.upsertedCount > 0) {
                insertadas++;
            } else if (resultado.modifiedCount > 0) {
                actualizadas++;
            }

            console.log(`${archivo} [${datosNormalizados.categoria}]: ${datosNormalizados.canciones.length} canciones procesadas.`);
        }

        const adminUsername = process.env.SEED_ADMIN_USERNAME?.trim();
        const adminEmail = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
        const adminPassword = process.env.SEED_ADMIN_PASSWORD?.trim();

        if (adminUsername && adminEmail && adminPassword) {
            const hashedPassword = await bcrypt.hash(adminPassword, 10);

            await User.updateOne(
                { email: adminEmail },
                {
                    $set: {
                        username: adminUsername,
                        email: adminEmail,
                        password: hashedPassword,
                        rol: "admin",
                    },
                },
                { upsert: true, runValidators: true },
            );

            console.log(`Admin sincronizado (${adminEmail}).`);
        } else {
            console.log("Variables SEED_ADMIN_* incompletas; se omitió el seed del admin.");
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
