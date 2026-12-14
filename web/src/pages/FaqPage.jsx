import { useState } from "react";

const faqs = [
    {
        pregunta: "¿Qué es SpotiFAI y cómo funciona?",
        respuesta:
            "SpotiFAI es una plataforma web pensada para descubrir playlists curadas por género, estado de ánimo o actividad. Podés explorar el catálogo completo, entrar al detalle de cada lista para revisar sus canciones, artistas y álbumes, y abrirlas directamente en Spotify.",
    },
    {
        pregunta: "¿La plataforma es gratuita o necesito crear una cuenta?",
        respuesta:
            "El acceso al catálogo es completamente gratuito y público: no necesitás iniciar sesión ni suscribirte a ningún plan para navegar por las playlists o ver sus canciones. El inicio de sesión está reservado únicamente para la administración y actualización del catálogo.",
    },
    {
        pregunta: "¿Puedo escuchar las canciones completas desde SpotiFAI?",
        respuesta:
            "Dentro de la vista de detalle podés reproducir fragmentos de vista previa (previews) en las canciones que los tengan disponibles. Si un tema no cuenta con preview en Spotify o querés escucharlo completo, tenés el enlace directo para abrir la canción o la playlist entera en Spotify.",
    },
    {
        pregunta: "¿Hay playlists para diferentes estados de ánimo y actividades?",
        respuesta:
            "Sí, contamos con una selección variada de playlists organizadas por estilos, momentos del día y actividades. Desde listas tranquilas para concentrarte o relajarte hasta selecciones con más energía para entrenar, vas a encontrar opciones para cada ocasión.",
    },
    {
        pregunta: "¿Quién carga y actualiza las playlists del catálogo?",
        respuesta:
            "El catálogo es gestionado por el equipo administrador de SpotiFAI, que se encarga de incorporar nuevas listas, actualizar su información y mantener el contenido organizado para que siempre encuentres recomendaciones listas para escuchar.",
    },
    {
        pregunta: "¿Cómo puedo reportar un problema o enviar una sugerencia?",
        respuesta:
            'Si encontraste algún inconveniente en la página, querés sugerir una playlist o dejarnos tu opinión, podés escribirnos directamente a través del formulario disponible en la sección "Contacto". Tu mensaje queda registrado para que podamos revisarlo a la brevedad.',
    },
];

function FaqPage() {
    const [abiertaIndex, setAbiertaIndex] = useState(null);

    const handleToggle = (index) => {
        setAbiertaIndex((prev) => (prev === index ? null : index));
    };

    return (
        <section id="contenedor-faq">
            <h2>Preguntas Frecuentes</h2>

            {faqs.map((item, index) => {
                const estaActiva = abiertaIndex === index;

                return (
                    <div key={item.pregunta} className={`faq ${estaActiva ? "active" : ""}`}>
                        <div className="pregunta" onClick={() => handleToggle(index)}>
                            <h3>{item.pregunta}</h3>
                            <img src="icons/down-chevron.svg" alt="Down Chevron" />
                        </div>

                        {estaActiva && (
                            <div className="respuesta">
                                <p>{item.respuesta}</p>
                            </div>
                        )}
                    </div>
                );
            })}
        </section>
    );
}

export default FaqPage;
