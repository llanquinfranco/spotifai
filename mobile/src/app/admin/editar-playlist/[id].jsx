import { KeyboardAvoidingView, ScrollView, StyleSheet, Text, View } from "react-native";
import EditPlaylistForm from "../../../components/EditPlaylistForm";
import { uiStyles } from "../../../theme/uiStyles";
import Footer from "../../../components/Footer";

export default function EditPlaylistScreen() {
    return (
        <KeyboardAvoidingView style={uiStyles.screen} behavior="height">
            <ScrollView
                style={uiStyles.screen}
                contentContainerStyle={styles.scrollContenido}
                keyboardShouldPersistTaps="handled"
            >
                <View style={[uiStyles.section, styles.contenedor]}>
                    <Text style={[uiStyles.title, styles.centrado]}>Edición de Playlist</Text>
                    <Text style={[uiStyles.body, styles.centrado]}>
                        Modifique los campos que quiera para actualizar la biblioteca
                    </Text>
                    <EditPlaylistForm />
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
