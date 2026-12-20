import { useContext, useEffect, useState } from "react";
import { API_URL } from "../api.js";
import { AuthContext } from "../contexts/AuthContext.js";

function MessagesPage() {
    const { token, logout } = useContext(AuthContext);
    const [mensajes, setMensajes] = useState([]);
    const [estado, setEstado] = useState("todos");
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");
    const [actualizandoId, setActualizandoId] = useState(null);

    useEffect(() => {
        const fetchMensajes = async () => {
            setCargando(true);
            setError(null);
            try {
                const res = await fetch(`${API_URL}/api/messages`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                if (res.status === 401) {
                    logout();
                    return;
                }
                const data = await res.json();
                if (!res.ok) {
                    throw new Error(data.message || "No se pudieron cargar las consultas");
                }
                setMensajes(data);
            } catch (err) {
                console.error("Error al cargar las consultas:", err);
                setError(err.message);
            } finally {
                setCargando(false);
            }
        };

        fetchMensajes();
    }, [token, logout]);

    const handleChange = async (event, consulta) => {
        if (event.target.tagName === "SELECT") {
            setEstado(event.target.value);
            return;
        }

        if (!consulta) return;

        const nuevoEstado = consulta.estado === "pendiente" ? "resuelta" : "pendiente";
        setActualizandoId(consulta._id);
        setError("");

        try {
            const res = await fetch(`${API_URL}/api/messages/${consulta._id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ estado: nuevoEstado }),
            });
            if (res.status === 401) {
                logout();
                return;
            }
            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.message || "No se pudo actualizar la consulta.");
            }
            setMensajes((prev) => prev.map((item) => (item._id === consulta._id ? { ...item, estado: data.estado ?? nuevoEstado } : item)));
        } catch (err) {
            setError(err.message);
        } finally {
            setActualizandoId(null);
        }
    };

    const mensajesVisibles = mensajes.filter((mensaje) => estado === "todos" || mensaje.estado === estado);

    return (
        <section id="contenedor-mensajes">
            <div className="cabecera-mensajes">
                <h1>Consultas recibidas</h1>
                <label className="filtro-estado">
                    <select className="select-filtro-estado" value={estado} onChange={handleChange}>
                        <option value="todos">Todas</option>
                        <option value="pendiente">Pendientes</option>
                        <option value="resuelta">Resueltas</option>
                    </select>
                </label>
            </div>

            {cargando && <h2 className="mensaje-estado">Cargando consultas...</h2>}
            {error && (
                <h2 className="mensaje-estado">
                    Error al cargar las consultas:
                    <br />
                    {error}
                </h2>
            )}
            {!cargando && !error && mensajesVisibles.length === 0 && <h2 className="mensaje-estado">No hay consultas para mostrar</h2>}
            <div className="lista-consultas">
                {mensajesVisibles.map((mensaje) => (
                    <article className="tarjeta-consulta" key={mensaje._id}>
                        <h2>{mensaje.nombre}</h2>
                        <p className="detalles-mensaje">
                            <a href={`mailto:${mensaje.correo}`}>{mensaje.correo}</a>
                            {" - "}
                            <time dateTime={mensaje.createdAt}>
                                {new Date(mensaje.createdAt).toLocaleString("es-AR", {
                                    timeZone: "America/Argentina/Buenos_Aires",
                                    year: "numeric",
                                    month: "2-digit",
                                    day: "2-digit",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                    second: "2-digit",
                                    hour12: false,
                                })}
                            </time>
                        </p>
                        <p className="texto-consulta">{mensaje.mensaje}</p>

                        <div className="pie-consulta">
                            <p className={`estado-consulta estado-consulta--${mensaje.estado}`}>{mensaje.estado}</p>
                            <button className="boton-secundario" type="button" disabled={actualizandoId === mensaje._id} onClick={(event) => handleChange(event, mensaje)}>
                                {actualizandoId === mensaje._id ? "Guardando..." : `Marcar como ${mensaje.estado === "pendiente" ? "resuelta" : "pendiente"}`}
                            </button>
                        </div>
                    </article>
                ))}
            </div>
        </section>
    );
}

export default MessagesPage;
