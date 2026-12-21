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
                        Descubrí nuestra página dedicada a la música. Aquí encontrarás todo lo que necesitas para disfrutar de tus canciones favoritas, con cualquier variedad que desees ¡Sumergite en el sonido y encuentra tu playlist
                        favorita!
                    </p>
                    <Link to="/playlists" className="boton-primario">
                        Explorar playlists
                    </Link>
                </div>
            </section>

            <section id="playlist-destacada">
                <div id="cabecera-destacada">
                    <h2>Playlist a Descubrir</h2>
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
                    <img src="/img/ss1.png" alt="Portada y recomendación de playlist en SpotiFAI" />
                    <p>Descubrí una playlist distinta desde la portada y entrá directo a explorarla o abrirla en Spotify</p>
                </div>
                <div>
                    <img src="/img/ss2.png" alt="Catálogo de playlists en SpotiFAI" />
                    <p>Explorá playlists por categoría y encontrá tu próximo sonido, desde clásicos hasta lanzamientos recientes</p>
                </div>
                <div>
                    <img src="/img/ss3.png" alt="Detalle de canciones en SpotiFAI" />
                    <p>Conocé cada playlist: artistas, álbumes, duración y acceso rápido a Spotify en una vista ordenada</p>
                </div>
            </section>
        </>
    );
}

export default HomePage;
