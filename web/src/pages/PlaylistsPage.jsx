import { useEffect, useState } from "react";
import PlaylistCard from "../components/PlaylistCard";
import { API_URL } from "../api.js";

const PAGE_SIZE = 3;

function PlaylistsPage() {
    const [playlists, setPlaylists] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);
    const [paginaSolicitada, setPaginaSolicitada] = useState(1);
    const [paginaCargada, setPaginaCargada] = useState(0);
    const [hayMas, setHayMas] = useState(false);

    useEffect(() => {
        const cargarPlaylists = async () => {
            setCargando(true);
            setError(null);
            try {
                const res = await fetch(`${API_URL}/api/playlists?page=${paginaSolicitada}&limit=${PAGE_SIZE}`);
                const data = await res.json();
                if (!res.ok) {
                    throw new Error(data.message || "No se pudieron cargar las playlists");
                }
                setPlaylists((actuales) => (paginaSolicitada === 1 ? data.playlists : [...actuales, ...data.playlists]));
                setPaginaCargada(paginaSolicitada);
                setHayMas(Boolean(data.hasMore) && data.playlists.length > 0);
            } catch (err) {
                console.error("Error al cargar las playlists:", err);
                setError(err.message);
            } finally {
                setCargando(false);
            }
        };
        cargarPlaylists();
    }, [paginaSolicitada]);

    function cargarMas() {
        if (!cargando && hayMas && !error) {
            setPaginaSolicitada(paginaCargada + 1);
        }
    }

    return (
        <section>
            <h1 id="titulo-catalogo">Nuestras Playlists</h1>

            {error && (
                <h2 className="mensaje-estado">
                    Error al cargar las playlists:
                    <br />
                    {error}
                </h2>
            )}

            {cargando && playlists.length === 0 && <h2 className="mensaje-estado">Cargando Biblioteca...</h2>}

            {!cargando && !error && playlists.length === 0 && <h2 className="mensaje-estado">Todavía no hay playlists cargadas</h2>}

            {playlists.length > 0 && (
                <div className="contenedor-playlists">
                    {playlists.map((playlist) => (
                        <PlaylistCard key={playlist._id} playlist={playlist} />
                    ))}
                </div>
            )}

            {cargando && playlists.length > 0 && (
                <h2 className="mensaje-estado" role="status">
                    Cargando más playlists...
                </h2>
            )}

            {!error && hayMas && (
                <button className="boton-primario" type="button" onClick={cargarMas} disabled={cargando}>
                    Cargar más
                </button>
            )}

            {!error && !hayMas && playlists.length > 0 && <h2 className="mensaje-estado">Ya viste todas las playlists</h2>}
        </section>
    );
}

export default PlaylistsPage;
