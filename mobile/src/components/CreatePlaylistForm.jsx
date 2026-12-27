import { useContext, useState } from "react";
import { Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { AuthContext } from "../contexts/AuthContext";
import { API_URL, parseJsonSafe } from "../services/api.js";
import ActionButton from "./ActionButton";
import BaseForm, { formStyles } from "./BaseForm";
import StatusMessage from "./StatusMessage";
import { colors } from "../theme/colors";

const FORM_VACIO = {
    playlistSpotifyUrl: "",
    categoria: "",
};

export default function CreatePlaylistForm() {
    const { token, logout } = useContext(AuthContext);
    const [enviado, setEnviado] = useState(false);
    const [form, setForm] = useState(FORM_VACIO);
    const [campoActivo, setCampoActivo] = useState(null);
    const [enviando, setEnviando] = useState(false);
    const [error, setError] = useState(null);

    const handleChange = (name, value) => {
        setForm((actual) => ({
            ...actual,
            [name]: value,
        }));
    };

    const handleSubmit = async () => {
        setError(null);
        setEnviado(false);

        const playlistSpotifyUrl = form.playlistSpotifyUrl.trim();
        const categoria = form.categoria.trim();

        if (!playlistSpotifyUrl) {
            setError("La URL de Spotify es obligatoria");
            return;
        }
        if (!categoria) {
            setError("La categoría es obligatoria");
            return;
        }

        setEnviando(true);
        try {
            const res = await fetch(`${API_URL}/api/playlists`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ playlistSpotifyUrl, categoria }),
            });
            if (res.status === 401) {
                await logout();
                return;
            }
            const data = await parseJsonSafe(res);
            if (!res.ok) {
                throw new Error(data.message || "No se pudo crear la playlist");
            }
            setEnviado(true);
            setForm(FORM_VACIO);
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
                    <Text style={formStyles.label}>URL de Playlist en Spotify</Text>
                    <TextInput
                        style={[
                            formStyles.input,
                            campoActivo === "playlistSpotifyUrl" && formStyles.inputFocused,
                        ]}
                        value={form.playlistSpotifyUrl}
                        onChangeText={(value) => handleChange("playlistSpotifyUrl", value)}
                        onFocus={() => setCampoActivo("playlistSpotifyUrl")}
                        onBlur={() => setCampoActivo(null)}
                        keyboardType="url"
                        autoCapitalize="none"
                        autoCorrect={false}
                        placeholder="https://open.spotify.com/playlist/..."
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

                <Text style={formStyles.helperText}>
                    En playlists de más de 100 tracks, el importador solo incluye vista previa de audio en
                    los primeros 100 temas; el resto se importa sin preview
                </Text>

                <View style={formStyles.accionesFormulario}>
                    <ActionButton
                        title={enviando ? "Importando desde Apify..." : "Importar Playlist"}
                        disabled={enviando}
                        loading={enviando}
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
                    <StatusMessage texto="¡La playlist se importó y guardó correctamente!" />
                    <ActionButton
                        title="Volver al catálogo"
                        variant="secondary"
                        onPress={() => router.push("/(tabs)/playlists")}
                    />
                </>
            )}

            {error && <StatusMessage texto={`Error al importar la playlist:\n${error}`} />}
        </>
    );
}
