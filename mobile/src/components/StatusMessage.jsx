import { Text, View, StyleSheet } from "react-native";
import { uiStyles } from "../theme/uiStyles";

export default function StatusMessage({ texto }) {
    return (
        <View style={uiStyles.centeredSection}>
            <Text style={[uiStyles.muted, styles.texto]}>{texto}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    texto: {
        textAlign: "center",
    },
});