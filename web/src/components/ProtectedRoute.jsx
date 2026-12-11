import { useContext, useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext";

function ProtectedRoute({ children, soloAdmin = false }) {
    const { currentUser, cargando } = useContext(AuthContext);
    const location = useLocation();
    const [redirigir, setRedirigir] = useState(false);

    const sinPermisoAdmin = !cargando && currentUser && soloAdmin && currentUser.rol !== "admin";
    
    useEffect(() => {
        if (!sinPermisoAdmin) return;
        const timer = setTimeout(() => setRedirigir(true), 5000);
        return () => clearTimeout(timer);
    }, [sinPermisoAdmin]);
    
    if (cargando) {
        return <h2 className="mensaje-estado">Verificando sesión...</h2>;
    }

    if (!currentUser) {
        return <Navigate to="/login" replace state={{ desde: location.pathname }} />;
    }

    if (sinPermisoAdmin) {
        if (redirigir) {
            return <Navigate to="/" replace />;
        }
        return (
            <h2 className="mensaje-estado">
                Necesitás ser administrador para ver esta página. Volviendo al inicio...
            </h2>
        );
    }

    return children;
}

export default ProtectedRoute;