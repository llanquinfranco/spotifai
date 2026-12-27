import { KeyboardAvoidingView, ScrollView, StyleSheet, Text } from "react-native";
import EditPlaylistForm from "../../../components/EditPlaylistForm";
import { uiStyles } from "../../../theme/uiStyles";
import Footer from "../../../components/Footer";

export default function EditPlaylistScreen() {
    return (
        <KeyboardAvoidingView style={uiStyles.screen} behavior="height">
            <ScrollView
                style={uiStyles.screen}
                contentContainerStyle={[uiStyles.section, styles.contenedor]}
                keyboardShouldPersistTaps="handled"
            >
                <Text style={[uiStyles.title, styles.centrado]}>Edición de Playlist</Text>
                <Text style={[uiStyles.body, styles.centrado]}>
                    Modifique los campos que quiera para actualizar la biblioteca
                </Text>
                <EditPlaylistForm />
                <Footer />
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    contenedor: {
        paddingTop: 20,
        paddingBottom: 40,
    },
    centrado: {
        textAlign: "center",
    },
});
