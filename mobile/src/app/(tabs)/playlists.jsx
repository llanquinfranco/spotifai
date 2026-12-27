import { useEffect, useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { API_URL, parseJsonSafe } from "../../services/api.js";
import PlaylistCard from "../../components/PlaylistCard";
import ActionButton from "../../components/ActionButton";
import StatusMessage from "../../components/StatusMessage";
import { uiStyles } from "../../theme/uiStyles";
import Footer from "../../components/Footer";

const PAGE_SIZE = 3;

export default function PlaylistsScreen() {
    const [playlists, setPlaylists] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);
    const [paginaSolicitada, setPaginaSolicitada] = useState(1);
    const [paginaCargada, setPaginaCargada] = useState(0);
    const [hayMas, setHayMas] = useState(false);

    useEffect(() => {
        const cargarPlaylists = async () => {
            setCargando(true);
            setError(null);
            try {
                const res = await fetch(
                    `${API_URL}/api/playlists?page=${paginaSolicitada}&limit=${PAGE_SIZE}`
                );
                const data = await parseJsonSafe(res);
                if (!res.ok) {
                    throw new Error(data.message || "No se pudieron cargar las playlists");
                }
                setPlaylists((actuales) =>
                    paginaSolicitada === 1 ? data.playlists : [...actuales, ...data.playlists]
                );
                setPaginaCargada(paginaSolicitada);
                setHayMas(Boolean(data.hasMore) && data.playlists.length > 0);
            } catch (err) {
                console.error("Error al cargar las playlists:", err);
                setError(err.message);
            } finally {
                setCargando(false);
            }
        };
        cargarPlaylists();
    }, [paginaSolicitada]);

    function cargarMas() {
        if (!cargando && hayMas && !error) {
            setPaginaSolicitada(paginaCargada + 1);
        }
    }

    return (
        <FlatList
            style={uiStyles.screen}
            data={playlists}
            keyExtractor={(playlist) => playlist._id}
            contentContainerStyle={styles.contenido}
            ItemSeparatorComponent={() => <View style={styles.separador} />}
            ListHeaderComponent={
                <View style={styles.cabecera}>
                    <Text style={[uiStyles.title, styles.tituloCatalogo]}>Nuestras Playlists</Text>
                    {error && (
                        <StatusMessage texto={`Error al cargar las playlists:\n${error}`} />
                    )}
                </View>
            }
            renderItem={({ item }) => <PlaylistCard playlist={item} />}
            ListEmptyComponent={
                cargando ? (
                    <StatusMessage texto="Cargando Biblioteca..." />
                ) : !error ? (
                    <StatusMessage texto="Todavía no hay playlists cargadas" />
                ) : null
            }
            ListFooterComponent={
                <>
                    <View style={styles.footer}>
                        {cargando && playlists.length > 0 && (
                            <StatusMessage texto="Cargando más playlists..." />
                        )}
                        {!error && hayMas && (
                            <ActionButton
                                title="Cargar más"
                                onPress={cargarMas}
                                disabled={cargando}
                                style={styles.botonCargarMas}
                            />
                        )}
                        {!error && !hayMas && playlists.length > 0 && (
                            <StatusMessage texto="Ya viste todas las playlists" />
                        )}
                    </View>
                    <Footer />
                </>
            }
        />
        
    );
}

const styles = StyleSheet.create({
    contenido: {
        paddingHorizontal: 16,
        paddingTop: 24,
        paddingBottom: 32,
    },
    cabecera: {
        marginBottom: 20,
    },
    tituloCatalogo: {
        textAlign: "center",
    },
    separador: {
        height: 20,
    },
    footer: {
        marginTop: 24,
        alignItems: "center",
    },
    botonCargarMas: {
        alignSelf: "center",
    },
});
