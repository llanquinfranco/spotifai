import { StyleSheet } from "react-native";
import { fonts } from "./fonts";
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
        fontFamily: fonts.body,
        fontSize: 15,
        lineHeight: 24,
        color: colors.textMain,
    },
    title: {
        fontFamily: fonts.titleBold,
        fontSize: 26,
        letterSpacing: -0.52,
        color: colors.textMain,
    },
    subtitle: {
        fontFamily: fonts.titleSemiBold,
        fontSize: 18,
        color: colors.textMain,
    },
    muted: {
        fontFamily: fonts.body,
        lineHeight: 21,
        color: colors.textMuted,
        fontSize: 14,
    },
    category: {
        fontFamily: fonts.bodyBold,
        fontSize: 13,
        color: colors.primary,
        fontWeight: "700",
        textTransform: "uppercase",
        letterSpacing: 0.8,
    },
    
    
    
    
});