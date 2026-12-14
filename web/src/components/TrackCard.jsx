

function TrackCard({
    track,
    esEstaCancion,
    reproduciendo,
    silenciado,
    expandida,
    onTogglePlay,
    onToggleMute,
    onToggleInfo,
}) {
    const nombre = track.name || track.nombre || "Canción sin título";
    const artistas = Array.isArray(track.artists)
        ? track.artists.map((a) => (typeof a === "string" ? a : a.name)).join(", ")
        : track.artista || track.artistas || "";
    const imagen = track.album?.images?.[0]?.url || track.imagenUrl || "";
    const previewUrl = track.preview_url || track.previewUrl || "";
    const spotifyUrl = track.external_urls?.spotify || track.urlSpotify || "";
    const albumNombre = track.album?.name || track.album || "";
    const fechaLanzamiento = track.album?.release_date || track.fechaLanzamiento || "";
    const popularidad = typeof track.popularity === "number" ? track.popularity : track.popularidad;

    return (
        <article className="tarjeta-cancion">
            <div className="fila-cancion">
                {imagen && <img src={imagen} alt={nombre} />}

                <div className="info-cancion">
                    <h3>{nombre}</h3>
                    {artistas && <p>{artistas}</p>}
                </div>

                <div className="acciones-cancion">
                    {previewUrl && (
                        <>
                            <button
                                type="button"
                                className="boton-primario"
                                onClick={() => onTogglePlay(previewUrl)}
                            >
                                {esEstaCancion && reproduciendo ? "Pausar" : "Play"}
                            </button>

                            <button
                                type="button"
                                className="boton-primario"
                                onClick={() => onToggleMute(previewUrl)}
                            >
                                {esEstaCancion && silenciado ? "Activar" : "Silenciar"}
                            </button>
                        </>
                    )}

                    {spotifyUrl && (
                        <a
                            href={spotifyUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="boton-primario"
                        >
                            Spotify
                        </a>
                    )}

                    <button
                        type="button"
                        className="boton-primario"
                        onClick={onToggleInfo}
                    >
                        {expandida ? "Ocultar" : "Detalle"}
                    </button>
                </div>
            </div>

            {expandida && (
                <div className="info-extra-cancion">
                    {albumNombre && <p>Álbum: {albumNombre}</p>}
                    {fechaLanzamiento && <p>Lanzamiento: {fechaLanzamiento}</p>}
                    {typeof popularidad === "number" && (
                        <div>
                            <label>Popularidad: {popularidad}%</label>
                            <meter min="0" max="100" value={popularidad} />
                        </div>
                    )}
                </div>
            )}
        </article>
    );
}

export default TrackCard;