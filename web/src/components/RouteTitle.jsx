import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const TITLES = [
    ["/", ""],
    ["/playlists", "Playlists"],
    ["/faq", "Preguntas frecuentes"],
    ["/contacto", "Contacto"],
    ["/login", "Ingresar"],
    ["/admin/crear-playlist", "Crear Playlist"],
    ["/admin/consultas", "Consultas recibidas"],
];

function RouteTitle() {
    const { pathname } = useLocation();

    useEffect(() => {
        let label;

        if (pathname.startsWith("/playlists/")) {
            label = "Detalle de playlist";
        } else if (pathname.startsWith("/admin/editar-playlist/")) {
            label = "Editar Playlist";
        } else {
            label = TITLES.find(([path]) => path === pathname)?.[1];
        }

        document.title = label ? `${label} | SpotiFAI` : "SpotiFAI";
    }, [pathname]);

    return null;
}

export default RouteTitle;