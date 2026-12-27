import { useState } from "react";
import { Image, Linking, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { router } from "expo-router";
import ActionButton from "./ActionButton";
import { colors } from "../theme/colors";
import { fonts } from "../theme/fonts";
import { uiStyles } from "../theme/uiStyles";

export default function PlaylistFeaturedCard({ playlist }) {
    const { width } = useWindowDimensions();
    const esAncha = width >= 520;
    const [imagenFallidaUrl, setImagenFallidaUrl] = useState(null);

    const urlSpotify =
        playlist.playlistSpotifyUrl ||
        (playlist.idPlaylistSpotify ? `https://open.spotify.com/playlist/${playlist.idPlaylistSpotify}` : "");
    const mostrarFallback = !playlist.imagenPlaylistUrl || imagenFallidaUrl === playlist.imagenPlaylistUrl;

    const abrirEnSpotify = () => {
        Linking.openURL(urlSpotify).catch((err) => {
            console.error("No se pudo abrir Spotify:", err);
        });
    };

    return (
        <View style={[styles.tarjetaPlaylistDestacada, esAncha && styles.tarjetaRow]}>
            <Image
                source={
                    mostrarFallback
                        ? require("../../assets/img/not-found.jpg")
                        : { uri: playlist.imagenPlaylistUrl }
                }
                accessibilityLabel={`Portada de ${playlist.nombre}`}
                style={[styles.destacadaImagen, esAncha && styles.destacadaImagenRow]}
                onError={() => setImagenFallidaUrl(playlist.imagenPlaylistUrl)}
            />

            <View style={styles.destacadaInfo}>
                <Text style={uiStyles.category}>{playlist.categoria}</Text>
                <Text style={styles.destacadaNombre}>{playlist.nombre}</Text>
                {!!playlist.descripcion && (
                    <Text style={styles.destacadaDescripcion}>{playlist.descripcion}</Text>
                )}
                <Text style={styles.destacadaCantidad}>
                    {playlist.cantidadCanciones ?? 0} canciones
                </Text>

                <View style={styles.destacadaAcciones}>
                    <ActionButton
                        title="Ver playlist"
                        onPress={() => router.push(`/playlists/${playlist._id}`)}
                    />
                    {!!urlSpotify && (
                        <ActionButton
                            title="Abrir en Spotify"
                            variant="secondary"
                            onPress={abrirEnSpotify}
                        />
                    )}
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    tarjetaPlaylistDestacada: {
        width: "100%",
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderWidth: 1,
        borderRadius: 16,
        padding: 20,
        gap: 20,
    },
    tarjetaRow: {
        flexDirection: "row",
        alignItems: "center",
        padding: 24,
        gap: 28,
    },
    destacadaImagen: {
        width: "100%",
        aspectRatio: 1,
        borderRadius: 12,
        resizeMode: "cover",
        backgroundColor: colors.surfaceElevated,
    },
    destacadaImagenRow: {
        width: 220,
        height: 220,
        aspectRatio: undefined,
        flexShrink: 0,
    },
    destacadaInfo: {
        alignItems: "flex-start",
        gap: 8,
        minWidth: 0,
        flex: 1,
    },
    destacadaNombre: {
        fontFamily: fonts.titleBold,
        fontSize: 24,
        lineHeight: 28,
        letterSpacing: -0.48,
        color: colors.textMain,
    },
    destacadaDescripcion: {
        fontFamily: fonts.body,
        fontSize: 14,
        lineHeight: 21,
        color: colors.textMuted,
    },
    destacadaCantidad: {
        fontFamily: fonts.bodyMedium,
        fontSize: 14,
        color: colors.textMain,
        marginTop: 2,
    },
    destacadaAcciones: {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        gap: 12,
        marginTop: 8,
    },
});
