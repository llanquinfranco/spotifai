import { useCallback, useEffect, useState } from "react";
import {
    Image,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    View,
    useWindowDimensions,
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
        imagen: require("../../../assets/img/ss1.jpg"),
        descripcion: "Portada y recomendación de playlist en SpotiFAI",
        texto: "Descubrí una playlist distinta desde la portada y entrá directo a explorarla o abrirla en Spotify",
    },
    {
        imagen: require("../../../assets/img/ss2.jpg"),
        descripcion: "Catálogo de playlists en SpotiFAI",
        texto: "Explorá playlists por categoría y encontrá tu próximo sonido, desde clásicos hasta lanzamientos recientes",
    },
    {
        imagen: require("../../../assets/img/ss3.jpg"),
        descripcion: "Detalle de canciones en SpotiFAI",
        texto: "Conocé cada playlist: artistas, álbumes, duración y acceso rápido a Spotify en una vista ordenada",
    },
];

export default function HomeScreen() {
    const { width } = useWindowDimensions();
    const heroHeight = width <= 500 ? Math.max(width, 360) : 420;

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
            <View style={[styles.heroBanner, { width, height: heroHeight }]}>
                <Image
                    source={require("../../../assets/img/hero-banner.webp")}
                    style={[styles.heroImagen, { width, height: heroHeight }]}
                    resizeMode="cover"
                />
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
            </View>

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
                        <View style={styles.capturaMarco}>
                            <Image
                                source={item.imagen}
                                accessibilityLabel={item.descripcion}
                                style={styles.capturaImagen}
                                resizeMode="contain"
                            />
                        </View>
                        <Text style={styles.capturaTexto}>{item.texto}</Text>
                    </View>
                ))}
            </View>

            <View style={styles.footerApp}>
                <Footer />
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    contenido: {
        flexGrow: 1,
        paddingBottom: 0,
    },
    heroBanner: {
        position: "relative",
        backgroundColor: colors.background,
        overflow: "hidden",
    },
    heroImagen: {
        position: "absolute",
        top: 0,
        left: 0,
    },
    heroOverlay: {
        flex: 1,
        zIndex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.65)",
        paddingHorizontal: 20,
        paddingVertical: 24,
        justifyContent: "center",
    },
    heroContenido: {
        alignItems: "flex-start",
        gap: 14,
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
        alignItems: "center",
    },
    capturaMarco: {
        width: 200,
        height: 400,
        borderRadius: 12,
        overflow: "hidden",
        alignSelf: "center",
    },
    capturaImagen: {
        width: 200,
        height: 400,
    },
    capturaTexto: {
        fontFamily: fonts.body,
        fontSize: 14,
        lineHeight: 21,
        color: colors.textMuted,
        textAlign: "center",
    },
    footerApp: {
        marginTop: 28,
    },
});
