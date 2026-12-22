import { useState, useContext } from "react";
import {  useNavigate, Link } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext.js";
import { API_URL } from "../api.js";

const FORM_VACIO = {
    playlistSpotifyUrl: "",
    categoria: "",
};

function CreatePlaylistForm() {
    const navigate = useNavigate();
    const { token } = useContext(AuthContext);
    const [enviado, setEnviado] = useState(false);
    const [form, setForm] = useState(FORM_VACIO);
    const [enviando, setEnviando] = useState(false);
    const [error, setError] = useState(null);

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
            const res = await fetch(`${API_URL}/api/playlists`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    playlistSpotifyUrl: form.playlistSpotifyUrl.trim(),
                    categoria: form.categoria.trim(),
                }),
            });
            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.message || "No se pudo crear la playlist");
            }
            setEnviado(true);
            setForm(FORM_VACIO);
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
                <label htmlFor="playlistSpotifyUrl">URL de Playlist en Spotify</label>
                <input
                    id="playlistSpotifyUrl"
                    name="playlistSpotifyUrl"
                    type="url"
                    value={form.playlistSpotifyUrl}
                    onChange={handleChange}
                    required
                    placeholder="https://open.spotify.com/playlist/..."
                />

                <label htmlFor="categoria">Categoría</label>
                <input
                    id="categoria"
                    name="categoria"
                    value={form.categoria}
                    onChange={handleChange}
                    required
                    maxLength={60}
                />
                
                <small>En playlists de más de 100 tracks, el importador solo incluye vista previa de audio en los primeros 100 temas; el resto se importa sin preview</small>

                <div className="acciones-formulario">
                    <button className="boton-primario" type="submit" disabled={enviando}>
                        {enviando ? "Importando desde Apify..." : "Importar Playlist"}
                    </button>
                    <Link className="boton-secundario" to="/playlists">
                        Cancelar
                    </Link>
                </div>
            </form>
            {enviado && (
                <>
                    <h2 className="mensaje-estado">¡La playlist se importó y guardó correctamente!</h2>
                    <button type="button" className="boton-secundario" onClick={() => navigate("/playlists")}>
                        Volver al catálogo
                    </button>
                </>
            )}

            {error && (
                <h2 className="mensaje-estado">
                    Error al importar la playlist:
                    <br />
                    {error}
                </h2>
            )}
        </>
    );
}

export default CreatePlaylistForm;
