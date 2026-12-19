function TrackCard({ track, esEstaCancion, reproduciendo, silenciado, onTogglePlay, onToggleMute }) {
    
    const artistas = Array.isArray(track.artistas) ? track.artistas.join(", ") : "";
    const anio = track.fechaLanzamiento?.slice(0, 4);

    return (
        <article className="tarjeta-cancion">
            <img
                src={track.imagenAlbumUrl || "/img/not-found.jpg"}
                alt={track.nombreAlbum || track.titulo}
                loading="lazy"
                onError={(e) => {
                    if (e.currentTarget.dataset.fallbackApplied) return;
                    e.currentTarget.dataset.fallbackApplied = "true";
                    e.currentTarget.src = "/img/not-found.jpg";
                }}
            />
            <div className="info-cancion">
                <h3>{track.titulo}</h3>
                
                <div className="subtitulo-cancion">
                    {track.esExplicita && (
                        <span className="etiqueta-explicita" title="Canción explícita">
                            E
                        </span>
                    )}
                    <p>{artistas}</p>
                </div>
                
                <p className="album-cancion">
                    {track.nombreAlbum}
                    {anio && ` (${anio})`}
                </p>
                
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
                    <a href={track.cancionSpotifyUrl} target="_blank" rel="noreferrer" className="boton-primario">
                        Spotify
                    </a>
                ) : (
                    <span className="espacio-boton" aria-hidden="true" />
                )}
            </div>
        </article>
    );
}

export default TrackCard;

/* 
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

            
        </article>

*/
