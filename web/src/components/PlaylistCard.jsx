import { Link } from "react-router-dom";

function PlaylistCard({ playlist }) {
    const urlSpotify = playlist.playlistSpotifyUrl || (playlist.idPlaylistSpotify ? `https://open.spotify.com/playlist/${playlist.idPlaylistSpotify}` : "");

    return (
        <article className="tarjeta-playlist">
            <img src={playlist.imagenUrl} alt={playlist.nombre} />
            <h2>{playlist.nombre}</h2>
            <p>{playlist.categoria}</p>
            <p>{playlist.descripcion}</p>
            <div>
                <Link to={`/playlists/${playlist._id}`} className="boton-primario">
                    Ver canciones
                </Link>
                {urlSpotify && (
                    <a href={urlSpotify} target="_blank" rel="noreferrer" className="boton-primario">
                        Abrir en Spotify
                    </a>
                )}
            </div>
        </article>
    );
}

export default PlaylistCard;
