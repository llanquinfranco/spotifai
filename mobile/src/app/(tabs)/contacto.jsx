import { KeyboardAvoidingView, ScrollView, StyleSheet, Text, View } from "react-native";
import ContactForm from "../../components/ContactForm";
import { uiStyles } from "../../theme/uiStyles";
import Footer from "../../components/Footer";

export default function ContactScreen() {
    return (
        <KeyboardAvoidingView style={uiStyles.screen} behavior="height">
            <ScrollView
                style={uiStyles.screen}
                contentContainerStyle={styles.scrollContenido}
                keyboardShouldPersistTaps="handled"
            >
                <View style={[uiStyles.section, styles.contenedorContacto]}>
                    <Text style={[uiStyles.title, styles.centrado]}>Centro de ayuda y contacto</Text>
                    <Text style={[uiStyles.body, styles.centrado]}>
                        Completá los datos y te responderemos a la brevedad
                    </Text>
                    <ContactForm />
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
    contenedorContacto: {
        flexGrow: 1,
        paddingTop: 20,
        paddingBottom: 28,
    },
    centrado: {
        textAlign: "center",
    },
});
