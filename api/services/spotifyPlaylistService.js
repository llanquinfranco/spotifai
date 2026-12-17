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

function dividirArtistas(artistas) {
    if (Array.isArray(artistas)) {
        return artistas
            .map((artista) => (typeof artista === "string" ? artista.trim() : artista?.name?.trim()))
            .filter(Boolean);
    }
    if (typeof artistas === "string" && artistas.trim()) {
        return artistas
            .split(",")
            .map((artista) => artista.trim())
            .filter(Boolean);
    }
    return [];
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
            albumId: track.albumId || "",
            titulo: track.title.trim(),
            artistas: dividirArtistas(track.artists),
            nombreAlbum: track.albumName || "",
            imagenAlbumUrl: "",
            cancionSpotifyUrl: track.trackUrl || "",
            previewUrl: track.audioPreviewUrl || null,
            fechaLanzamiento: "",
            esExplicita: Boolean(track.isExplicit),
            popularidad: null,
        }));

    const idSpotify = playlist.id || "";

    return {
        idPlaylistSpotify: idSpotify,
        nombre: (playlist.name || "").trim(),
        descripcion: (playlist.description || "").trim(),
        imagenPlaylistUrl: playlist.imageUrl || "",
        playlistSpotifyUrl:
            playlist.url || (idSpotify ? `https://open.spotify.com/playlist/${idSpotify}` : ""),
        canciones,
    };
}

async function obtenerAlbumesConCache(albumIds, cacheAlbumes) {
    const idsUnicos = [...new Set(albumIds.filter(Boolean))];
    const faltantes = idsUnicos.filter((id) => !cacheAlbumes.has(id));

    for (let i = 0; i < faltantes.length; i += 20) {
        if (i > 0) await sleep(350);

        const lote = faltantes.slice(i, i + 20);
        try {
            const data = await spotifyGet(`/albums?ids=${lote.map(encodeURIComponent).join(",")}`);
            const albums = Array.isArray(data.albums) ? data.albums : [];
            for (const id of lote) {
                const album = albums.find((item) => item && item.id === id) || null;
                cacheAlbumes.set(id, album);
            }
        } catch (err) {
            const esRateLimit =
                err.status === 503 || /too many requests|rate limit/i.test(err.message || "");
            console.warn(`[AlbumBatch] Falló lote (${lote.length} álbumes): ${err.message}`);

            if (esRateLimit) {
                for (const id of lote) {
                    if (!cacheAlbumes.has(id)) cacheAlbumes.set(id, null);
                }
                await sleep(1500);
                continue;
            }

            for (const id of lote) {
                await sleep(150);
                try {
                    const individual = await spotifyGet(`/albums/${encodeURIComponent(id)}`);
                    cacheAlbumes.set(id, individual || null);
                } catch (errInd) {
                    console.warn(`[AlbumSingle] Falló álbum ${id}: ${errInd.message}`);
                    cacheAlbumes.set(id, null);
                }
            }
        }
    }

    return cacheAlbumes;
}

async function enriquecerTracksConAlbumesApify(tracks, fallbackImagenUrl = "", cacheAlbumes = new Map()) {
    if (!Array.isArray(tracks) || tracks.length === 0) return [];

    const albumIds = tracks.map((track) => track.albumId).filter(Boolean);
    await obtenerAlbumesConCache(albumIds, cacheAlbumes);

    let conPortadaPropia = 0;
    let conFallback = 0;

    const resultado = tracks.map((track) => {
        const albumInfo = track.albumId ? cacheAlbumes.get(track.albumId) : null;
        const portadaAlbum = albumInfo?.images?.[0]?.url || "";
        const imagenAlbum = portadaAlbum || track.imagenAlbumUrl || fallbackImagenUrl || "";
        const fechaLanzamiento = albumInfo?.release_date || track.fechaLanzamiento || "";

        if (portadaAlbum) conPortadaPropia++;
        else conFallback++;

        const trackLimpio = { ...track };
        delete trackLimpio.albumId;

        return {
            ...trackLimpio,
            imagenAlbumUrl: imagenAlbum,
            fechaLanzamiento,
        };
    });

    console.log(`[Portadas álbumes] ${conPortadaPropia} con tapa de disco, ${conFallback} con fallback.`);
    return resultado;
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
    extraerIdPlaylist,
    normalizarPlaylistSpotify,
    normalizarPlaylistApify,
    enriquecerTracksConAlbumesApify,
    resolverPlaylistSpotify,
};
