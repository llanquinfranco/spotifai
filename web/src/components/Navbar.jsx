import { useContext } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext";

function Navbar() {
    const location = useLocation();
    const navigate = useNavigate();
    const { currentUser, logout } = useContext(AuthContext);
    
    const handleLogout = () => {
        logout();
        navigate("/");
    };
    
    return (
        <header>
            <div id="contenedor-header">
                <Link to={"/"} id="header-logo">
                    <img src="/icons/iconofaigrande.png" alt="SpotiFAI" />
                    SpotiFAI
                </Link>

                <nav>
                    <ul id="nav-lista">
                        <li>
                            <Link to={"/"} className={location.pathname === "/" ? "active" : ""}>
                                Inicio
                            </Link>
                        </li>
                        <li>
                            <Link to={"/playlists"} className={location.pathname === "/playlists" ? "active" : ""}>
                                Playlists
                            </Link>
                        </li>
                        <li>
                            <Link to={"/faq"} className={location.pathname === "/faq" ? "active" : ""}>
                                FAQ
                            </Link>
                        </li>
                        <li>
                            <Link to={"/contacto"} className={location.pathname === "/contacto" ? "active" : ""}>
                                Contacto
                            </Link>
                        </li>
                    </ul>
                </nav>

                <div id="header-cuenta">
                    {currentUser && currentUser.rol === "admin" ? (
                        <>
                            <Link to="/admin/crear-playlist">
                                Crear playlist
                            </Link>
                            <Link to="/admin/consultas">
                                Ver consultas
                            </Link>
                            <Link to="/" onClick={handleLogout}>
                                Cerrar sesión
                            </Link>
                        </>
                    ) : (
                        <Link to="/login">
                            <img src="/icons/user.svg" alt="Cuenta de usuario" />
                            Iniciar sesión
                        </Link>
                    )}
                </div>
            </div>
        </header>
    );
}

export default Navbar;
