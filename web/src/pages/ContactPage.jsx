import ContactForm from "../components/ContactForm";

function ContactPage() {
    return(
        <section id="contenedor-contacto">
            <h1>Centro de ayuda y contacto</h1>
            <p>Completá los datos y te responderemos a la brevedad</p>
            <ContactForm />
        </section>
    );
}

export default ContactPage;