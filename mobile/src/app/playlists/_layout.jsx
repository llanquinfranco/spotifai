import { Stack } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../../theme/colors";

export default function PlaylistsLayout() {
    const insets = useSafeAreaInsets();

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
            <Stack.Screen name="[id]" />
        </Stack>
    );
}
