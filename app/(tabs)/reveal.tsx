import CryptoJS from "crypto-js";
import * as DocumentPicker from "expo-document-picker";
import { Paths } from "expo-file-system";
import * as FileSystemLegacy from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { useState } from "react";
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

export default function Page() {
    const [selectedFile, setSelectedFile] = useState<{ uri: string; name: string } | null>(null);
    const [password, setPassword] = useState("");
    const [isProcessing, setIsProcessing] = useState(false);

    const handlePickFile = async () => {
        const result = await DocumentPicker.getDocumentAsync({ type: "*/*" });
        if (result.canceled) return;

        const file = result.assets[0];
        // Sanity Check
        if (!file.name.endsWith(".crypt")) {
            Alert.alert("Invalid File", "Please select a file ending in .crypt");
            return;
        }

        setSelectedFile({ uri: file.uri, name: file.name });
    };

    const handleDecryptAndShare = async () => {
        if (!selectedFile || !password) return;
        setIsProcessing(true);

        try {
            const encryptedData = await FileSystemLegacy.readAsStringAsync(selectedFile.uri);

            // Decrypt
            const bytes = CryptoJS.AES.decrypt(encryptedData, password);
            const decryptedBase64 = bytes.toString(CryptoJS.enc.Utf8);

            if (!decryptedBase64) {
                throw new Error("Invalid Password");
            }

            // Clean the Base64 string to remove the "data:image/png;base64," prefix if it exists
            const cleanBase64 = decryptedBase64.replace(/^data:.*?;base64,/, "");

            // Create a temp file in the cache for sharing
            const originalName = selectedFile.name.replace(".crypt", "");
            const tempPath = `${Paths.cache.uri}/${originalName}`;

            // Write the decrypted data back using the legacy method AND the Base64 encoding flag
            await FileSystemLegacy.writeAsStringAsync(tempPath, cleanBase64, {
                encoding: FileSystemLegacy.EncodingType.Base64,
            });

            // Trigger the share sheet
            if (await Sharing.isAvailableAsync()) {
                await Sharing.shareAsync(tempPath);
            }

            Alert.alert("Success", "File decrypted successfully!");
            setSelectedFile(null);
            setPassword("");
        } catch (error) {
            console.error("Decryption error:", error);
            Alert.alert("Error", "Decryption failed. Please check your password.");
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Unencrypt Files</Text>
            {!selectedFile ? (
                <Pressable style={styles.button} onPress={handlePickFile}>
                    <Text style={styles.buttonText}>Select .crypt File</Text>
                </Pressable>
            ) : (
                <View style={styles.inputContainer}>
                    <Text>Decrypting: {selectedFile.name}</Text>
                    <TextInput style={styles.input} placeholder="Enter Encryption Password" secureTextEntry value={password} onChangeText={setPassword} />
                    <Pressable
                        style={({ pressed }) => [styles.button, (isProcessing || password === "") && styles.buttonDisabled, pressed && styles.buttonPressed]}
                        onPress={handleDecryptAndShare}
                        disabled={isProcessing}
                    >
                        <Text style={styles.buttonText}>{isProcessing ? "Processing..." : "Unencrypt & Save"}</Text>
                    </Pressable>
                    <Pressable onPress={() => setSelectedFile(null)}>
                        <Text style={{ color: "red", marginTop: 10 }}>Cancel</Text>
                    </Pressable>
                </View>
            )}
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
    inputContainer: { gap: 12, alignItems: "center" },
    input: {
        width: "100%",
        borderWidth: 1,
        borderColor: "#ccc",
        padding: 12,
        borderRadius: 8,
        backgroundColor: "#fff",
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
    buttonDisabled: {
        opacity: 0.5,
    },
    buttonPressed: {
        opacity: 0.7,
    },
    buttonText: { color: "#fff", fontWeight: "bold" },
});
