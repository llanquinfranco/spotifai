import EditPlaylistForm from "../components/EditPlaylistForm";

function EditPlayListPage() {
    return (
        <section id="contenedor-abm-playlist">
            <h1>Edición de Playlist</h1>
            <p>Modifique los campos que quiera para actualizar la biblioteca</p>
            <EditPlaylistForm />
        </section>
    );
}

export default EditPlayListPage;