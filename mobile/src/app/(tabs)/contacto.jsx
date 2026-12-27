import { KeyboardAvoidingView, ScrollView, StyleSheet, Text } from "react-native";
import ContactForm from "../../components/ContactForm";
import { uiStyles } from "../../theme/uiStyles";
import Footer from "../../components/Footer";

export default function ContactScreen() {
    return (
        <KeyboardAvoidingView style={uiStyles.screen} behavior="height">
            <ScrollView
                style={uiStyles.screen}
                contentContainerStyle={[uiStyles.section, styles.contenedorContacto]}
                keyboardShouldPersistTaps="handled"
            >
                <Text style={[uiStyles.title, styles.centrado]}>Centro de ayuda y contacto</Text>
                <Text style={[uiStyles.body, styles.centrado]}>
                    Completá los datos y te responderemos a la brevedad
                </Text>
                <ContactForm />
                <Footer />
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    contenedorContacto: {
        paddingTop: 20,
        paddingBottom: 40,
    },
    centrado: {
        textAlign: "center",
    },
});
