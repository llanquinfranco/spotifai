import { Link } from "react-router-dom";

function PlaylistCard({ playlist }) {
    const urlSpotify = playlist.playlistSpotifyUrl || (playlist.idPlaylistSpotify ? `https://open.spotify.com/playlist/${playlist.idPlaylistSpotify}` : "");

    return (
        <article className="tarjeta-playlist">
            <img src={playlist.imagenPlaylistUrl} alt={playlist.nombre} />
            <p className="categoria-playlist">{playlist.categoria}</p>
            <h2>{playlist.nombre}</h2>
            <p>{playlist.descripcion}</p>
            <div id="acciones-playlist">
                <Link to={`/playlists/${playlist._id}`} className="boton-primario">
                    Ver canciones
                </Link>
                {urlSpotify && (
                    <a href={urlSpotify} target="_blank" rel="noreferrer" className="boton-secundario">
                        Abrir en Spotify
                    </a>
                )}
            </div>
        </article>
    );
}

export default PlaylistCard;
