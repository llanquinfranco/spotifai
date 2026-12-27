import { useEffect, useRef, useState } from "react";
import { Text, TextInput, View } from "react-native";
import { API_URL, parseJsonSafe } from "../services/api.js";
import ActionButton from "./ActionButton";
import BaseForm, { formStyles } from "./BaseForm";
import StatusMessage from "./StatusMessage";
import { colors } from "../theme/colors";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ContactForm() {
    const [error, setError] = useState(null);
    const [enviando, setEnviando] = useState(false);
    const [enviado, setEnviado] = useState(false);
    const [formData, setFormData] = useState({
        nombre: "",
        correo: "",
        mensaje: "",
    });
    const timerRef = useRef(null);

    useEffect(() => {
        return () => {
            if (timerRef.current) clearTimeout(timerRef.current);
        };
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prevState) => ({
            ...prevState,
            [name]: value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError(null);
        
        const nombre = formData.nombre.trim();
        const correo = formData.correo.trim();
        const mensaje = formData.mensaje.trim();

        if (nombre.length < 8) {
            setError("El nombre debe tener al menos 8 caracteres");
            return;
        }
        if (!EMAIL_REGEX.test(correo)) {
            setError("Ingresá un correo electrónico válido");
            return;
        }
        if (mensaje.length < 15) {
            setError("El mensaje debe tener al menos 15 caracteres");
            return;
        }
        
        setEnviando(true);
        try {
            const res = await fetch(`${API_URL}/api/messages`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });
            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.message || "No se pudo enviar el mensaje");
            }
            setEnviado(true);
            setFormData({ nombre: "", correo: "", mensaje: "" });
            timerRef.current = setTimeout(() => {
                setEnviado(false);
            }, 5000);
        } catch (err) {
            console.error("Error al enviar el mensaje:", err);
            setError(err.message);
        } finally {
            setEnviando(false);
        }
    };

    return (
        <>
            <BaseForm>
                <View style={formStyles.field}>
                    <Text style={formStyles.label}>Nombre y Apellido</Text>
                    <TextInput
                        style={[formStyles.input, campoActivo === "nombre" && formStyles.inputFocused]}
                        value={formData.nombre}
                        onChangeText={(value) => handleChange("nombre", value)}
                        onFocus={() => setCampoActivo("nombre")}
                        onBlur={() => setCampoActivo(null)}
                        placeholderTextColor={colors.textMuted}
                    />
                </View>

                <View style={formStyles.field}>
                    <Text style={formStyles.label}>Correo Electrónico</Text>
                    <TextInput
                        style={[formStyles.input, campoActivo === "correo" && formStyles.inputFocused]}
                        value={formData.correo}
                        onChangeText={(value) => handleChange("correo", value)}
                        onFocus={() => setCampoActivo("correo")}
                        onBlur={() => setCampoActivo(null)}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoCorrect={false}
                        placeholderTextColor={colors.textMuted}
                    />
                </View>

                <View style={formStyles.field}>
                    <Text style={formStyles.label}>Tu Consulta / Feedback</Text>
                    <TextInput
                        style={[
                            formStyles.input,
                            formStyles.multiline,
                            campoActivo === "mensaje" && formStyles.inputFocused,
                        ]}
                        value={formData.mensaje}
                        onChangeText={(value) => handleChange("mensaje", value)}
                        onFocus={() => setCampoActivo("mensaje")}
                        onBlur={() => setCampoActivo(null)}
                        multiline
                        placeholderTextColor={colors.textMuted}
                    />
                </View>

                <ActionButton
                    title={enviando ? "Enviando..." : "Enviar Mensaje"}
                    disabled={enviando}
                    onPress={handleSubmit}
                    style={formStyles.submitButton}
                />
            </BaseForm>

            {enviado && (
                <StatusMessage texto="¡Tu consulta fue enviada correctamente y ya la recibimos!" />
            )}
            {error && <StatusMessage texto={`Error al enviar tu consulta:\n${error}`} />}
        </>
    );
}