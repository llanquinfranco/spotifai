import { Link } from "react-router-dom";

function NotFoundPage() {
    return (
        <section id="contenedor-404">
            <h2 className="mensaje-estado">Página no encontrada</h2>
            <Link to="/">Volver al inicio</Link>
        </section>
    );
}

export default NotFoundPage;