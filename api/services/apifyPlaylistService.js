const {
    cargarCacheAlbumes,
    enriquecerTracksConAlbumesApify,
    extraerIdPlaylist,
    normalizarPlaylistApify,
} = require("./spotifyPlaylistService");

const APIFY_BASE_URL = "https://api.apify.com/v2/acts";

function crearErrorHttp(message, status) {
    const error = new Error(message);
    error.status = status;
    return error;
}

function normalizarArtistas(artistas) {
    if (Array.isArray(artistas)) {
        return artistas
            .map((item) => (typeof item === "string" ? item : item?.name))
            .map((nombre) => (typeof nombre === "string" ? nombre.trim() : ""))
            .filter(Boolean);
    }
    if (typeof artistas === "string") {
        return artistas
            .split(",")
            .map((nombre) => nombre.trim())
            .filter(Boolean);
    }
    return [];
}

async function resolverPlaylistApify(playlistSpotifyUrl) {
    const token = process.env.APIFY_TOKEN;
    const actorId = process.env.APIFY_ACTOR_ID || "automation-lab~spotify-scraper";

    if (!token) {
        throw crearErrorHttp("Falta configurar APIFY_TOKEN en el backend", 500);
    }

    const idPlaylistSpotify = extraerIdPlaylist(playlistSpotifyUrl);
    if (!idPlaylistSpotify) {
        throw crearErrorHttp("La URL no parece ser una playlist válida de Spotify", 400);
    }

    const endpoint = new URL(
        `${APIFY_BASE_URL}/${encodeURIComponent(actorId)}/run-sync-get-dataset-items`,
    );
    endpoint.searchParams.set("timeout", "300");

    let response;
    try {
        response = await fetch(endpoint, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                mode: "urls",
                urls: [playlistSpotifyUrl],
            }),
            signal: AbortSignal.timeout(310_000),
        });
    } catch (cause) {
        const status = cause?.name === "TimeoutError" ? 504 : 502;
        throw crearErrorHttp("No se pudo completar la solicitud a Apify", status);
    }

    if (!response.ok) {
        const status = response.status === 408 ? 504 : 502;
        throw crearErrorHttp(`Apify respondió HTTP ${response.status}`, status);
    }

    const datasetItems = await response.json();
    if (!Array.isArray(datasetItems) || datasetItems.length === 0) {
        throw crearErrorHttp("El Actor no devolvió playlists", 502);
    }

    const playlist = normalizarPlaylistApify(datasetItems);
    if (!playlist?.nombre || !Array.isArray(playlist.canciones)) {
        throw crearErrorHttp("La salida de Apify no coincide con el formato esperado", 502);
    }

    const cancionesNormalizadas = playlist.canciones.map((track) => ({
        ...track,
        artistas: normalizarArtistas(track.artistas),
    }));

    let cancionesEnriquecidas = cancionesNormalizadas;
    try {
        const cacheAlbumes = await cargarCacheAlbumes();
        cancionesEnriquecidas = await enriquecerTracksConAlbumesApify(
            cancionesNormalizadas,
            cacheAlbumes,
        );
    } catch (error) {
        console.warn(
            "[Apify enrich] No se pudieron enriquecer álbumes desde Spotify:",
            error.message,
        );
    }

    return {
        ...playlist,
        idPlaylistSpotify: playlist.idPlaylistSpotify || idPlaylistSpotify,
        nombre: playlist.nombre.trim(),
        descripcion: typeof playlist.descripcion === "string" ? playlist.descripcion.trim() : "",
        imagenPlaylistUrl: playlist.imagenPlaylistUrl || "",
        playlistSpotifyUrl: playlist.playlistSpotifyUrl || playlistSpotifyUrl.trim(),
        canciones: cancionesEnriquecidas,
    };
}

module.exports = { resolverPlaylistApify };
