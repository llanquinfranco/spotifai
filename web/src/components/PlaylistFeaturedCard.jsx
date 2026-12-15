import { Link } from "react-router-dom";

function PlaylistFeaturedCard({ playlist }) {
    return (
        <article className="tarjeta-playlist-destacada">
            <img className="destacada-imagen" src={playlist.imagenPlaylistUrl} alt={`Portada de ${playlist.nombre}`} loading="lazy" />

            <div className="destacada-info">
                <p className="destacada-categoria">{playlist.categoria}</p>
                <h3>{playlist.nombre}</h3>
                <p className="destacada-descripcion">{playlist.descripcion}</p>
                <p className="destacada-cantidad">{playlist.cantidadCanciones} canciones</p>

                <div className="destacada-acciones">
                    <Link className="boton-primario" to={`/playlists/${playlist._id}`}>
                        Ver playlist
                    </Link>
                    <a className="boton-secundario" href={playlist.playlistSpotifyUrl} target="_blank" rel="noreferrer">
                        Abrir en Spotify
                    </a>
                </div>
            </div>
        </article>
    );
}

export default PlaylistFeaturedCard;
