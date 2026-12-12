import { useState } from "react";

const faqs = [
    {
        pregunta: "¿La plataforma es gratuita?",
        respuesta:
            "Sí, nuestra plataforma es completamente gratuita. Puedes descubrir un sinfín de playlists, lo que garantiza que nunca te quedes sin música. Queremos que toda la comunidad amante de la música disfrute de la experiencia sin restricciones, por lo que no ofrecemos una versión premium. Explora, guarda y comparte tus playlists favoritas sin costo alguno y sumérgete en un mundo musical sin límites.",
    },
    {
        pregunta: "¿Hay playlists para diferentes estados de ánimo y actividades?",
        respuesta: "Sí, tenemos una variedad de playlists curadas para diferentes estados de ánimo y actividades. Desde playlists para relajarte hasta listas de reproducción para entrenar, encontrarás algo para cada ocasión.",
    },
    {
        pregunta: "¿Cómo puedo reportar un problema o dar feedback sobre la plataforma?",
        respuesta: 'Puedes reportar problemas o dar feedback a través de nuestro formulario de contacto en la sección "Contacto"',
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
