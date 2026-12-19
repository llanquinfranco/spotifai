function TrackCard({ track, esEstaCancion, reproduciendo, onTogglePlay }) {
    
    const artistas = Array.isArray(track.artistas) ? track.artistas.join(", ") : "";
    const anio = track.fechaLanzamiento?.slice(0, 4);

    return (
        <article className={`tarjeta-cancion ${esEstaCancion && reproduciendo ? "activa" : ""}`}>
            <div className="columna-play">
                {track.previewUrl ? (
                    <button
                        type="button"
                        className="boton-play-fila"
                        onClick={() => onTogglePlay(track.previewUrl)}
                    >
                        <img
                            className="icono-estado-play"
                            src={esEstaCancion && reproduciendo ? "/icons/pause.svg" : "/icons/play.svg"}
                            alt={esEstaCancion && reproduciendo ? "Pausa" : "Play"}
                        />
                    </button>
                ) : (
                    <img
                        className="icono-estado-play"
                        src="/icons/not-preview.svg"
                        alt="Sin Preview"
                    />
                )}
            </div>
            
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
                <p className="duracion-cancion">{track.duracion}</p>
            </div>
            
            <div className="acciones-cancion">
                {track.cancionSpotifyUrl && (
                    <a
                        href={track.cancionSpotifyUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="boton-primario"
                    >
                        Spotify
                    </a>
                )}
            </div>
        </article>
    );
}

export default TrackCard;
