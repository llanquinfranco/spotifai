import { useContext, useEffect, useState } from "react";
import { FlatList, Image, Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { Stack, router, useLocalSearchParams } from "expo-router";
import { useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import { AuthContext } from "../../contexts/AuthContext";
import { API_URL, parseJsonSafe } from "../../services/api.js";
import TrackCard from "../../components/TrackCard";
import ActionButton from "../../components/ActionButton";
import StatusMessage from "../../components/StatusMessage";
import { colors } from "../../theme/colors";
import { fonts } from "../../theme/fonts";
import { uiStyles } from "../../theme/uiStyles";
import Footer from "../../components/Footer.jsx";

export default function PlaylistDetailScreen() {
    const { id } = useLocalSearchParams();
    const playlistId = Array.isArray(id) ? id[0] : id;

    const { token, currentUser } = useContext(AuthContext);
    const esAdmin = currentUser?.rol === "admin";
    const [playlist, setPlaylist] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);
    const [eliminando, setEliminando] = useState(false);
    const [confirmando, setConfirmando] = useState(false);
    const [imagenFallidaUrl, setImagenFallidaUrl] = useState(null);

    const player = useAudioPlayer(null);
    const status = useAudioPlayerStatus(player);
    const [urlActiva, setUrlActiva] = useState(null);
    const reproduciendo = Boolean(status?.playing);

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
                setPlaylist(data);
            } catch (err) {
                console.error("Error al cargar el detalle de la playlist:", err);
                setError(err.message);
            } finally {
                setCargando(false);
            }
        };

        fetchPlaylist();
    }, [playlistId]);

    const canciones = Array.isArray(playlist?.canciones) ? playlist.canciones : [];
    const trackActual = canciones.find((track) => track.previewUrl && track.previewUrl === urlActiva);
    const artistasActual = Array.isArray(trackActual?.artistas)
        ? trackActual.artistas.join(", ")
        : trackActual?.artistas;
    const tituloBase = playlist?.nombre ? playlist.nombre : "Detalle de playlist";
    const tituloHeader =
        reproduciendo && trackActual
            ? artistasActual
                ? `${trackActual.titulo} - ${artistasActual}`
                : trackActual.titulo
            : tituloBase;

    function handleTogglePlay(previewUrl) {
        if (!previewUrl) {
            return;
        }

        try {
            if (urlActiva !== previewUrl) {
                player.pause();
                player.replace({ uri: previewUrl });
                player.volume = 0.5;
                player.muted = false;
                setUrlActiva(previewUrl);
                player.play();
                return;
            }

            if (status?.playing) {
                player.pause();
            } else {
                if (status?.didJustFinish) {
                    player.seekTo(0);
                }
                player.play();
            }
        } catch {
            setUrlActiva(null);
        }
    }

    const handleDelete = async () => {
        setError(null);
        setEliminando(true);
        try {
            const res = await fetch(`${API_URL}/api/playlists/${playlistId}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            const data = await parseJsonSafe(res);
            if (!res.ok) {
                throw new Error(data.message || "No se pudo eliminar la playlist");
            }
            router.replace("/(tabs)/playlists");
        } catch (err) {
            console.error("Error al eliminar la playlist:", err);
            setError(err.message);
        } finally {
            setEliminando(false);
        }
    };

    if (cargando) {
        return (
            <View style={uiStyles.screen}>
                <StatusMessage texto="Cargando detalle de la playlist..." />
            </View>
        );
    }

    if (error) {
        return (
            <View style={uiStyles.screen}>
                <StatusMessage texto={`Error al cargar el detalle de la playlist:\n${error}`} />
            </View>
        );
    }

    const mostrarFallback =
        !playlist.imagenPlaylistUrl || imagenFallidaUrl === playlist.imagenPlaylistUrl;

    const abrirEnSpotify = () => {
        Linking.openURL(playlist.playlistSpotifyUrl).catch((err) => {
            console.error("No se pudo abrir Spotify:", err);
        });
    };

    return (
        <View style={uiStyles.screen}>
            <Stack.Screen options={{ title: tituloHeader }} />
            <FlatList
                data={canciones}
                keyExtractor={(track, index) => String(track.idCancionSpotify || index)}
                contentContainerStyle={styles.lista}
                ListFooterComponentStyle={styles.footerContainer}
                ItemSeparatorComponent={() => <View style={styles.separador} />}
                ListHeaderComponent={
                    <View style={styles.cabecera}>
                        <View style={styles.cabeceraDetalle}>
                            <Pressable onPress={() => router.push("/(tabs)/playlists")}>
                                <Text style={styles.volverCatalogo}>← Volver a la biblioteca</Text>
                            </Pressable>

                            {esAdmin && (
                                <View style={styles.controlesAdmin}>
                                    {confirmando ? (
                                        <View style={styles.alertaEliminar}>
                                            <Text style={styles.textoAlerta}>¿Eliminar definitivamente?</Text>
                                            <ActionButton
                                                title={eliminando ? "Eliminando..." : "Sí"}
                                                variant="secondary"
                                                disabled={eliminando}
                                                onPress={handleDelete}
                                            />
                                            <ActionButton
                                                title="No"
                                                variant="secondary"
                                                onPress={() => setConfirmando(false)}
                                            />
                                        </View>
                                    ) : (
                                        <>
                                            <ActionButton
                                                title="Editar Playlist"
                                                variant="secondary"
                                                onPress={() =>
                                                    router.push(`/admin/editar-playlist/${playlist._id}`)
                                                }
                                            />
                                            <ActionButton
                                                title="Eliminar Playlist"
                                                variant="secondary"
                                                onPress={() => setConfirmando(true)}
                                            />
                                        </>
                                    )}
                                </View>
                            )}
                        </View>

                        <View style={styles.detalleInfo}>
                            <Image
                                source={
                                    mostrarFallback
                                        ? require("../../../assets/img/not-found.jpg")
                                        : { uri: playlist.imagenPlaylistUrl }
                                }
                                accessibilityLabel={playlist.nombre}
                                style={styles.portada}
                                onError={() => setImagenFallidaUrl(playlist.imagenPlaylistUrl)}
                            />

                            <View style={styles.detalleInfoTexto}>
                                <Text style={uiStyles.category}>{playlist.categoria}</Text>
                                <Text style={styles.tituloPlaylist}>{playlist.nombre}</Text>
                                {!!playlist.descripcion && (
                                    <Text style={uiStyles.muted}>{playlist.descripcion}</Text>
                                )}
                                <Text style={styles.cantidadCanciones}>
                                    {canciones.length} canciones
                                </Text>

                                {!!playlist.playlistSpotifyUrl && (
                                    <ActionButton
                                        title="Abrir playlist en Spotify"
                                        onPress={abrirEnSpotify}
                                        style={styles.botonSpotify}
                                    />
                                )}
                            </View>
                        </View>

                        <Text style={styles.subtituloCanciones}>Canciones</Text>
                    </View>
                }
                renderItem={({ item }) => (
                    <TrackCard
                        track={item}
                        esEstaCancion={Boolean(item.previewUrl) && urlActiva === item.previewUrl}
                        reproduciendo={reproduciendo}
                        onTogglePlay={handleTogglePlay}
                    />
                )}
                ListEmptyComponent={
                    <StatusMessage texto="Esta playlist todavía no tiene canciones" />
                }
                ListFooterComponent={
                    <View style={styles.footerApp}>
                        <Footer />
                    </View>
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    lista: {
        flexGrow: 1,
        paddingHorizontal: 16,
        paddingTop: 20,
        paddingBottom: 0,
    },
    cabecera: {
        gap: 16,
        marginBottom: 14,
    },
    cabeceraDetalle: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 12,
    },
    volverCatalogo: {
        fontFamily: fonts.bodyBold,
        fontSize: 14,
        color: colors.primary,
    },
    controlesAdmin: {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        gap: 10,
    },
    alertaEliminar: {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        gap: 10,
    },
    textoAlerta: {
        fontFamily: fonts.bodyMedium,
        fontSize: 14,
        color: colors.textMain,
    },
    detalleInfo: {
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderWidth: 1,
        borderRadius: 16,
        padding: 20,
        gap: 18,
    },
    portada: {
        width: 220,
        height: 220,
        alignSelf: "center",
        borderRadius: 12,
        resizeMode: "cover",
        backgroundColor: colors.surfaceElevated,
    },
    detalleInfoTexto: {
        alignItems: "flex-start",
        gap: 8,
    },
    tituloPlaylist: {
        fontFamily: fonts.titleBold,
        fontSize: 28,
        lineHeight: 33,
        letterSpacing: -0.56,
        color: colors.textMain,
    },
    cantidadCanciones: {
        fontFamily: fonts.bodyBold,
        fontSize: 14,
        color: colors.textMain,
        marginTop: 2,
    },
    botonSpotify: {
        marginTop: 6,
    },
    subtituloCanciones: {
        fontFamily: fonts.titleBold,
        fontSize: 22,
        letterSpacing: -0.44,
        color: colors.textMain,
        marginTop: 8,
    },
    separador: {
        height: 8,
    },
    footerContainer: {
        flexGrow: 1,
        justifyContent: "flex-end",
    },
    footerApp: {
        marginHorizontal: -16,
        marginTop: 28,
    },
});
