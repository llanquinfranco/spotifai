import { useContext, useEffect, useState } from "react";
import { FlatList, Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { API_URL, parseJsonSafe } from "../../services/api.js";
import { AuthContext } from "../../contexts/AuthContext";
import ActionButton from "../../components/ActionButton";
import StatusMessage from "../../components/StatusMessage";
import { colors } from "../../theme/colors";
import { fonts } from "../../theme/fonts";
import { uiStyles } from "../../theme/uiStyles";
import Footer from "../../components/Footer";

const OPCIONES_ESTADO = [
    { value: "todos", label: "Todas" },
    { value: "pendiente", label: "Pendientes" },
    { value: "resuelta", label: "Resueltas" },
];

export default function MessagesScreen() {
    const { token, logout } = useContext(AuthContext);
    const [mensajes, setMensajes] = useState([]);
    const [estado, setEstado] = useState("todos");
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");
    const [actualizandoId, setActualizandoId] = useState(null);

    useEffect(() => {
        const fetchMensajes = async () => {
            setCargando(true);
            setError(null);
            try {
                const res = await fetch(`${API_URL}/api/messages`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                if (res.status === 401) {
                    await logout();
                    return;
                }
                const data = await parseJsonSafe(res);
                if (!res.ok) {
                    throw new Error(data.message || "No se pudieron cargar las consultas");
                }
                setMensajes(data);
            } catch (err) {
                console.error("Error al cargar las consultas:", err);
                setError(err.message);
            } finally {
                setCargando(false);
            }
        };

        fetchMensajes();
    }, [token, logout]);

    const handleToggleEstado = async (consulta) => {
        if (!consulta) return;

        const nuevoEstado = consulta.estado === "pendiente" ? "resuelta" : "pendiente";
        setActualizandoId(consulta._id);
        setError(null);

        try {
            const res = await fetch(`${API_URL}/api/messages/${consulta._id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ estado: nuevoEstado }),
            });
            if (res.status === 401) {
                await logout();
                return;
            }
            const data = await parseJsonSafe(res);
            if (!res.ok) {
                throw new Error(data.message || "No se pudo actualizar la consulta.");
            }
            setMensajes((prev) =>
                prev.map((item) =>
                    item._id === consulta._id ? { ...item, estado: data.estado ?? nuevoEstado } : item
                )
            );
        } catch (err) {
            setError(err.message);
        } finally {
            setActualizandoId(null);
        }
    };

    const mensajesVisibles = mensajes.filter(
        (mensaje) => estado === "todos" || mensaje.estado === estado
    );

    const abrirCorreo = (correo) => {
        Linking.openURL(`mailto:${correo}`).catch((err) => {
            console.error("No se pudo abrir el correo:", err);
        });
    };

    return (
        <FlatList
            style={uiStyles.screen}
            data={cargando ? [] : mensajesVisibles}
            keyExtractor={(mensaje) => mensaje._id}
            contentContainerStyle={styles.contenedorMensajes}
            ListFooterComponentStyle={styles.footerContainer}
            ItemSeparatorComponent={() => <View style={styles.separador} />}
            ListHeaderComponent={
                <View style={styles.cabeceraMensajes}>
                    <Text style={uiStyles.title}>Consultas recibidas</Text>

                    <View style={styles.filtroEstado}>
                        {OPCIONES_ESTADO.map((opcion) => {
                            const activa = estado === opcion.value;
                            return (
                                <Pressable
                                    key={opcion.value}
                                    onPress={() => setEstado(opcion.value)}
                                    style={[
                                        styles.selectFiltroEstado,
                                        activa && styles.selectFiltroEstadoActivo,
                                    ]}
                                >
                                    <Text style={styles.selectFiltroTexto}>{opcion.label}</Text>
                                </Pressable>
                            );
                        })}
                    </View>

                    {!!error && (
                        <StatusMessage texto={`Error al cargar las consultas:\n${error}`} />
                    )}
                </View>
            }
            renderItem={({ item: mensaje }) => (
                <View style={styles.tarjetaConsulta}>
                    <Text style={styles.nombre}>{mensaje.nombre}</Text>
                    <Text style={styles.detallesMensaje}>
                        <Text
                            style={styles.correoLink}
                            onPress={() => abrirCorreo(mensaje.correo)}
                        >
                            {mensaje.correo}
                        </Text>
                        {" - "}
                        {new Date(mensaje.createdAt).toLocaleString("es-AR", {
                            timeZone: "America/Argentina/Buenos_Aires",
                            year: "numeric",
                            month: "2-digit",
                            day: "2-digit",
                            hour: "2-digit",
                            minute: "2-digit",
                            second: "2-digit",
                            hour12: false,
                        })}
                    </Text>
                    <Text style={styles.textoConsulta}>{mensaje.mensaje}</Text>

                    <View style={styles.pieConsulta}>
                        <View
                            style={[
                                styles.estadoConsulta,
                                mensaje.estado === "pendiente"
                                    ? styles.estadoConsultaPendiente
                                    : styles.estadoConsultaResuelta,
                            ]}
                        >
                            <Text
                                style={[
                                    styles.estadoConsultaTexto,
                                    mensaje.estado === "pendiente"
                                        ? styles.estadoConsultaTextoPendiente
                                        : styles.estadoConsultaTextoResuelta,
                                ]}
                            >
                                {mensaje.estado}
                            </Text>
                        </View>

                        <ActionButton
                            title={
                                actualizandoId === mensaje._id
                                    ? "Guardando..."
                                    : `Marcar como ${mensaje.estado === "pendiente" ? "resuelta" : "pendiente"}`
                            }
                            variant="secondary"
                            disabled={actualizandoId === mensaje._id}
                            onPress={() => handleToggleEstado(mensaje)}
                        />
                    </View>
                </View>
            )}
            ListEmptyComponent={
                cargando ? (
                    <StatusMessage texto="Cargando consultas..." />
                ) : !error ? (
                    <StatusMessage texto="No hay consultas para mostrar" />
                ) : null
            }
            ListFooterComponent={
                <View style={styles.footerApp}>
                    <Footer />
                </View>
            }
        />
    );
}

const styles = StyleSheet.create({
    contenedorMensajes: {
        flexGrow: 1,
        paddingHorizontal: 16,
        paddingTop: 24,
        paddingBottom: 0,
    },
    cabeceraMensajes: {
        gap: 16,
        marginBottom: 20,
    },
    filtroEstado: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
    },
    selectFiltroEstado: {
        backgroundColor: colors.button,
        borderColor: colors.buttonHover,
        borderWidth: 2,
        borderRadius: 35,
        minHeight: 42,
        paddingHorizontal: 18,
        alignItems: "center",
        justifyContent: "center",
    },
    selectFiltroEstadoActivo: {
        backgroundColor: colors.buttonHover,
        borderColor: colors.primary,
    },
    selectFiltroTexto: {
        fontFamily: fonts.bodyBold,
        fontSize: 13,
        color: colors.textMain,
    },
    tarjetaConsulta: {
        gap: 12,
        paddingVertical: 18,
        paddingHorizontal: 20,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 14,
    },
    nombre: {
        fontFamily: fonts.titleBold,
        fontSize: 18,
        color: colors.textMain,
    },
    detallesMensaje: {
        fontFamily: fonts.body,
        fontSize: 13,
        lineHeight: 19,
        color: colors.textMuted,
    },
    correoLink: {
        color: colors.textMuted,
        textDecorationLine: "underline",
    },
    textoConsulta: {
        fontFamily: fonts.body,
        fontSize: 15,
        lineHeight: 24,
        color: colors.textMain,
    },
    pieConsulta: {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        paddingTop: 14,
        borderTopWidth: 1,
        borderTopColor: colors.border,
    },
    estadoConsulta: {
        minHeight: 45,
        paddingHorizontal: 20,
        borderRadius: 35,
        borderWidth: 2,
        alignItems: "center",
        justifyContent: "center",
    },
    estadoConsultaPendiente: {
        backgroundColor: colors.surfaceElevated,
        borderColor: colors.primary,
    },
    estadoConsultaResuelta: {
        backgroundColor: colors.button,
        borderColor: colors.buttonHover,
    },
    estadoConsultaTexto: {
        fontFamily: fonts.bodyBold,
        fontSize: 13,
        letterSpacing: 0.6,
        textTransform: "uppercase",
    },
    estadoConsultaTextoPendiente: {
        color: colors.primary,
    },
    estadoConsultaTextoResuelta: {
        color: colors.textMuted,
    },
    separador: {
        height: 14,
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
