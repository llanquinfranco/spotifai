import { StyleSheet, View } from "react-native";
import { colors } from "../theme/colors";
import { fonts } from "../theme/fonts";

export default function BaseForm({ children, style }) {
    return (
        <View style={[formStyles.container, style]}>
            {children}
        </View>
    );
}

export const formStyles = StyleSheet.create({
    container: {
        width: "100%",
        maxWidth: 620,
        alignSelf: "center",
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderWidth: 1,
        borderRadius: 20,
        paddingVertical: 22,
        paddingHorizontal: 20,
        gap: 16,
    },
    field: {
        gap: 8,
    },
    label: {
        fontFamily: fonts.bodyBold,
        fontSize: 14,
        color: colors.textMain,
        textAlign: "left",
    },
    input: {
        width: "100%",
        paddingHorizontal: 14,
        paddingVertical: 12,
        backgroundColor: colors.button,
        color: colors.textMain,
        borderWidth: 1,
        borderColor: "transparent",
        borderRadius: 8,
        fontFamily: fonts.body,
        fontSize: 15,
    },
    inputFocused: {
        borderColor: colors.textMain,
        backgroundColor: colors.surfaceElevated,
    },
    multiline: {
        minHeight: 116,
        textAlignVertical: "top",
    },
    readonly: {
        backgroundColor: colors.background,
        color: colors.textMuted,
    },
    campoPassword: {
        position: "relative",
        justifyContent: "center",
    },
    inputPassword: {
        paddingRight: 46,
    },
    botonTogglePassword: {
        position: "absolute",
        right: 8,
        padding: 6,
        alignItems: "center",
        justifyContent: "center",
    },
    helperText: {
        fontFamily: fonts.body,
        fontSize: 12,
        lineHeight: 18,
        color: colors.textMuted,
        textAlign: "center",
    },
    accionesFormulario: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        gap: 12,
    },
    submitButton: {
        alignSelf: "center",
    },
});


