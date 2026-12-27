import { useContext, useEffect, useState } from "react";
import { View } from "react-native";
import { Redirect, Stack, usePathname } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AuthContext } from "../../contexts/AuthContext";
import StatusMessage from "../../components/StatusMessage";
import { colors } from "../../theme/colors";
import { uiStyles } from "../../theme/uiStyles";

export default function AdminLayout() {
    const { currentUser, cargando } = useContext(AuthContext);
    const pathname = usePathname();
    const insets = useSafeAreaInsets();
    const [redirigir, setRedirigir] = useState(false);

    const soloAdmin =
        pathname.startsWith("/admin/crear-playlist") ||
        pathname.startsWith("/admin/editar-playlist");

    const sinPermisoAdmin =
        !cargando && currentUser && soloAdmin && currentUser.rol !== "admin";

    useEffect(() => {
        if (!sinPermisoAdmin) return;
        const timer = setTimeout(() => setRedirigir(true), 5000);
        return () => clearTimeout(timer);
    }, [sinPermisoAdmin]);

    if (cargando) {
        return (
            <View style={uiStyles.screen}>
                <StatusMessage texto="Verificando sesión..." />
            </View>
        );
    }

    if (!currentUser) {
        return <Redirect href={{ pathname: "/login", params: { desde: pathname } }} />;
    }

    if (sinPermisoAdmin) {
        if (redirigir) {
            return <Redirect href="/(tabs)" />;
        }
        return (
            <View style={uiStyles.screen}>
                <StatusMessage texto="Necesitás ser administrador para ver esta página. Volviendo al inicio..." />
            </View>
        );
    }

    return (
        <Stack
            screenOptions={{
                headerShown: false,
                contentStyle: {
                    backgroundColor: colors.background,
                    paddingBottom: insets.bottom,
                },
            }}
        >
            <Stack.Screen name="crear-playlist" />
            <Stack.Screen name="editar-playlist/[id]" />
            <Stack.Screen name="consultas" />
        </Stack>
    );
}
