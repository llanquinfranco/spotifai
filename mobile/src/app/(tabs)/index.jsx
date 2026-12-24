import { Text, View } from "react-native";
import { uiStyles } from "../../theme/uiStyles";

export default function IndexScreen() {
    return (
        <View style={uiStyles.screen}>
            <Text style={uiStyles.title}>Inicio</Text>
        </View>
    );
}