import { useContext, useState } from "react";
import {
    KeyboardAvoidingView,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { AuthContext } from "../contexts/AuthContext";
import BaseForm, { formStyles } from "../components/BaseForm";
import ActionButton from "../components/ActionButton";
import StatusMessage from "../components/StatusMessage";
import { colors } from "../theme/colors";
import { uiStyles } from "../theme/uiStyles";
import Footer from "../components/Footer";

export default function LoginScreen() {
    const insets = useSafeAreaInsets();
    const { login } = useContext(AuthContext);
    const { desde } = useLocalSearchParams();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [mostrarPassword, setMostrarPassword] = useState(false);
    const [campoActivo, setCampoActivo] = useState(null);
    const [error, setError] = useState(null);
    const [enviando, setEnviando] = useState(false);

    const handleSubmit = async () => {
        setError(null);
        if (!email.trim() || !password) {
            setError("Completá email y contraseña");
            return;
        }
        setEnviando(true);
        try {
            await login({ email: email.trim(), password });
            const destino = typeof desde === "string" && desde.startsWith("/") ? desde : "/(tabs)";
            router.replace(destino);
        } catch (err) {
            setError(err.message);
        } finally {
            setEnviando(false);
        }
    };

    return (
        <View style={[uiStyles.screen, { paddingBottom: insets.bottom }]}>
            <KeyboardAvoidingView style={uiStyles.screen} behavior="height">
                <ScrollView
                    style={uiStyles.screen}
                    contentContainerStyle={styles.scrollContenido}
                    keyboardShouldPersistTaps="handled"
                >
                    <View style={[uiStyles.section, styles.contenedorLogin]}>
                        <Text style={[uiStyles.title, styles.centrado]}>Iniciar sesión</Text>
                        <Text style={[uiStyles.body, styles.centrado]}>
                            Ingresá como administrador a SpotiFAI
                        </Text>

                        <BaseForm style={styles.formularioLogin}>
                            <View style={formStyles.field}>
                                <Text style={formStyles.label}>Email</Text>
                                <TextInput
                                    style={[formStyles.input, campoActivo === "email" && formStyles.inputFocused]}
                                    value={email}
                                    onChangeText={setEmail}
                                    onFocus={() => setCampoActivo("email")}
                                    onBlur={() => setCampoActivo(null)}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                    placeholderTextColor={colors.textMuted}
                                />
                            </View>

                            <View style={formStyles.field}>
                                <Text style={formStyles.label}>Contraseña</Text>
                                <View style={formStyles.campoPassword}>
                                    <TextInput
                                        style={[
                                            formStyles.input,
                                            formStyles.inputPassword,
                                            campoActivo === "password" && formStyles.inputFocused,
                                        ]}
                                        value={password}
                                        onChangeText={setPassword}
                                        onFocus={() => setCampoActivo("password")}
                                        onBlur={() => setCampoActivo(null)}
                                        secureTextEntry={!mostrarPassword}
                                        autoCapitalize="none"
                                        autoCorrect={false}
                                        placeholderTextColor={colors.textMuted}
                                    />
                                    <Pressable
                                        style={formStyles.botonTogglePassword}
                                        onPress={() => setMostrarPassword((prev) => !prev)}
                                        accessibilityRole="button"
                                        accessibilityState={{ selected: mostrarPassword }}
                                        accessibilityLabel={
                                            mostrarPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                                        }
                                    >
                                        <Ionicons
                                            name={mostrarPassword ? "eye-off-outline" : "eye-outline"}
                                            size={20}
                                            color={colors.textMuted}
                                        />
                                    </Pressable>
                                </View>
                            </View>

                            <ActionButton
                                title={enviando ? "Ingresando..." : "Ingresar"}
                                disabled={enviando}
                                onPress={handleSubmit}
                                style={formStyles.submitButton}
                            />
                        </BaseForm>

                        {error && <StatusMessage texto={`Error al iniciar sesión:\n${error}`} />}
                    </View>
                    <Footer />
                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    );
}

const styles = StyleSheet.create({
    scrollContenido: {
        flexGrow: 1,
    },
    contenedorLogin: {
        flexGrow: 1,
        paddingTop: 20,
        paddingBottom: 28,
    },
    centrado: {
        textAlign: "center",
    },
    formularioLogin: {
        maxWidth: 460,
    },
});
