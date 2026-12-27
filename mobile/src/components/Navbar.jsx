import { useContext, useState } from "react";
import { Image, Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { AuthContext } from "../contexts/AuthContext";
import { colors } from "../theme/colors";
import { fonts } from "../theme/fonts";

const NAVBAR_HEIGHT = 60;

export default function Navbar() {
    const { currentUser, logout } = useContext(AuthContext);
    const insets = useSafeAreaInsets();
    const [menuAbierto, setMenuAbierto] = useState(false);

    const cerrarMenu = () => setMenuAbierto(false);

    const irInicio = () => {
        cerrarMenu();
        router.navigate("/(tabs)");
    };

    const irA = (ruta) => {
        cerrarMenu();
        router.push(ruta);
    };

    const handleLogout = async () => {
        cerrarMenu();
        await logout();
        router.replace("/(tabs)");
    };

    return (
        <View style={[styles.navbar, { paddingTop: insets.top }]}>
            <View style={styles.fila}>
                <Pressable
                    onPress={irInicio}
                    accessibilityRole="button"
                    accessibilityLabel="Ir al inicio"
                    style={styles.marca}
                >
                    <Image
                        source={require("../../assets/icons/iconofaigrande.png")}
                        style={styles.logo}
                        resizeMode="contain"
                    />
                    <Text style={styles.marcaTexto}>SpotiFAI</Text>
                </Pressable>

                <Pressable
                    onPress={() => setMenuAbierto((prev) => !prev)}
                    accessibilityRole="button"
                    accessibilityLabel={menuAbierto ? "Cerrar menú" : "Abrir menú"}
                    style={styles.botonMenu}
                >
                    <Ionicons
                        name={menuAbierto ? "close" : "menu"}
                        size={26}
                        color={colors.textMain}
                    />
                </Pressable>
            </View>

            <Modal
                visible={menuAbierto}
                transparent
                animationType="fade"
                statusBarTranslucent
                onRequestClose={cerrarMenu}
            >
                <View style={styles.modalOverlay}>
                    <Pressable style={StyleSheet.absoluteFill} onPress={cerrarMenu} />

                    <View
                        style={[
                            styles.menuDesplegable,
                            { top: insets.top + NAVBAR_HEIGHT + 4 },
                        ]}
                    >
                        {currentUser ? (
                            <>
                                {currentUser.rol === "admin" && (
                                    <>
                                        <Pressable
                                            onPress={() => irA("/admin/crear-playlist")}
                                            style={({ pressed }) => [
                                                styles.menuItem,
                                                pressed && styles.menuItemPressed,
                                            ]}
                                        >
                                            <Ionicons
                                                name="add-circle-outline"
                                                size={20}
                                                color={colors.primary}
                                            />
                                            <Text style={styles.menuItemTexto}>Crear playlist</Text>
                                        </Pressable>

                                        <Pressable
                                            onPress={() => irA("/admin/consultas")}
                                            style={({ pressed }) => [
                                                styles.menuItem,
                                                pressed && styles.menuItemPressed,
                                            ]}
                                        >
                                            <Ionicons
                                                name="mail-outline"
                                                size={20}
                                                color={colors.primary}
                                            />
                                            <Text style={styles.menuItemTexto}>Consultas</Text>
                                        </Pressable>

                                        <View style={styles.divisor} />
                                    </>
                                )}

                                <Pressable
                                    onPress={handleLogout}
                                    style={({ pressed }) => [
                                        styles.menuItem,
                                        pressed && styles.menuItemPressed,
                                    ]}
                                >
                                    <Ionicons
                                        name="log-out-outline"
                                        size={20}
                                        color={colors.textMuted}
                                    />
                                    <Text style={styles.menuItemTexto}>Cerrar sesión</Text>
                                </Pressable>
                            </>
                        ) : (
                            <Pressable
                                onPress={() => irA("/login")}
                                style={({ pressed }) => [
                                    styles.menuItem,
                                    pressed && styles.menuItemPressed,
                                ]}
                            >
                                <Ionicons
                                    name="person-outline"
                                    size={20}
                                    color={colors.primary}
                                />
                                <Text style={styles.menuItemTexto}>Iniciar sesión</Text>
                            </Pressable>
                        )}
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    navbar: {
        backgroundColor: colors.header,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    fila: {
        height: NAVBAR_HEIGHT,
        paddingHorizontal: 16,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    marca: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
    },
    logo: {
        width: 32,
        height: 32,
    },
    marcaTexto: {
        fontFamily: fonts.titleBold,
        fontSize: 20,
        color: colors.textMain,
        letterSpacing: -0.4,
    },
    botonMenu: {
        padding: 6,
        borderRadius: 10,
    },
    modalOverlay: {
        flex: 1,
    },
    menuDesplegable: {
        position: "absolute",
        right: 12,
        minWidth: 210,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 14,
        paddingVertical: 6,
        elevation: 8,
    },
    menuItem: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingVertical: 12,
        paddingHorizontal: 16,
    },
    menuItemPressed: {
        backgroundColor: colors.surfaceElevated,
    },
    menuItemTexto: {
        fontFamily: fonts.bodyMedium,
        fontSize: 15,
        color: colors.textMain,
    },
    divisor: {
        height: 1,
        backgroundColor: colors.border,
        marginVertical: 4,
    },
});
