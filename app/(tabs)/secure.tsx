import { ThemedText } from "@/components/themed-text";
import { Show } from "@clerk/expo";
import CryptoJS from "crypto-js";
import * as DocumentPicker from "expo-document-picker";
import { Directory, File, Paths } from "expo-file-system";
import * as FileSystemLegacy from "expo-file-system/legacy"; // SDK 54 stable file operations
import { Link, Stack } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

export default function Page() {
    const [fileName, setFileName] = useState("");
    const [fileContent, setFileContent] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [valid, setValid] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);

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
        console.log("encrypting...");
        setIsProcessing(true);

        try {
            // Define the directory path
            const encryptedFolderUri = `${Paths.document.uri}/encrypted`;
            const folder = new Directory(encryptedFolderUri);

            if (!folder.exists) {
                folder.create();
            }

            // Encrypt the content using the state password
            const encrypted = CryptoJS.AES.encrypt(fileContent, password).toString();

            // Save to the /encrypted sub-folder
            const newPath = `${encryptedFolderUri}/${fileName}.crypt`;

            // FIX: Use the SDK 54 Legacy API to ensure a stable write operation
            await FileSystemLegacy.writeAsStringAsync(newPath, encrypted);

            // Success! Reset state
            Alert.alert("Success", "File secured successfully!");
            setFileContent("");
            setFileName("");
            setPassword("");
            setConfirmPassword("");
            setValid(false);
        } catch (error) {
            console.error("Encryption failed:", error);
            Alert.alert("Error", "Failed to save encrypted file.");
        } finally {
            setIsProcessing(false);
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
        Alert.alert("Cancelled", "Operation successfully cancelled");
        setFileContent("");
        setFileName("");
        setPassword("");
        setConfirmPassword("");
        setValid(false);
    };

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
                {fileContent ? (
                    <>
                        <Text>Selected File: {fileName}</Text>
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
                        <Pressable
                            style={({ pressed }) => [styles.button, (!valid || isProcessing) && styles.buttonDisabled, pressed && styles.buttonPressed]}
                            onPress={handleEncryption}
                            disabled={!valid || isProcessing}
                        >
                            <ThemedText style={styles.buttonText}>{isProcessing ? "Encrypting..." : "Continue"}</ThemedText>
                        </Pressable>
                        <Pressable style={({ pressed }) => [styles.button, styles.cancelButton, pressed && styles.buttonPressed]} onPress={handleCancel} disabled={isProcessing}>
                            <ThemedText style={styles.buttonText}>Cancel</ThemedText>
                        </Pressable>
                    </>
                ) : (
                    <>
                        <Text style={styles.title}>Secure and Encrypt Files</Text>
                        <Pressable style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]} onPress={handleSelection}>
                            <ThemedText style={styles.buttonText}>Secure a File</ThemedText>
                        </Pressable>
                        <Text>Finished choosing files? Return to the View tab to see and save the encrypted versions to your device.</Text>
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
