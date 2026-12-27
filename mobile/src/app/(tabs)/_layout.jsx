import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../theme/colors";
import { fonts } from "../../theme/fonts";

export default function TabsLayout() {
    const insets = useSafeAreaInsets();
    const bottomPadding = Math.max(insets.bottom, 8);

    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                sceneStyle: { backgroundColor: colors.background },
                tabBarStyle: {
                    backgroundColor: colors.header,
                    borderTopColor: colors.border,
                    height: 56 + bottomPadding,
                    paddingBottom: bottomPadding,
                    paddingTop: 6,
                },
                tabBarLabelStyle: {
                    fontFamily: fonts.bodyMedium,
                    fontSize: 11,
                },
                tabBarActiveTintColor: colors.primary,
                tabBarInactiveTintColor: colors.textMuted,
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: "Inicio",
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="home-outline" size={size} color={color} />
                    ),
                }}
            />
            <Tabs.Screen
                name="playlists"
                options={{
                    title: "Playlists",
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="musical-notes-outline" size={size} color={color} />
                    ),
                }}
            />
            <Tabs.Screen
                name="faq"
                options={{
                    title: "FAQ",
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="help-circle-outline" size={size} color={color} />
                    ),
                }}
            />
            <Tabs.Screen
                name="contacto"
                options={{
                    title: "Contacto",
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="chatbubble-ellipses-outline" size={size} color={color} />
                    ),
                }}
            />
        </Tabs>
    );
}
