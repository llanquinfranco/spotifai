import { KeyboardAvoidingView, ScrollView, StyleSheet, Text } from "react-native";
import CreatePlaylistForm from "../../components/CreatePlaylistForm";
import { uiStyles } from "../../theme/uiStyles";
import Footer from "../../components/Footer";

export default function CreatePlaylistScreen() {
    return (
        <KeyboardAvoidingView style={uiStyles.screen} behavior="height">
            <ScrollView
                style={uiStyles.screen}
                contentContainerStyle={[uiStyles.section, styles.contenedor]}
                keyboardShouldPersistTaps="handled"
            >
                <Text style={[uiStyles.title, styles.centrado]}>Alta de Nueva Playlist</Text>
                <Text style={[uiStyles.body, styles.centrado]}>
                    Completá los detalles de la nueva playlist para sumarla a la biblioteca
                </Text>
                <CreatePlaylistForm />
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
