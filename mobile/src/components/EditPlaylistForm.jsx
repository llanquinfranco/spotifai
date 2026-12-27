import { useContext, useEffect, useState } from "react";
import { Text, TextInput, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { AuthContext } from "../contexts/AuthContext";
import { API_URL, parseJsonSafe } from "../services/api.js";
import ActionButton from "./ActionButton";
import BaseForm, { formStyles } from "./BaseForm";
import StatusMessage from "./StatusMessage";
import { colors } from "../theme/colors";

const FORM_VACIO = {
    nombre: "",
    descripcion: "",
    categoria: "",
    playlistSpotifyUrl: "",
};

export default function EditPlaylistForm() {
    const { id } = useLocalSearchParams();
    const playlistId = Array.isArray(id) ? id[0] : id;
    const { token, logout } = useContext(AuthContext);
    const [enviado, setEnviado] = useState(false);
    const [form, setForm] = useState(FORM_VACIO);
    const [campoActivo, setCampoActivo] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [enviando, setEnviando] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchPlaylist = async () => {
            setCargando(true);
            setError(null);
            try {
                const res = await fetch(`${API_URL}/api/playlists/${playlistId}`);
                const data = await parseJsonSafe(res);
                if (!res.ok) {
                    throw new Error(data.message || "No se pudo cargar la playlist");
                }
                setForm({
                    nombre: data.nombre || "",
                    descripcion: data.descripcion || "",
                    categoria: data.categoria || "",
                    playlistSpotifyUrl: data.playlistSpotifyUrl || "",
                });
            } catch (err) {
                console.error("Error al cargar la playlist:", err);
                setError(err.message);
            } finally {
                setCargando(false);
            }
        };

        fetchPlaylist();
    }, [playlistId]);

    const handleChange = (name, value) => {
        setForm((actual) => ({
            ...actual,
            [name]: value,
        }));
    };

    const handleSubmit = async () => {
        setError(null);
        setEnviado(false);

        const nombre = form.nombre.trim();
        const descripcion = form.descripcion.trim();
        const categoria = form.categoria.trim();

        if (!nombre) {
            setError("El nombre es obligatorio");
            return;
        }
        if (!categoria) {
            setError("La categoría es obligatoria");
            return;
        }

        setEnviando(true);
        try {
            const res = await fetch(`${API_URL}/api/playlists/${playlistId}`, {
                method: "PUT",
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ nombre, descripcion, categoria }),
            });
            if (res.status === 401) {
                await logout();
                return;
            }
            const data = await parseJsonSafe(res);
            if (!res.ok) {
                throw new Error(data.message || "No se pudo actualizar la playlist");
            }
            setEnviado(true);
        } catch (err) {
            console.error("Error al crear/modificar una playlist:", err);
            setError(err.message);
        } finally {
            setEnviando(false);
        }
    };

    return (
        <>
            <BaseForm>
                <View style={formStyles.field}>
                    <Text style={formStyles.label}>Nombre</Text>
                    <TextInput
                        style={[formStyles.input, campoActivo === "nombre" && formStyles.inputFocused]}
                        value={form.nombre}
                        onChangeText={(value) => handleChange("nombre", value)}
                        onFocus={() => setCampoActivo("nombre")}
                        onBlur={() => setCampoActivo(null)}
                        maxLength={120}
                        placeholderTextColor={colors.textMuted}
                    />
                </View>

                <View style={formStyles.field}>
                    <Text style={formStyles.label}>Descripción</Text>
                    <TextInput
                        style={[
                            formStyles.input,
                            formStyles.multiline,
                            campoActivo === "descripcion" && formStyles.inputFocused,
                        ]}
                        value={form.descripcion}
                        onChangeText={(value) => handleChange("descripcion", value)}
                        onFocus={() => setCampoActivo("descripcion")}
                        onBlur={() => setCampoActivo(null)}
                        multiline
                        maxLength={500}
                        placeholderTextColor={colors.textMuted}
                    />
                </View>

                <View style={formStyles.field}>
                    <Text style={formStyles.label}>Categoría</Text>
                    <TextInput
                        style={[formStyles.input, campoActivo === "categoria" && formStyles.inputFocused]}
                        value={form.categoria}
                        onChangeText={(value) => handleChange("categoria", value)}
                        onFocus={() => setCampoActivo("categoria")}
                        onBlur={() => setCampoActivo(null)}
                        maxLength={60}
                        placeholderTextColor={colors.textMuted}
                    />
                </View>

                <View style={formStyles.field}>
                    <Text style={formStyles.label}>URL de Playlist en Spotify</Text>
                    <TextInput
                        style={[formStyles.input, formStyles.readonly]}
                        value={form.playlistSpotifyUrl}
                        editable={false}
                        placeholderTextColor={colors.textMuted}
                    />
                </View>

                <Text style={formStyles.helperText}>
                    La URL no se puede modificar al editar. Para cambiar de playlist, creá una nueva
                </Text>

                <View style={formStyles.accionesFormulario}>
                    <ActionButton
                        title={
                            cargando
                                ? "Cargando playlist..."
                                : enviando
                                    ? "Guardando..."
                                    : "Guardar Cambios"
                        }
                        disabled={cargando || enviando}
                        onPress={handleSubmit}
                    />
                    <ActionButton
                        title="Cancelar"
                        variant="secondary"
                        onPress={() => router.push("/(tabs)/playlists")}
                    />
                </View>
            </BaseForm>

            {enviado && (
                <>
                    <StatusMessage texto="¡La playlist se actualizó correctamente!" />
                    <ActionButton
                        title="Volver al catálogo"
                        variant="secondary"
                        onPress={() => router.push("/(tabs)/playlists")}
                    />
                </>
            )}

            {error && <StatusMessage texto={`Error al actualizar la playlist:\n${error}`} />}
        </>
    );
}
