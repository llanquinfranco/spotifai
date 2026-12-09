import { useState, useEffect  } from "react";
import { jwtDecode } from "jwt-decode";
import { AuthContext } from "./AuthContext";
import { API_URL } from "../api.js";

export const AuthProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(null);
    const [token, setToken] = useState(null);
    const [cargando, setCargando] = useState(true);

    // Este efecto se ejecuta solo una vez, cuando la app carga.
    useEffect(() => {
        const checkAuth = () => {
            const savedToken = localStorage.getItem("authToken");
            if (!savedToken) {
                setCargando(false);
                return;
            }
            try {
                const decodedUser = jwtDecode(savedToken);

                // Comprobar si el token expiró
                if (decodedUser.exp && decodedUser.exp * 1000 < Date.now()) {
                    localStorage.removeItem("authToken");
                    setCurrentUser(null);
                    setToken(null);
                    return;
                }

                // Si el token sigue vigente, restaurar la sesión
                setToken(savedToken);
                setCurrentUser(decodedUser);
            } catch (error) {
                localStorage.removeItem("authToken");
                setCurrentUser(null);
                setToken(null);
                console.error("Error al restaurar la sesión:", error);
            } finally {
                setCargando(false);
            }
        };
        checkAuth();
    }, []);

    async function login({ email, password }) {
        const res = await fetch(`${API_URL}/api/users/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok) {
            throw new Error(data.message || "No se pudo iniciar sesión");
        }
        localStorage.setItem("authToken", data.token);
        const decodedUser = jwtDecode(data.token);
        setToken(data.token);
        setCurrentUser(decodedUser);
    }

    const logout = () => {
        localStorage.removeItem("authToken");
        setToken(null);
        setCurrentUser(null);
    };


    const value = { currentUser, token, cargando, login, logout };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
