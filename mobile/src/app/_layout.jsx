import React from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AuthProvider } from "../contexts/AuthProvider";
import { colors } from "../theme/colors";
import Footer from "../components/Footer";

export default function RootLayout() {
    return (
        <SafeAreaProvider>
            <AuthProvider>
                <StatusBar style="light" />
                <Stack
                    screenOptions={{
                        headerStyle: { backgroundColor: colors.header },
                        headerTintColor: colors.textMain,
                        contentStyle: { backgroundColor: colors.background },
                    }}
                >
                    <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                </Stack>
                <Footer />
            </AuthProvider>
        </SafeAreaProvider>
    );
}
