import React from "react";
import { Tabs } from "expo-router";
import { colors } from "../../theme/colors";

export default function TabsLayout() {
    return (
        <Tabs
            screenOptions={{
                headerShown: true,
                sceneStyle: { backgroundColor: colors.background },
                tabBarStyle: {
                    backgroundColor: colors.header,
                    borderTopColor: colors.border,
                },
                tabBarActiveTintColor: colors.primary,
                tabBarInactiveTintColor: colors.textMuted,
            }}
        >
            <Tabs.Screen name="index" options={{ title: "Inicio" }} />
            <Tabs.Screen name="playlists" options={{ title: "Playlists" }} />
            <Tabs.Screen name="faq" options={{ title: "FAQ" }} />
            <Tabs.Screen name="contacto" options={{ title: "Contacto" }} />
        </Tabs>
    );
}
