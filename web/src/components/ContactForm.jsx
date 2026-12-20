import { useState } from "react";
import { API_URL } from "../api.js";

function ContactForm() {
    const [error, setError] = useState(null);
    const [enviando, setEnviando] = useState(false);
    const [enviado, setEnviado] = useState(false);
    const [formData, setFormData] = useState({
        nombre: "",
        correo: "",
        mensaje: "",
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prevState) => ({
            ...prevState,
            [name]: value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError(null);
        setEnviando(true);
        try {
            const res = await fetch(`${API_URL}/api/messages`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });
            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.message || "No se pudo enviar el mensaje");
            }
            setEnviado(true);
            setFormData({ nombre: "", correo: "", mensaje: "" });
            setTimeout(() => {
                setEnviado(false);
            }, 5000);
        } catch (err) {
            console.error("Error al enviar el mensaje:", err);
            setError(err.message);
        } finally {
            setEnviando(false);
        }
    };

    return (
        <>
            <form className="formulario-base" onSubmit={handleSubmit}>
                <label htmlFor="nombre">Nombre y Apellido</label>
                <input type="text" id="nombre" name="nombre" minLength="8" required value={formData.nombre} onChange={handleChange} />

                <label htmlFor="correo">Correo Electrónico</label>
                <input type="email" id="correo" name="correo" required value={formData.correo} onChange={handleChange} />

                <label htmlFor="mensaje">Tu Consulta / Feedback</label>
                <textarea name="mensaje" id="mensaje" rows="5" minLength="15" required value={formData.mensaje} onChange={handleChange}></textarea>

                <button type="submit" className="boton-primario" disabled={enviando}>
                    {enviando ? "Enviando..." : "Enviar Mensaje"}
                </button>
            </form>
            {enviado && <h2 className="mensaje-estado">¡Tu consulta fue enviada correctamente y ya la recibimos!</h2>}
            {error && (
                <h2 className="mensaje-estado">
                    Error al enviar tu consulta:
                    <br />
                    {error}
                </h2>
            )}
        </>
    );
}

export default ContactForm;
