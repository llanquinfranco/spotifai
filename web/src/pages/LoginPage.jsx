import { useState, useContext } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext";

function LoginPage() {
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();
    const location = useLocation();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState(null);
    const [enviando, setEnviando] = useState(false);
    
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setEnviando(true);
        try {
            await login({ email, password });
            const destino = location.state?.desde || "/";
            navigate(destino, { replace: true });
        } catch (err) {
            setError(err.message);
        } finally {
            setEnviando(false);
        }
    };
    
    return (
        <section id="contenedor-usuario">
            <h2>Iniciar sesión</h2>
            <p>Ingresá como administrador a SpotiFAI</p>

            <form className="formulario-base" onSubmit={handleSubmit}>
                <label htmlFor="login-email">Email</label>
                <input id="login-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />

                <label htmlFor="login-password">Contraseña</label>
                <input id="login-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />

                <button type="submit" disabled={enviando} className="boton-primario">
                    {enviando ? "Ingresando..." : "Ingresar"}
                </button>

            </form>
            {error && (
                <h2 className="mensaje-estado">
                    Error al iniciar sesión:
                    <br />
                    {error}
                </h2>
            )}
        </section>
    );
}

export default LoginPage;