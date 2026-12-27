import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../theme/colors";
import { fonts } from "../../theme/fonts";
import { uiStyles } from "../../theme/uiStyles";
import Footer from "../../components/Footer";

const faqs = [
    {
        pregunta: "¿Qué es SpotiFAI y cómo funciona?",
        respuesta:
            "SpotiFAI es una plataforma web pensada para descubrir playlists curadas por género, estado de ánimo o actividad. Podés explorar el catálogo completo, entrar al detalle de cada lista para revisar sus canciones, artistas y álbumes, y abrirlas directamente en Spotify.",
    },
    {
        pregunta: "¿La plataforma es gratuita o necesito crear una cuenta?",
        respuesta:
            "El acceso al catálogo es completamente gratuito y público: no necesitás iniciar sesión ni suscribirte a ningún plan para navegar por las playlists o ver sus canciones. El inicio de sesión está reservado únicamente para la administración y actualización del catálogo.",
    },
    {
        pregunta: "¿Puedo escuchar las canciones completas desde SpotiFAI?",
        respuesta:
            "Dentro de la vista de detalle podés reproducir fragmentos de vista previa (previews) en las canciones que los tengan disponibles. Si un tema no cuenta con preview en Spotify o querés escucharlo completo, tenés el enlace directo para abrir la canción o la playlist entera en Spotify.",
    },
    {
        pregunta: "¿Hay playlists para diferentes estados de ánimo y actividades?",
        respuesta:
            "Sí, contamos con una selección variada de playlists organizadas por estilos, momentos del día y actividades. Desde listas tranquilas para concentrarte o relajarte hasta selecciones con más energía para entrenar, vas a encontrar opciones para cada ocasión.",
    },
    {
        pregunta: "¿Quién carga y actualiza las playlists del catálogo?",
        respuesta:
            "El catálogo es gestionado por el equipo administrador de SpotiFAI, que se encarga de incorporar nuevas listas, actualizar su información y mantener el contenido organizado para que siempre encuentres recomendaciones listas para escuchar.",
    },
    {
        pregunta: "¿Cómo puedo reportar un problema o enviar una sugerencia?",
        respuesta:
            'Si encontraste algún inconveniente en la página, querés sugerir una playlist o dejarnos tu opinión, podés escribirnos directamente a través del formulario disponible en la sección "Contacto". Tu mensaje queda registrado para que podamos revisarlo a la brevedad.',
    },
];

export default function FaqScreen() {
    const [abiertaIndex, setAbiertaIndex] = useState(null);

    const handleToggle = (index) => {
        setAbiertaIndex((prev) => (prev === index ? null : index));
    };

    return (
        <ScrollView style={uiStyles.screen} contentContainerStyle={styles.scrollContenido}>
            <View style={styles.contenedorFaq}>
                <Text style={[uiStyles.title, styles.titulo]}>Preguntas Frecuentes</Text>

                {faqs.map((item, index) => {
                    const estaActiva = abiertaIndex === index;

                    return (
                        <View key={item.pregunta} style={[styles.faq, estaActiva && styles.faqActiva]}>
                            <Pressable
                                style={styles.pregunta}
                                onPress={() => handleToggle(index)}
                                accessibilityRole="button"
                                accessibilityState={{ expanded: estaActiva }}
                            >
                                <Text style={styles.preguntaTexto}>{item.pregunta}</Text>
                                <Ionicons
                                    name="chevron-down"
                                    size={18}
                                    color={colors.primary}
                                    style={estaActiva ? styles.chevronRotado : null}
                                />
                            </Pressable>

                            {estaActiva && (
                                <View style={styles.respuesta}>
                                    <Text style={styles.respuestaTexto}>{item.respuesta}</Text>
                                </View>
                            )}
                        </View>
                    );
                })}
            </View>
            <Footer />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    scrollContenido: {
        flexGrow: 1,
    },
    contenedorFaq: {
        flexGrow: 1,
        paddingHorizontal: 12,
        paddingTop: 20,
        paddingBottom: 28,
        gap: 14,
    },
    titulo: {
        textAlign: "center",
        marginBottom: 4,
    },
    faq: {
        width: "100%",
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 14,
        overflow: "hidden",
    },
    faqActiva: {
        borderColor: colors.primary,
    },
    pregunta: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 16,
        paddingVertical: 18,
        paddingHorizontal: 22,
    },
    preguntaTexto: {
        flex: 1,
        fontFamily: fonts.titleSemiBold,
        fontSize: 17,
        lineHeight: 24,
        color: colors.textMain,
        textAlign: "left",
    },
    chevronRotado: {
        transform: [{ rotate: "180deg" }],
    },
    respuesta: {
        paddingHorizontal: 22,
        paddingBottom: 18,
    },
    respuestaTexto: {
        fontFamily: fonts.body,
        fontSize: 15,
        lineHeight: 23,
        color: colors.textMuted,
    },
});
