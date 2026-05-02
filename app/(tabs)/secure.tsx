import { ThemedText } from "@/components/themed-text";
import { Show } from "@clerk/expo";
import CryptoJS from "crypto-js";
import * as DocumentPicker from "expo-document-picker";
import { Directory, File, Paths } from "expo-file-system";
import { Link, Stack } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

export default function Page() {
    const [fileName, setFileName] = useState("");
    const [fileContent, setFileContent] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [valid, setValid] = useState(false);

    const handleSelection = async () => {
        // User select a file
        const result = await DocumentPicker.getDocumentAsync({ type: "*/*" });
        if (result.canceled) return;

        const fileUri = result.assets[0].uri;
        setFileName(result.assets[0].name);

        // Converts the file to base64
        const pickedFile = new File(fileUri);
        setFileContent(await pickedFile.base64());
    };

    const handleEncryption = async () => {
        console.log("encrypting");
        try {
            // Define the directory path
            const encryptedFolderUri = `${Paths.document.uri}/encrypted`;
            console.log(encryptedFolderUri);
            const folder = new Directory(encryptedFolderUri);

            // Ensure the directory exists
            if (!folder.exists) {
                folder.create();
            }

            // Encrypt the content using the state password
            const encrypted = CryptoJS.AES.encrypt(fileContent, password).toString();

            // Save to the /encrypted sub-folder
            const newPath = `${encryptedFolderUri}/${fileName}.crypt`;
            const securedFile = new File(newPath);

            securedFile.write(encrypted);

            // Success! Reset state or navigate away
            alert("File secured successfully!");
            setFileContent("");
            setFileName("");
            setPassword("");
            setConfirmPassword("");
        } catch (error) {
            console.error("Encryption failed:", error);
            alert("Failed to save encrypted file.");
        }
    };

    const onChangeText = (value: string = "", setInputValue: Function = () => {}, type: string = "") => {
        setInputValue(value);
        if (type === "password") {
            setValid(value === confirmPassword && value.length > 0);
        } else {
            setValid(value === password && value.length > 0);
        }
    };

    const handleCancel = () => {
        alert("Operation successfully cancelled");
        setFileContent("");
        setFileName("");
        setPassword("");
        setConfirmPassword("");
    };

    // Maybe select the files, display them on the screen
    // Then, once the user is ready, let them click "Encrypt"
    // A progress bar (or spinning circle) appears
    // after it's finished, we go back to the View tab and it shows the filenames listed

    return (
        <View style={styles.container}>
            <Stack.Screen options={{ headerShown: false }} />
            <Show when="signed-out">
                <Link href="/(auth)/sign-in">
                    <Text>Sign in</Text>
                </Link>
                <Link href="/(auth)/sign-up">
                    <Text>Sign up</Text>
                </Link>
            </Show>
            <Show when="signed-in">
                {/* Clicking button takes you through native file explorer */}
                {/* Progress bar for encryption? */}
                {fileContent ? (
                    <>
                        <ThemedText style={styles.label}>Enter a password to encrypt the file</ThemedText>
                        <TextInput
                            style={styles.input}
                            value={password}
                            placeholder="Enter password"
                            placeholderTextColor="#666666"
                            secureTextEntry={true}
                            onChangeText={(password) => onChangeText(password, setPassword, "password")}
                        />
                        <ThemedText style={styles.label}>Confirm password</ThemedText>
                        <TextInput
                            style={styles.input}
                            value={confirmPassword}
                            placeholder="Confirm password"
                            placeholderTextColor="#666666"
                            secureTextEntry={true}
                            onChangeText={(confirmPassword) => onChangeText(confirmPassword, setConfirmPassword, "confirm")}
                        />
                        <Pressable style={({ pressed }) => [styles.button, !valid && styles.buttonDisabled, pressed && styles.buttonPressed]} onPress={handleEncryption} disabled={!valid}>
                            <ThemedText style={styles.buttonText}>Continue</ThemedText>
                        </Pressable>
                        <Pressable style={({ pressed }) => [styles.button, styles.cancelButton, !valid && pressed && styles.buttonPressed]} onPress={handleCancel}>
                            <ThemedText style={styles.buttonText}>Cancel</ThemedText>
                        </Pressable>
                    </>
                ) : (
                    <>
                        <Text>Secure more files here</Text>
                        <Pressable style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]} onPress={handleSelection}>
                            <ThemedText style={styles.buttonText}>Secure a File</ThemedText>
                        </Pressable>
                    </>
                )}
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
    buttonDisabled: {
        opacity: 0.5,
    },
    buttonPressed: {
        opacity: 0.7,
    },
    button: {
        opacity: 1,
        backgroundColor: "#0a7ea4",
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 8,
        alignItems: "center",
        color: "#fff",
    },
    cancelButton: {
        backgroundColor: "darkred",
    },
    buttonText: {
        color: "#fff",
        fontWeight: "600",
    },
    label: {
        fontWeight: "600",
        fontSize: 14,
    },
    input: {
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
        backgroundColor: "#fff",
    },
});
