import { useState } from "react";
import { Image, Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import ActionButton from "./ActionButton";
import { colors } from "../theme/colors";
import { fonts } from "../theme/fonts";

export default function TrackCard({ track, esEstaCancion, reproduciendo, onTogglePlay }) {
    const [imagenFallidaUrl, setImagenFallidaUrl] = useState(null);

    const artistas = Array.isArray(track.artistas) ? track.artistas.join(", ") : "";
    const anio = track.fechaLanzamiento?.slice(0, 4);
    const albumTexto = track.nombreAlbum
        ? `${track.nombreAlbum}${anio ? ` (${anio})` : ""}`
        : anio
            ? `(${anio})`
            : "";
    const mostrarFallback = !track.imagenAlbumUrl || imagenFallidaUrl === track.imagenAlbumUrl;

    const abrirEnSpotify = () => {
        Linking.openURL(track.cancionSpotifyUrl).catch((err) => {
            console.error("No se pudo abrir Spotify:", err);
        });
    };

    return (
        <View style={[styles.tarjetaCancion, esEstaCancion && reproduciendo && styles.activa]}>
            <View style={styles.columnaPlay}>
                {track.previewUrl ? (
                    <Pressable
                        style={styles.botonPlayFila}
                        onPress={() => onTogglePlay(track.previewUrl)}
                        accessibilityRole="button"
                        accessibilityLabel={esEstaCancion && reproduciendo ? "Pausa" : "Play"}
                    >
                        <Ionicons
                            name={esEstaCancion && reproduciendo ? "pause" : "play"}
                            size={18}
                            color={colors.textMain}
                        />
                    </Pressable>
                ) : (
                    <Ionicons
                        name="volume-mute-outline"
                        size={18}
                        color={colors.textMuted}
                        accessibilityLabel="Sin Preview"
                    />
                )}
            </View>

            <Image
                style={styles.portada}
                source={
                    mostrarFallback
                        ? require("../../assets/img/not-found.jpg")
                        : { uri: track.imagenAlbumUrl }
                }
                accessibilityLabel={track.nombreAlbum || track.titulo}
                onError={() => {
                    if (track.imagenAlbumUrl) setImagenFallidaUrl(track.imagenAlbumUrl);
                }}
            />

            <View style={styles.infoCancion}>
                <Text style={styles.tituloCancion} numberOfLines={1}>
                    {track.titulo}
                </Text>
                <View style={styles.subtituloCancion}>
                    {track.esExplicita && (
                        <View style={styles.etiquetaExplicita} accessibilityLabel="Canción explícita">
                            <Text style={styles.etiquetaExplicitaTexto}>E</Text>
                        </View>
                    )}
                    <Text style={styles.artistaTexto} numberOfLines={1}>
                        {artistas}
                    </Text>
                </View>
                {!!albumTexto && (
                    <Text style={styles.albumCancion} numberOfLines={1}>
                        {albumTexto}
                    </Text>
                )}
                {!!track.duracion && (
                    <Text style={styles.duracionCancion} numberOfLines={1}>
                        {track.duracion}
                    </Text>
                )}
            </View>

            <View style={styles.accionesCancion}>
                {!!track.cancionSpotifyUrl && (
                    <ActionButton
                        title="Spotify"
                        onPress={abrirEnSpotify}
                        variant="primary"
                        style={styles.botonSpotify}
                        textStyle={styles.botonSpotifyTexto}
                    />
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    tarjetaCancion: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        paddingVertical: 10,
        paddingHorizontal: 10,
        minHeight: 82,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 10,
    },
    activa: {
        backgroundColor: colors.surfaceElevated,
        borderColor: colors.primaryHover,
    },
    columnaPlay: {
        alignItems: "center",
        justifyContent: "center",
        width: 28,
        height: 44,
        flexShrink: 0,
    },
    botonPlayFila: {
        width: "100%",
        height: "100%",
        alignItems: "center",
        justifyContent: "center",
    },
    portada: {
        width: 52,
        height: 52,
        borderRadius: 6,
        resizeMode: "cover",
        backgroundColor: colors.surfaceElevated,
        flexShrink: 0,
    },
    infoCancion: {
        flex: 1,
        minWidth: 0,
        gap: 2,
    },
    tituloCancion: {
        fontFamily: fonts.titleBold,
        fontSize: 14,
        lineHeight: 18,
        color: colors.textMain,
    },
    subtituloCancion: {
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
        minWidth: 0,
    },
    artistaTexto: {
        flex: 1,
        minWidth: 0,
        fontFamily: fonts.body,
        fontSize: 12,
        lineHeight: 16,
        color: colors.textMuted,
    },
    albumCancion: {
        fontFamily: fonts.body,
        fontSize: 12,
        lineHeight: 16,
        color: colors.textMuted,
    },
    duracionCancion: {
        fontFamily: fonts.body,
        fontSize: 12,
        lineHeight: 16,
        color: colors.textMuted,
        fontVariant: ["tabular-nums"],
    },
    etiquetaExplicita: {
        width: 15,
        height: 15,
        flexShrink: 0,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "rgba(255, 255, 255, 0.12)",
        borderRadius: 3,
    },
    etiquetaExplicitaTexto: {
        fontFamily: fonts.bodyBold,
        fontSize: 9,
        lineHeight: 11,
        color: colors.textMuted,
    },
    accionesCancion: {
        alignItems: "center",
        justifyContent: "flex-end",
        flexShrink: 0,
    },
    botonSpotify: {
        minHeight: 34,
        paddingHorizontal: 12,
    },
    botonSpotifyTexto: {
        fontSize: 11,
        letterSpacing: 0.4,
    },
});
