import { useEffect, useState } from "react";
import * as SecureStore from "expo-secure-store";
import { jwtDecode } from "jwt-decode";
import { AuthContext } from "./AuthContext";
import { API_URL, parseJsonSafe } from "../services/api.js";

const TOKEN_KEY = "authToken";

export const AuthProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(null);
    const [token, setToken] = useState(null);
    const [cargando, setCargando] = useState(true);

    // Este efecto se ejecuta solo una vez, cuando la app carga.
    useEffect(() => {
        const checkAuth = async () => {
            try {
                const savedToken = await SecureStore.getItemAsync(TOKEN_KEY);
                if (!savedToken) {
                    setCargando(false);
                    return;
                }

                const decodedUser = jwtDecode(savedToken);
                // Comprobar si el token expiró
                if (decodedUser.exp && decodedUser.exp * 1000 < Date.now()) {
                    await SecureStore.deleteItemAsync(TOKEN_KEY);
                    setCurrentUser(null);
                    setToken(null);
                    return;
                }
                // Si el token sigue vigente, restaurar la sesión
                setToken(savedToken);
                setCurrentUser(decodedUser);
            } catch (error) {
                await SecureStore.deleteItemAsync(TOKEN_KEY);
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
        const data = await parseJsonSafe(res);
        if (!res.ok) {
            throw new Error(data.message || "No se pudo iniciar sesión");
        }
        await SecureStore.setItemAsync(TOKEN_KEY, data.token);
        setToken(data.token);
        setCurrentUser(data.user);
    }

    const logout = async () => {
        await SecureStore.deleteItemAsync(TOKEN_KEY);
        setToken(null);
        setCurrentUser(null);
    };

    const value = { currentUser, token, cargando, login, logout };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
