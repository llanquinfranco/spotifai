const fs = require("node:fs/promises");
const path = require("node:path");

const CACHE_ALBUMES_PATH = path.join(__dirname, "..", ".cache", "spotify-albums.json");

let tokenCache = null;
let tokenExpiraEn = 0;

function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

function crearError(status, message) {
    const error = new Error(message);
    error.status = status;
    return error;
}

async function cargarCacheAlbumes() {
    try {
        const contenido = await fs.readFile(CACHE_ALBUMES_PATH, "utf8");
        const datos = JSON.parse(contenido);
        if (!datos || typeof datos !== "object" || Array.isArray(datos)) {
            throw new Error("El contenido no es un objeto JSON.");
        }
        return new Map(Object.entries(datos));
    } catch (error) {
        if (error.code === "ENOENT") return new Map();
        throw new Error(`No se pudo leer la caché de álbumes: ${error.message}`);
    }
}

async function guardarCacheAlbumes(cache) {
    await fs.mkdir(path.dirname(CACHE_ALBUMES_PATH), { recursive: true });
    const temporal = `${CACHE_ALBUMES_PATH}.${process.pid}.tmp`;
    await fs.writeFile(temporal, JSON.stringify(Object.fromEntries(cache), null, 2), "utf8");
    await fs.rename(temporal, CACHE_ALBUMES_PATH);
}

function extraerIdPlaylist(valor) {
    if (typeof valor !== "string") return null;
    const limpio = valor.trim();

    const uriMatch = limpio.match(/^spotify:playlist:([A-Za-z0-9]+)$/);
    if (uriMatch) return uriMatch[1];

    try {
        const url = new URL(limpio);
        if (url.hostname !== "open.spotify.com") return null;
        const segmentos = url.pathname.split("/").filter(Boolean);
        const indice = segmentos.lastIndexOf("playlist");
        const id = indice >= 0 ? segmentos[indice + 1] : null;
        return id && /^[A-Za-z0-9]+$/.test(id) ? id : null;
    } catch {
        return null;
    }
}

async function obtenerTokenSpotify() {
    if (tokenCache && Date.now() < tokenExpiraEn) return tokenCache;

    const { SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET } = process.env;
    if (!SPOTIFY_CLIENT_ID || !SPOTIFY_CLIENT_SECRET) {
        throw crearError(500, "Faltan SPOTIFY_CLIENT_ID y SPOTIFY_CLIENT_SECRET en el backend.");
    }

    const credenciales = Buffer.from(`${SPOTIFY_CLIENT_ID}:${SPOTIFY_CLIENT_SECRET}`).toString("base64");
    const response = await fetch("https://accounts.spotify.com/api/token", {
        method: "POST",
        headers: {
            Authorization: `Basic ${credenciales}`,
            "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({ grant_type: "client_credentials" }),
    });
    const data = await response.json();

    if (!response.ok) {
        throw crearError(502, data.error_description || "Spotify no entregó un token de acceso.");
    }

    tokenCache = data.access_token;
    tokenExpiraEn = Date.now() + Math.max(0, data.expires_in - 30) * 1000;
    return tokenCache;
}

async function spotifyGet(path, reintentos = 2) {
    const token = await obtenerTokenSpotify();
    const response = await fetch(`https://api.spotify.com/v1${path}`, {
        headers: { Authorization: `Bearer ${token}` },
    });

    if (response.status === 429 && reintentos > 0) {
        const retryAfterSeg = Number(response.headers.get("retry-after"));
        const maxEsperaSeg = 15;

        if (reintentos > 0 && Number.isFinite(retryAfterSeg) && retryAfterSeg > 0 && retryAfterSeg <= maxEsperaSeg) {
            const esperaMs = retryAfterSeg * 1000 + 250;
            console.warn(`[Spotify 429] Esperando ${esperaMs}ms antes de reintentar ${path}...`);
            await sleep(esperaMs);
            return spotifyGet(path, reintentos - 1);
        }

        const msgRetry = Number.isFinite(retryAfterSeg) && retryAfterSeg > 0
            ? `Too many requests (Retry-After: ${retryAfterSeg}s)`
            : "Too many requests";
        throw crearError(503, msgRetry);
    }

    const data = await response.json();

    if (!response.ok) {
        const status = response.status === 404 ? 404 : response.status === 429 ? 503 : 502;
        const message = data.error?.message || `Spotify respondió con estado ${response.status}.`;
        throw crearError(status, message);
    }
    return data;
}

function normalizarPlaylistSpotify(playlist, items = [], idPlaylistSpotify = "") {
    const itemsOrigen = items.length > 0 ? items : playlist.tracks?.items || [];
    const canciones = itemsOrigen
        .map((entry) => entry?.item || entry?.track || entry)
        .filter((track) => track && track.name && Array.isArray(track.artists))
        .map((track) => ({
            idCancionSpotify: track.id || "",
            titulo: track.name,
            artistas: track.artists.map((artista) => artista.name).filter(Boolean),
            duracion: track.durationFormatted || "",
            nombreAlbum: track.album?.name || "",
            imagenAlbumUrl: track.album?.images?.[0]?.url || "",
            cancionSpotifyUrl: track.external_urls?.spotify || "",
            previewUrl: track.preview_url || null,
            fechaLanzamiento: track.album?.release_date || "",
            esExplicita: Boolean(track.explicit),
            popularidad: Number.isFinite(track.popularity) ? track.popularity : null,
        }));

    return {
        idPlaylistSpotify,
        nombre: playlist.name || "",
        descripcion: playlist.description || "",
        imagenPlaylistUrl: playlist.images?.[0]?.url || "",
        playlistSpotifyUrl:
            playlist.external_urls?.spotify ||
            (idPlaylistSpotify ? `https://open.spotify.com/playlist/${idPlaylistSpotify}` : ""),
        canciones,
    };
}

function normalizarPlaylistApify(rawData) {
    const playlist = Array.isArray(rawData) ? rawData[0] : rawData;
    if (!playlist || typeof playlist !== "object") {
        throw new Error("El JSON de Apify no tiene un objeto de playlist válido.");
    }

    const listaTracks = Array.isArray(playlist.tracks) ? playlist.tracks : [];
    const canciones = listaTracks
        .filter((track) => track && typeof track.title === "string" && track.title.trim())
        .map((track) => ({
            idCancionSpotify: track.trackId || "",
            titulo: track.title.trim(),
            artistas: track.artists,
            duracion: track.durationFormatted || "",
            nombreAlbum: track.albumName || "",
            idAlbum: track.albumId || "",
            imagenAlbumUrl: "",
            cancionSpotifyUrl: track.trackUrl || "",
            previewUrl: track.audioPreviewUrl || null,
            fechaLanzamiento: "",
            esExplicita: Boolean(track.isExplicit),
        }));
    
    return {
        idPlaylistSpotify: playlist.id,
        nombre: (playlist.name || "").trim(),
        descripcion: (playlist.description || "").trim(),
        categoria: (playlist.category || "").trim(),
        imagenPlaylistUrl: playlist.imageUrl || "",
        playlistSpotifyUrl: playlist.url,
        canciones,
    };
}

async function obtenerAlbumesConCache(albumIds, cacheAlbumes) {
    const idsUnicos = [...new Set(albumIds.filter(Boolean))];
    let cambios = 0;

    for (const id of idsUnicos) {
        const entrada = cacheAlbumes.get(id);
        if (entrada?.noDisponibleHasta) {
            if (Date.now() < Date.parse(entrada.noDisponibleHasta)) continue;
            cacheAlbumes.delete(id);
        } else if (entrada) {
            continue;
        }

        try {
            const album = await spotifyGet(`/albums/${encodeURIComponent(id)}`);
            cacheAlbumes.set(id, {
                imagenAlbumUrl: album.images?.[0]?.url || "",
                fechaLanzamiento: album.release_date || "",
                consultadoEn: new Date().toISOString(),
            });
            cambios++;
        } catch (error) {
            console.warn(`[Spotify album ${id}] ${error.message}`);

            if (error.status === 404) {
                cacheAlbumes.set(id, {
                    noDisponibleHasta: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
                });
                cambios++;
            } else {
                const sinCredenciales = !process.env.SPOTIFY_CLIENT_ID || !process.env.SPOTIFY_CLIENT_SECRET;
                const sinAccesoGlobal = [401, 403, 429].includes(error.status) || error.status >= 500;
                if (sinCredenciales || sinAccesoGlobal) break;
            }
        }

        if (cambios >= 25) {
            await guardarCacheAlbumes(cacheAlbumes);
            cambios = 0;
        }
        await sleep(120);
    }

    if (cambios > 0) await guardarCacheAlbumes(cacheAlbumes);
}

async function enriquecerTracksConAlbumesApify(tracks, cacheAlbumes) {
    if (!Array.isArray(tracks) || tracks.length === 0) return [];

    await obtenerAlbumesConCache(
        tracks.map((track) => track.idAlbum),
        cacheAlbumes,
    );

    return tracks.map((track) => {
        const album = cacheAlbumes.get(track.idAlbum);
        return {
            ...track,
            imagenAlbumUrl: album?.imagenAlbumUrl || track.imagenAlbumUrl || "",
            fechaLanzamiento: album?.fechaLanzamiento || track.fechaLanzamiento || "",
        };
    });
}

async function resolverPlaylistSpotify(idPlaylistSpotify) {
    const playlist = await spotifyGet(`/playlists/${encodeURIComponent(idPlaylistSpotify)}`);
    const items = [];
    let offset = 0;

    while (true) {
        const pagina = await spotifyGet(
            `/playlists/${encodeURIComponent(idPlaylistSpotify)}/items?limit=100&offset=${offset}`,
        );
        const recibidos = Array.isArray(pagina.items) ? pagina.items : [];
        items.push(...recibidos);
        offset += recibidos.length;
        if (!pagina.next || recibidos.length === 0) break;
    }

    return normalizarPlaylistSpotify(playlist, items, idPlaylistSpotify);
}

module.exports = {
    cargarCacheAlbumes,
    guardarCacheAlbumes,
    extraerIdPlaylist,
    normalizarPlaylistSpotify,
    normalizarPlaylistApify,
    enriquecerTracksConAlbumesApify,
    resolverPlaylistSpotify,
};
