import { useContext, useEffect, useState, useRef } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext";
import TrackCard from "../components/TrackCard";
import { API_URL } from "../api.js";

function PlaylistDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();

    const { token, currentUser } = useContext(AuthContext);
    const esAdmin = currentUser?.rol === "admin";
    const [playlist, setPlaylist] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);
    const [eliminando, setEliminando] = useState(false);
    const [confirmando, setConfirmando] = useState(false);

    const audioRef = useRef(null);
    const [urlActiva, setUrlActiva] = useState(null);
    const [reproduciendo, setReproduciendo] = useState(false);
    
    useEffect(() => {
        const fetchPlaylist = async () => {
            setCargando(true);
            setError(null);
            try {
                const res = await fetch(`${API_URL}/api/playlists/${id}`);
                const data = await res.json();
                if (!res.ok) {
                    throw new Error(data.message || "No se pudo cargar la playlist");
                }
                setPlaylist(data);
            } catch (err) {
                console.error("Error al cargar el detalle de la playlist:", err);
                setError(err.message);
            } finally {
                setCargando(false);
            }
        };

        fetchPlaylist();
    }, [id]);
    
    const canciones = Array.isArray(playlist?.canciones) ? playlist.canciones : [];
    const trackActual = canciones.find((track) => track.previewUrl && track.previewUrl === urlActiva);

    
    useEffect(() => {
        if (reproduciendo && trackActual?.titulo) {
            document.title = `SpotiFAI - ${trackActual.titulo}`;
        } else {
            document.title = "SpotiFAI";
        }
        return () => {
            document.title = "SpotiFAI";
        };
    }, [reproduciendo, trackActual?.titulo]);
    
    useEffect(() => {
        const audio = audioRef.current;

        return () => {
            if (audio) {
                audio.pause();
            }
        };
    }, []);


    async function handleTogglePlay(previewUrl) {
        const audio = audioRef.current;

        if (!audio || !previewUrl) {
            return;
        }

        try {
            if (urlActiva !== previewUrl) {
                audio.pause();
                audio.src = previewUrl;
                audio.currentTime = 0;
                audio.volume = 0.5;
                audio.muted = false;
                setUrlActiva(previewUrl);
            }

            if (audio.paused) {
                await audio.play();
            } else {
                audio.pause();
            }
        } catch {
            setReproduciendo(false);
        }
    }

    const handleDelete = async () => {
        setError(null);
        setEliminando(true);
        try {
            const res = await fetch(`${API_URL}/api/playlists/${id}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.message || "No se pudo eliminar el playlists");
            }
            navigate("/playlists");
        } catch (err) {
            console.error("Error al eliminar la playlist:", err);
            setError(err.message);
        } finally {
            setEliminando(false);
        }
    };

    if (cargando) {
        return <h2 className="mensaje-estado">Cargando detalle de la playlist...</h2>;
    }

    if (error) {
        return (
            <h2 className="mensaje-estado">
                Error al cargar el detalle de la playlist:
                <br />
                {error}
            </h2>
        );
    }

    

    return (
        <section>
            <div id="cabecera-detalle">
                <Link to={"/playlists"} className="volver-catalogo">← Volver a la biblioteca</Link>
                {esAdmin && (
                    <div className="controles-admin">
                        {confirmando ? (
                            <div className="alerta-eliminar">
                                <span className="texto-alerta">¿Eliminar definitivamente?</span>
                                <button className="boton-secundario" onClick={handleDelete} disabled={eliminando}>
                                    {eliminando ? "Eliminando..." : "Sí"}
                                </button>
                                {error && <h2 className="mensaje-estado">Error al eliminar: {error}</h2>}
                                <button className="boton-secundario" onClick={() => setConfirmando(false)}>
                                    No
                                </button>
                            </div>
                        ) : (
                            <>
                                <Link to={`/admin/editar-playlist/${playlist._id}`} className="boton-secundario">
                                    Editar Playlist
                                </Link>
                                <button className="boton-secundario" onClick={() => setConfirmando(true)}>
                                    Eliminar Playlist
                                </button>
                            </>
                        )}
                    </div>
                )}
            </div>

            <div id="contenedor-detalle">
                <div id="detalle-info">
                    <img src={playlist.imagenPlaylistUrl} alt={playlist.nombre} />

                    <div className="detalle-info-texto">
                        <span className="categoria-detalle">{playlist.categoria}</span>
                        <h1>{playlist.nombre}</h1>
                        <p className="descripcion-detalle">{playlist.descripcion}</p>
                        <p className="cantidad-canciones">{canciones.length} canciones</p>

                        {playlist.playlistSpotifyUrl && (
                            <a href={playlist.playlistSpotifyUrl} target="_blank" rel="noreferrer" className="boton-primario">
                                Abrir playlist en Spotify
                            </a>
                        )}
                    </div>
                </div>

                <div id="detalle-canciones">
                    <h2>Canciones</h2>
                    {canciones.length === 0 ? (
                        <p className="mensaje-estado">Esta playlist todavía no tiene canciones</p>
                    ) : (
                        <div className="contenedor-canciones">
                            {canciones.map((track, index) => {
                                const trackId = track.idCancionSpotify || index;
                                return (
                                    <TrackCard
                                        key={trackId}
                                        track={track}
                                        esEstaCancion={Boolean(track.previewUrl) && urlActiva === track.previewUrl}
                                        reproduciendo={reproduciendo}
                                        onTogglePlay={handleTogglePlay}
                                    />
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            <audio ref={audioRef} hidden preload="none" onPlay={() => setReproduciendo(true)} onPause={() => setReproduciendo(false)} onEnded={() => setReproduciendo(false)} />
        </section>
    );
}

export default PlaylistDetailPage;
