import { useCallback, useEffect, useState } from "react";
import {
    Image,
    ImageBackground,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { router } from "expo-router";
import { API_URL, parseJsonSafe } from "../../services/api.js";
import PlaylistFeaturedCard from "../../components/PlaylistFeaturedCard";
import ActionButton from "../../components/ActionButton";
import StatusMessage from "../../components/StatusMessage";
import { colors } from "../../theme/colors";
import { fonts } from "../../theme/fonts";
import { uiStyles } from "../../theme/uiStyles";
import Footer from "../../components/Footer";

const funcionalidades = [
    {
        imagen: require("../../../assets/img/ss1.png"),
        descripcion: "Portada y recomendación de playlist en SpotiFAI",
        texto: "Descubrí una playlist distinta desde la portada y entrá directo a explorarla o abrirla en Spotify",
    },
    {
        imagen: require("../../../assets/img/ss2.png"),
        descripcion: "Catálogo de playlists en SpotiFAI",
        texto: "Explorá playlists por categoría y encontrá tu próximo sonido, desde clásicos hasta lanzamientos recientes",
    },
    {
        imagen: require("../../../assets/img/ss3.png"),
        descripcion: "Detalle de canciones en SpotiFAI",
        texto: "Conocé cada playlist: artistas, álbumes, duración y acceso rápido a Spotify en una vista ordenada",
    },
];

export default function HomeScreen() {
    const [playlist, setPlaylist] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [refrescando, setRefrescando] = useState(false);
    const [error, setError] = useState(null);

    const fetchPlaylist = useCallback(async ({ esRefresh = false } = {}) => {
        if (esRefresh) setRefrescando(true);
        else setCargando(true);
        setError(null);
        try {
            const res = await fetch(`${API_URL}/api/playlists/random`);
            const data = await parseJsonSafe(res);
            if (!res.ok) {
                throw new Error(data.message || "No se pudo cargar la playlist destacada");
            }
            setPlaylist(data);
        } catch (err) {
            console.error("Error al cargar la playlist destacada:", err);
            setError(err.message);
        } finally {
            setCargando(false);
            setRefrescando(false);
        }
    }, []);

    useEffect(() => {
        fetchPlaylist();
    }, [fetchPlaylist]);

    return (
        <ScrollView
            style={uiStyles.screen}
            contentContainerStyle={styles.contenido}
            refreshControl={
                <RefreshControl
                    refreshing={refrescando}
                    onRefresh={() => fetchPlaylist({ esRefresh: true })}
                    tintColor={colors.primary}
                    colors={[colors.primary]}
                />
            }
        >
            <ImageBackground
                source={require("../../../assets/img/hero-banner.webp")}
                style={styles.heroBanner}
                resizeMode="cover"
            >
                <View style={styles.heroOverlay}>
                    <View style={styles.heroContenido}>
                        <Text style={styles.heroTitulo}>Bienvenidos a SpotiFAI</Text>
                        <Text style={styles.heroTexto}>
                            Descubrí nuestra página dedicada a la música. Aquí encontrarás todo lo que
                            necesitas para disfrutar de tus canciones favoritas, con cualquier variedad que
                            desees ¡Sumergite en el sonido y encuentra tu playlist favorita!
                        </Text>
                        <ActionButton
                            title="Explorar playlists"
                            onPress={() => router.push("/(tabs)/playlists")}
                        />
                    </View>
                </View>
            </ImageBackground>

            <View style={styles.playlistDestacada}>
                <View style={styles.cabeceraDestacada}>
                    <Text style={styles.subtituloSeccion}>Playlist a Descubrir</Text>
                    <ActionButton
                        title="Ver Todo"
                        variant="secondary"
                        onPress={() => router.push("/(tabs)/playlists")}
                    />
                </View>

                <View style={styles.contenedorDestacada}>
                    {cargando ? (
                        <StatusMessage texto="Cargando playlist destacada..." />
                    ) : error ? (
                        <StatusMessage texto={`Error al cargar playlist destacada:\n${error}`} />
                    ) : playlist ? (
                        <PlaylistFeaturedCard playlist={playlist} />
                    ) : (
                        <StatusMessage texto="Todavía no hay playlists en la biblioteca." />
                    )}
                </View>
            </View>

            <View style={styles.imagenes}>
                <Text style={styles.subtituloSeccion}>Descubrí las funcionalidades</Text>
                {funcionalidades.map((item) => (
                    <View key={item.descripcion} style={styles.captura}>
                        <Image
                            source={item.imagen}
                            accessibilityLabel={item.descripcion}
                            style={styles.capturaImagen}
                        />
                        <Text style={styles.capturaTexto}>{item.texto}</Text>
                    </View>
                ))}
            </View>
            <Footer />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    contenido: {
        paddingBottom: 32,
    },
    heroBanner: {
        width: "100%",
        minHeight: 300,
        backgroundColor: colors.background,
    },
    heroOverlay: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.72)",
        paddingHorizontal: 20,
        paddingVertical: 32,
        justifyContent: "center",
    },
    heroContenido: {
        alignItems: "flex-start",
        gap: 18,
    },
    heroTitulo: {
        fontFamily: fonts.titleBold,
        fontSize: 34,
        lineHeight: 39,
        letterSpacing: -0.68,
        color: colors.textMain,
    },
    heroTexto: {
        fontFamily: fonts.body,
        fontSize: 16,
        lineHeight: 24,
        color: colors.textMain,
    },
    playlistDestacada: {
        paddingHorizontal: 16,
        paddingTop: 28,
        paddingBottom: 12,
        gap: 18,
    },
    cabeceraDestacada: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
    },
    subtituloSeccion: {
        fontFamily: fonts.titleBold,
        fontSize: 22,
        letterSpacing: -0.44,
        color: colors.textMain,
        flexShrink: 1,
    },
    contenedorDestacada: {
        width: "100%",
    },
    imagenes: {
        paddingHorizontal: 16,
        paddingTop: 24,
        gap: 18,
    },
    captura: {
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.primary,
        borderRadius: 16,
        padding: 16,
        gap: 14,
    },
    capturaImagen: {
        width: "100%",
        aspectRatio: 16 / 9,
        borderRadius: 10,
        resizeMode: "cover",
    },
    capturaTexto: {
        fontFamily: fonts.body,
        fontSize: 14,
        lineHeight: 21,
        color: colors.textMuted,
        textAlign: "center",
    },
});
