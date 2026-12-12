import { Link } from "react-router-dom";

function NotFoundPage() {
    return (
        <section id="contenedor-404">
            <h2>Página no encontrada</h2>
            <Link to="/" className="boton-primario">Volver al inicio</Link>
        </section>
    );
}

export default NotFoundPage;