import { useClerk, useUser } from "@clerk/expo";
import { Button } from "@react-navigation/elements";
import { Stack } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

export default function Page() {
    const { user } = useUser();
    const { signOut } = useClerk();

    return (
        <View style={styles.container}>
            <Stack.Screen options={{ headerShown: false }} />
            <Text>Secure more files here</Text>
            <Button>Clickity</Button>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        paddingTop: 60,
        gap: 16,
    },
    title: {
        fontSize: 24,
        fontWeight: "bold",
    },
    button: {
        backgroundColor: "#0a7ea4",
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 8,
        alignItems: "center",
    },
    buttonText: {
        color: "#fff",
        fontWeight: "600",
    },
});
