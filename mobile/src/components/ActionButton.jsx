import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";
import { colors } from "../theme/colors";
import { fonts } from "../theme/fonts";

export default function ActionButton({
    title,
    onPress,
    variant = "primary",
    disabled = false,
    loading = false,
    style,
    textStyle,
}) {
    const isSecondary = variant === "secondary";
    const isBlocked = disabled || loading;

    return (
        <Pressable
            onPress={onPress}
            disabled={isBlocked}
            style={({ pressed }) => [
                styles.base,
                isSecondary ? styles.secondary : styles.primary,
                pressed && !isBlocked && (isSecondary ? styles.secondaryPressed : styles.primaryPressed),
                isBlocked && (isSecondary ? styles.secondaryDisabled : styles.primaryDisabled),
                style,
            ]}
        >
            {({ pressed }) =>
                loading ? (
                    <ActivityIndicator
                        size="small"
                        color={isSecondary ? colors.textMain : colors.background}
                    />
                ) : (
                    <Text
                        numberOfLines={1}
                        style={[
                            styles.text,
                            isSecondary ? styles.secondaryText : styles.primaryText,
                            pressed && !isBlocked && !isSecondary && styles.primaryPressedText,
                            isBlocked && styles.disabledText,
                            textStyle,
                        ]}
                    >
                        {title}
                    </Text>
                )
            }
        </Pressable>
    );
}

const styles = StyleSheet.create({
    base: {
        minHeight: 45,
        paddingHorizontal: 20,
        borderRadius: 35,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 2,
    },
    text: {
        fontFamily: fonts.bodyBold,
        fontSize: 14,
        textTransform: "uppercase",
        letterSpacing: 0.6,
        textAlign: "center",
    },
    primary: {
        backgroundColor: colors.primary,
        borderColor: colors.primaryHover,
    },
    primaryPressed: {
        backgroundColor: colors.background,
        borderColor: colors.primaryHover,
    },
    primaryPressedText: {
        color: colors.primary,
    },
    primaryDisabled: {
        backgroundColor: colors.disabledBg,
        borderColor: colors.disabledBg,
    },
    primaryText: {
        color: colors.textMain,
    },
    secondary: {
        backgroundColor: colors.button,
        borderColor: colors.buttonHover,
    },
    secondaryPressed: {
        backgroundColor: colors.buttonHover,
        borderColor: colors.textMuted,
    },
    secondaryDisabled: {
        opacity: 0.55,
    },
    secondaryText: {
        color: colors.textMain,
    },
    disabledText: {
        color: colors.disabledText,
    },
});

