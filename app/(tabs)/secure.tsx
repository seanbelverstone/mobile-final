import { Show } from "@clerk/expo";
import { Button } from "@react-navigation/elements";
import CryptoJS from "crypto-js";
import * as DocumentPicker from "expo-document-picker";
import { File, Paths } from "expo-file-system";
import { Link, Stack } from "expo-router";
import * as Sharing from "expo-sharing";
import { StyleSheet, Text, View } from "react-native";

export default function Page() {
    const handleEncrypt = async () => {
        // User select a file
        const result = await DocumentPicker.getDocumentAsync({ type: "*/*" });
        if (result.canceled) return;

        const fileUri = result.assets[0].uri;
        const fileName = result.assets[0].name;

        // Converts the file to base64
        const pickedFile = new File(fileUri);
        const fileContent = await pickedFile.base64();

        // Encrypts the file using AES and a password (user will need to enter this)
        const password = "my-secure-lab-password";
        const encrypted = CryptoJS.AES.encrypt(fileContent, password).toString();

        // saving a "copy" of the file as the encrypted version
        const newPath = `${Paths.document.uri}/${fileName}.crypt`;
        const securedFile = new File(newPath);
        securedFile.write(encrypted);

        // File gets shared?
        await Sharing.shareAsync(newPath);
    };

    // Maybe select the files, display them on the screen
    // Then, once the user is ready, let them click "Encrypt"
    // A progress bar (or spinning circle) appears
    // after it's finished, we go back to the View tab and it shows the filenames listed

    return (
        <View style={styles.container}>
            <Stack.Screen options={{ headerShown: false }} />
            <Text>Secure more files here</Text>
            <Show when="signed-out">
                <Link href="/(auth)/sign-in">
                    <Text>Sign in</Text>
                </Link>
                <Link href="/(auth)/sign-up">
                    <Text>Sign up</Text>
                </Link>
            </Show>
            <Show when="signed-in">
                <Button onPress={handleEncrypt}>Secure a File</Button>
                {/* Clicking button takes you through native file explorer */}
                {/* Progress bar for encryption? */}
            </Show>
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
