let tokenCache = null;
let tokenExpiraEn = 0;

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

async function spotifyGet(path) {
    const token = await obtenerTokenSpotify();
    const response = await fetch(`https://api.spotify.com/v1${path}`, {
        headers: { Authorization: `Bearer ${token}` },
    });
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
        playlistSpotifyUrl: playlist.external_urls?.spotify || (idPlaylistSpotify ? `https://open.spotify.com/playlist/${idPlaylistSpotify}` : ""),
        canciones,
    };
}

async function resolverPlaylistSpotify(idPlaylistSpotify) {
    const playlist = await spotifyGet(`/playlists/${encodeURIComponent(idPlaylistSpotify)}`);
    const items = [];
    let offset = 0;

    while (true) {
        const pagina = await spotifyGet(`/playlists/${encodeURIComponent(idPlaylistSpotify)}/items?limit=100&offset=${offset}`);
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
    resolverPlaylistSpotify,
};
