import PlaylistForm from "../components/PlaylistForm";

function CreatePlaylistPage() {
    return (
        <section id="contenedor-abm-playlist">
            <h2>Alta de Nueva Playlist</h2>
            <p>Completá los detalles de la nueva playlist para sumarla a la biblioteca</p>
            <PlaylistForm  />
        </section>
    );
}

export default CreatePlaylistPage;