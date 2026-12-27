import { useState } from "react";
import { Image, Linking, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import ActionButton from "./ActionButton";
import { colors } from "../theme/colors";
import { fonts } from "../theme/fonts";
import { uiStyles } from "../theme/uiStyles";

export default function PlaylistCard({ playlist }) {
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
        <View style={styles.tarjetaPlaylist}>
            <Image
                source={
                    mostrarFallback
                        ? require("../../assets/img/not-found.jpg")
                        : { uri: playlist.imagenPlaylistUrl }
                }
                accessibilityLabel={playlist.nombre}
                style={styles.imagen}
                onError={() => setImagenFallidaUrl(playlist.imagenPlaylistUrl)}
            />
            <Text style={[uiStyles.category, styles.categoriaPlaylist]}>{playlist.categoria}</Text>
            <Text style={styles.nombre}>{playlist.nombre}</Text>
            {!!playlist.descripcion && <Text style={styles.descripcion}>{playlist.descripcion}</Text>}
            <View style={styles.accionesPlaylist}>
                <ActionButton
                    title="Ver canciones"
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
    );
}

const styles = StyleSheet.create({
    tarjetaPlaylist: {
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderWidth: 1,
        borderRadius: 14,
        padding: 18,
        gap: 10,
    },
    imagen: {
        width: "100%",
        aspectRatio: 1,
        borderRadius: 10,
        resizeMode: "cover",
        backgroundColor: colors.surfaceElevated,
    },
    categoriaPlaylist: {
        marginTop: 7,
    },
    nombre: {
        fontFamily: fonts.titleBold,
        fontSize: 20,
        lineHeight: 25,
        letterSpacing: -0.4,
        color: colors.textMain,
    },
    descripcion: {
        fontFamily: fonts.body,
        fontSize: 14,
        lineHeight: 21,
        color: colors.textMain,
    },
    accionesPlaylist: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 10,
        marginTop: 6,
        paddingTop: 10,
    },
});
