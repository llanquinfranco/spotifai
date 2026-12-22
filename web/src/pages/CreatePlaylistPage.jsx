import CreatePlaylistForm from "../components/CreatePlaylistForm";

function CreatePlaylistPage() {
    return (
        <section id="contenedor-abm-playlist">
            <h1>Alta de Nueva Playlist</h1>
            <p>Completá los detalles de la nueva playlist para sumarla a la biblioteca</p>
            <CreatePlaylistForm  />
        </section>
    );
}

export default CreatePlaylistPage;