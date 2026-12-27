import { KeyboardAvoidingView, ScrollView, StyleSheet, Text, View } from "react-native";
import CreatePlaylistForm from "../../components/CreatePlaylistForm";
import { uiStyles } from "../../theme/uiStyles";
import Footer from "../../components/Footer";

export default function CreatePlaylistScreen() {
    return (
        <KeyboardAvoidingView style={uiStyles.screen} behavior="height">
            <ScrollView
                style={uiStyles.screen}
                contentContainerStyle={styles.scrollContenido}
                keyboardShouldPersistTaps="handled"
            >
                <View style={[uiStyles.section, styles.contenedor]}>
                    <Text style={[uiStyles.title, styles.centrado]}>Alta de Nueva Playlist</Text>
                    <Text style={[uiStyles.body, styles.centrado]}>
                        Completá los detalles de la nueva playlist para sumarla a la biblioteca
                    </Text>
                    <CreatePlaylistForm />
                </View>
                <Footer />
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    scrollContenido: {
        flexGrow: 1,
    },
    contenedor: {
        flexGrow: 1,
        paddingTop: 20,
        paddingBottom: 28,
    },
    centrado: {
        textAlign: "center",
    },
});
