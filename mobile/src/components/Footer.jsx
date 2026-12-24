import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors } from "../theme/colors";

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
        color: colors.textMain,
        fontSize: 13,
        fontWeight: "600",
        textAlign: "center",
    },
    copy: {
        color: colors.textMuted,
        fontSize: 11,
        textAlign: "center",
    },
});
