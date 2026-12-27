import { useEffect } from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import * as SplashScreen from "expo-splash-screen";
import { useFonts } from "expo-font";
import {
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_700Bold,
} from "@expo-google-fonts/plus-jakarta-sans";
import { DMSans_600SemiBold, DMSans_700Bold } from "@expo-google-fonts/dm-sans";
import { AuthProvider } from "../contexts/AuthProvider";
import Footer from "../components/Footer";
import { colors } from "../theme/colors";
import { fonts } from "../theme/fonts";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
    
    const [fontsLoaded, fontError] = useFonts({
        PlusJakartaSans_400Regular,
        PlusJakartaSans_500Medium,
        PlusJakartaSans_700Bold,
        DMSans_600SemiBold,
        DMSans_700Bold,
    });

    useEffect(() => {
        if (fontsLoaded || fontError) {
            SplashScreen.hideAsync();
        }
    }, [fontsLoaded, fontError]);

    if (!fontsLoaded && !fontError) {
        return null;
    }
    
    return (
        <SafeAreaProvider>
            <AuthProvider>
                <StatusBar style="light" />
                <Stack
                    screenOptions={{
                        headerStyle: { backgroundColor: colors.header },
                        headerTintColor: colors.textMain,
                        headerTitleStyle: { fontFamily: fonts.titleBold },
                        contentStyle: { backgroundColor: colors.background },
                    }}
                >
                    <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                    <Stack.Screen name="playlists" options={{ headerShown: false }} />
                    <Stack.Screen name="admin" options={{ headerShown: false }} />
                    <Stack.Screen name="login" options={{ title: "Ingresar" }} />
                    <Stack.Screen name="+not-found" options={{ title: "Página no encontrada" }} />
                </Stack>
                <Footer />
            </AuthProvider>
        </SafeAreaProvider>
    );
}
