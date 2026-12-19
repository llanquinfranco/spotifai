import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { API_URL } from "../api.js";
import PlaylistFeaturedCard from "../components/PlaylistFeaturedCard";

function HomePage() {
    const [playlist, setPlaylist] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchPlaylist = async () => {
            setCargando(true);
            setError(null);
            try {
                const res = await fetch(`${API_URL}/api/playlists/random`);
                const data = await res.json();
                if (!res.ok) {
                    throw new Error(data.message || "No se pudo cargar la playlist destacada");
                }
                setPlaylist(data);
            } catch (err) {
                console.error("Error al cargar la playlist destacada:", err);
                setError(err.message);
            } finally {
                setCargando(false);
            }
        };

        fetchPlaylist();
    }, []);

    return (
        <>
            <section id="hero-banner">
                <div className="hero-contenido">
                    <h1>Bienvenidos a SpotiFAI</h1>
                    <p>
                        Descubrí nuestra página dedicada a la música. Aquí encontrarás todo lo que necesitas para disfrutar de tus canciones favoritas, con cualquier varidad que desees ¡Sumergite en el sonido y encuentra tu playlist
                        favorita!
                    </p>
                    <Link to="/playlists" className="boton-primario">
                        Explorar playlists
                    </Link>
                </div>
            </section>

            <section id="playlist-destacada">
                <div id="cabecera-destacada">
                    <h2>Playlist Destacada</h2>
                    <Link to={"/playlists"} className="boton-secundario">
                        Ver Todo
                    </Link>
                </div>
                <div id="contenedor-destacada">
                    {cargando ? (
                        <h2 className="mensaje-estado">Cargando playlist destacada...</h2>
                    ) : error ? (
                        <h2 className="mensaje-estado">
                            Error al cargar playlist destacada:
                            <br />
                            {error}
                        </h2>
                    ) : playlist ? (
                        <PlaylistFeaturedCard playlist={playlist} />
                    ) : (
                        <h2 className="mensaje-estado">Todavía no hay playlists en la biblioteca.</h2>
                    )}
                </div>
            </section>

            <section id="imagenes">
                <h2>Descubrí las funcionalidades</h2>
                <div>
                    <img src="/img/ss1.png" alt="Catálogo de playlists en SpotiFAI" />
                    <p>Explorá nuestro catálogo curado de playlists y encontrá música para cada momento, desde clásicos hasta lanzamientos recientes</p>
                </div>
                <div>
                    <img src="/img/ss2.png" alt="Detalle de canciones en SpotiFAI" />
                    <p>Consultá la información esencial de cada canción —artista, álbum, año de lanzamiento y duración— en una vista clara y ordenada</p>
                </div>
                <div>
                    <img src="/img/ss3.png" alt="Reproductor de vista previa en SpotiFAI" />
                    <p>Escuchá fragmentos de vista previa directamente desde el listado y abrí tus temas favoritos en Spotify en un clic</p>
                </div>
            </section>
        </>
    );
}

export default HomePage;
