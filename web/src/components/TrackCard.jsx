function TrackCard({ track, esEstaCancion, reproduciendo, silenciado, expandida, onTogglePlay, onToggleMute, onToggleInfo }) {
    const artistas = Array.isArray(track.artistas)
        ? track.artistas
              .map((artista) => (typeof artista === "string" ? artista : artista?.name))
              .filter(Boolean)
              .join(", ")
        : "";

    return (
        <article className="tarjeta-cancion">
            <div className="fila-cancion">
                {track.imagenAlbumUrl && <img src={track.imagenAlbumUrl} alt={track.nombreAlbum || track.titulo} loading="lazy" />}
                <div className="info-cancion">
                    <h3>{track.titulo}</h3>
                    {(track.esExplicita || artistas) && (
                        <div className="subtitulo-cancion">
                            {track.esExplicita && (
                                <span className="etiqueta-explicita" title="Canción explícita">
                                    E
                                </span>
                            )}
                            {artistas && <p>{artistas}</p>}
                        </div>
                    )}
                </div>
                <div className="acciones-cancion">
                    {track.previewUrl ? (
                        <>
                            <button type="button" className="boton-secundario" onClick={() => onTogglePlay(track.previewUrl)}>
                                {esEstaCancion && reproduciendo ? "Pausar" : "Reproducir preview"}
                            </button>
                            <button type="button" className="boton-secundario" onClick={() => onToggleMute(track.previewUrl)} disabled={!esEstaCancion}>
                                {esEstaCancion && silenciado ? "Activar sonido" : "Silenciar"}
                            </button>
                        </>
                    ) : (
                        <>
                            <span className="espacio-boton" aria-hidden="true" />
                            <span className="espacio-boton" aria-hidden="true" />
                        </>
                    )}

                    {track.cancionSpotifyUrl ? (
                        <a href={track.cancionSpotifyUrl} target="_blank" rel="noreferrer" className="boton-secundario">
                            Spotify
                        </a>
                    ) : (
                        <span className="espacio-boton" aria-hidden="true" />
                    )}

                    <button type="button" className="boton-secundario" onClick={onToggleInfo}>
                        {expandida ? "Ocultar datos" : "Más datos"}
                    </button>
                </div>
            </div>

            {expandida && (
                <div className="info-extra-cancion">
                    {track.nombreAlbum && <p>Álbum: {track.nombreAlbum}</p>}
                    {track.fechaLanzamiento && <p>Lanzamiento: {track.fechaLanzamiento}</p>}
                    {typeof track.popularidad === "number" && (
                        <div>
                            <label>Popularidad: {track.popularidad}/100</label>
                            <meter min="0" max="100" value={track.popularidad} />
                        </div>
                    )}
                </div>
            )}
        </article>
    );
}

export default TrackCard;
