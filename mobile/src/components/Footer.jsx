import { StyleSheet, Text, View } from "react-native";
import { colors } from "../theme/colors";
import { fonts } from "../theme/fonts";

export default function Footer() {
    return (
        <View style={styles.footer}>
            <Text style={styles.title}>SpotiFAI · Música para descubrir</Text>
            <Text style={styles.copy}>
                © {new Date().getFullYear()} - Trabajo Práctico Final - Facultad de Informática - UNCo
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    footer: {
        backgroundColor: colors.header,
        borderTopColor: colors.border,
        borderTopWidth: 1,
        paddingHorizontal: 16,
        paddingVertical: 14,
        alignItems: "center",
        gap: 4,
    },
    title: {
        fontFamily: fonts.bodyBold,
        color: colors.textMain,
        fontSize: 13,
        textAlign: "center",
    },
    copy: {
        fontFamily: fonts.body,
        color: colors.textMuted,
        fontSize: 11,
        textAlign: "center",
    },
});
