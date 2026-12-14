import { useContext, useEffect, useState, useRef } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext";
import TrackCard from "../components/TrackCard";
import { API_URL } from "../api.js";

function PlaylistDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { token } = useContext(AuthContext);
    const [playlist, setPlaylist] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [eliminando, setEliminando] = useState(false);
    const [error, setError] = useState(null);

    const [confirmando, setConfirmando] = useState(false);
    const { currentUser } = useContext(AuthContext);
    const esAdmin = currentUser?.rol === "admin";

    const audioRef = useRef(null);
    const [urlActiva, setUrlActiva] = useState(null);
    const [reproduciendo, setReproduciendo] = useState(false);
    const [silenciado, setSilenciado] = useState(false);
    const [cancionExpandida, setCancionExpandida] = useState(null);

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

    const handleTogglePlay = (previewUrl) => {
        const audio = audioRef.current;

        if (urlActiva !== previewUrl) {
            audio.src = previewUrl;
            setUrlActiva(previewUrl);
            audio.play();
            setReproduciendo(true);
            return;
        }

        if (reproduciendo) {
            audio.pause();
            setReproduciendo(false);
        } else {
            audio.play();
            setReproduciendo(true);
        }
    };

    const handleToggleMute = (previewUrl) => {
        if (urlActiva !== previewUrl) {
            return;
        }
        const siguiente = !silenciado;
        audioRef.current.muted = siguiente;
        setSilenciado(siguiente);
    };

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

    const canciones = Array.isArray(playlist.canciones) ? playlist.canciones : (playlist.tracks?.items || []).map((item) => item.track || item);

    return (
        <section>
            <div id="cabecera-detalle">
                <Link to={"/playlists"}>← Volver a la biblioteca</Link>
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
                                    Editar Producto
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
                    <img src={playlist.imagenUrl} alt={playlist.nombre} />
                    <h1>{playlist.nombre}</h1>
                    <p>{playlist.categoria}</p>
                    <p>{playlist.descripcion}</p>
                </div>

                <div id="detalle-canciones">
                    {canciones.length === 0 ? (
                        <h2 className="mensaje-estado">Esta playlist todavía no tiene canciones</h2>
                    ) : (
                        <div className="contenedor-canciones">
                            {canciones.map((track, index) => {
                                const trackId = track._id || track.id || index;
                                const previewUrl = track.preview_url || track.previewUrl || "";

                                return (
                                    <TrackCard
                                        key={trackId}
                                        track={track}
                                        esEstaCancion={Boolean(previewUrl) && urlActiva === previewUrl}
                                        reproduciendo={reproduciendo}
                                        silenciado={silenciado}
                                        expandida={cancionExpandida === trackId}
                                        onTogglePlay={handleTogglePlay}
                                        onToggleMute={handleToggleMute}
                                        onToggleInfo={() => setCancionExpandida((prev) => (prev === trackId ? null : trackId))}
                                    />
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}

export default PlaylistDetailPage;
