import { StyleSheet } from "react-native";
import { colors } from "./colors";

export const uiStyles = StyleSheet.create({
    
    screen: {
        flex: 1,
        backgroundColor: colors.background,
    },
    section: {
        paddingHorizontal: 16,
        paddingVertical: 20,
        gap: 16,
    },
    centeredSection: {
        alignItems: "center",
        paddingHorizontal: 16,
        paddingVertical: 20,
        gap: 16,
    },
    body: {
        color: colors.textMain,
        fontSize: 15,
        lineHeight: 22,
    },
    title: {
        color: colors.textMain,
        fontSize: 26,
        fontWeight: "700",
        letterSpacing: -0.4,
    },
    subtitle: {
        color: colors.textMain,
        fontSize: 15,
        fontWeight: "700",
        letterSpacing: -0.4,
    },
    muted: {
        color: colors.textMuted,
        fontSize: 14,
        lineHeight: 20,
    },
    category: {
        color: colors.primary,
        fontSize: 12,
        fontWeight: "700",
        textTransform: "uppercase",
        letterSpacing: 0.8,
    },
    
    
    
    
});