import { useState, useEffect, useContext } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext.js";
import { API_URL } from "../api.js";

const FORM_VACIO = {
    nombre: "",
    descripcion: "",
    categoria: "",
    playlistSpotifyUrl: "",
};

function EditPlaylistForm() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { token } = useContext(AuthContext);
    const [enviado, setEnviado] = useState(false);
    const [form, setForm] = useState(FORM_VACIO);
    const [cargando, setCargando] = useState(true);
    const [enviando, setEnviando] = useState(false);
    const [error, setError] = useState(null);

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
                setForm({
                    nombre: data.nombre || "",
                    descripcion: data.descripcion || "",
                    categoria: data.categoria || "",
                    playlistSpotifyUrl: data.playlistSpotifyUrl || "",
                });
            } catch (err) {
                console.error("Error al cargar la playlist:", err);
                setError(err.message);
            } finally {
                setCargando(false);
            }
        };

        fetchPlaylist();
    }, [id]);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setForm((actual) => ({
            ...actual,
            [name]: value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError(null);
        setEnviado(false);
        setEnviando(true);
        try {
            const res = await fetch(`${API_URL}/api/playlists/${id}`, {
                method: "PUT",
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    nombre: form.nombre,
                    descripcion: form.descripcion,
                    categoria: form.categoria,
                }),
            });
            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.message || "No se pudo actualizar la playlist");
            }
            setEnviado(true);
        } catch (err) {
            console.error("Error al crear/modificar una playlist:", err);
            setError(err.message);
        } finally {
            setEnviando(false);
        }
    };

    return (
        <>
            <form className="formulario-base" onSubmit={handleSubmit}>
                <label htmlFor="nombre">Nombre</label>
                <input id="nombre" name="nombre" value={form.nombre} onChange={handleChange} required maxLength={120} />

                <label htmlFor="descripcion">Descripción</label>
                <textarea id="descripcion" name="descripcion" value={form.descripcion} onChange={handleChange} rows={4} maxLength={500} />

                <label htmlFor="categoria">Categoría</label>
                <input id="categoria" name="categoria" value={form.categoria} onChange={handleChange} maxLength={60} />

                <label htmlFor="playlistSpotifyUrl">URL de Playlist en Spotify</label>
                <input
                    id="playlistSpotifyUrl"
                    name="playlistSpotifyUrl"
                    type="url"
                    className="input-bloqueado"
                    value={form.playlistSpotifyUrl}
                    readOnly
                    aria-readonly="true"
                />

                <small>La URL no se puede modificar al editar. Para cambiar de playlist, creá una nueva</small>

                <div className="acciones-formulario">
                    <button className="boton-primario" type="submit" disabled={cargando || enviando}>
                        {cargando ? "Cargando playlist..." : enviando ? "Guardando..." : "Guardar Cambios"}
                    </button>
                    <Link className="boton-secundario" to="/playlists">
                        Cancelar
                    </Link>
                </div>
            </form>
            {enviado && (
                <>
                    <h2 className="mensaje-estado">¡La playlist se actualizó correctamente!</h2>
                    <button type="button" className="boton-secundario" onClick={() => navigate("/playlists")}>
                        Volver al catálogo
                    </button>
                </>
            )}
            {error && (
                <h2 className="mensaje-estado">
                    Error al actualizar la playlist:
                    <br />
                    {error}
                </h2>
            )}
        </>
    );
}

export default EditPlaylistForm;
