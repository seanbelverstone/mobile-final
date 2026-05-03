import { Show, useClerk, useUser } from "@clerk/expo";
import { Directory, File, Paths } from "expo-file-system";
import { Link, Stack, useFocusEffect } from "expo-router";
import * as Sharing from "expo-sharing"; // Better fallback than DocumentPicker if saveAsAsync is missing
import { useCallback, useState } from "react";
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from "react-native";

export default function Page() {
    const { user } = useUser();
    const { signOut } = useClerk();

    const [files, setFiles] = useState<string[]>([]);

    const loadFiles = async () => {
        const encryptedFolderUri = `${Paths.document.uri}/encrypted`;
        const folder = new Directory(encryptedFolderUri);

        if (folder.exists) {
            // list() returns an array of File and Directory objects
            const contents = folder.list();
            // Filter to get names of our .crypt files
            const fileNames = contents.map((item) => item.name);
            // fileNames.some() - make it so we check the filenames against whats already stored, if its different, set them again
            console.log(files, fileNames);
            setFiles(fileNames);
        }
    };

    useFocusEffect(
        useCallback(() => {
            loadFiles();
        }, []),
    );

    const exportAndClear = async () => {
        try {
            const encryptedFolderUri = `${Paths.document.uri}/encrypted`;
            const folder = new Directory(encryptedFolderUri);

            if (!folder.exists) {
                alert("No files found to export.");
                return;
            }

            const contents = folder.list(); // This gives us an array of File/Directory objects

            for (const item of contents) {
                if (item instanceof File) {
                    // FIX: Using readText() instead of read()
                    // If you don't need the string here, you can just share the URI directly
                    if (await Sharing.isAvailableAsync()) {
                        await Sharing.shareAsync(item.uri);
                        // user can share it to GoogleDrive here
                    }
                }
            }

            folder.delete();
            folder.create();
            loadFiles();

            alert("Export process complete!");
        } catch (error) {
            console.error("Export failed:", error);
        }
    };

    const clearFiles = () => {
        const encryptedFolderUri = `${Paths.document.uri}/encrypted`;
        const folder = new Directory(encryptedFolderUri);
        Alert.alert("Confirm", "Are you sure you want to remove all temporary encrypted files?", [
            {
                text: "Yes",
                onPress: () => {
                    folder.delete();
                    folder.create();
                    loadFiles();
                    alert("Files cleared.");
                },
            },
            { text: "No", style: "cancel" },
        ]);
    };

    return (
        <View style={styles.container}>
            <Stack.Screen options={{ headerShown: false }} />
            <Text style={styles.title}>Welcome!</Text>
            <Show when="signed-out">
                <Link href="/(auth)/sign-in">
                    <Text style={styles.title}>Sign in</Text>
                </Link>
                <Link href="/(auth)/sign-up">
                    <Text style={styles.title}>Sign up</Text>
                </Link>
            </Show>
            <Show when="signed-in">
                <Text>Hello {user?.emailAddresses[0].emailAddress}</Text>
                {/* List out files that have been secured */}
                <View style={{ padding: 20 }}>
                    {files.length > 0 ? (
                        <>
                            <Text style={{ fontSize: 20, marginBottom: 10 }}>Your Secured Files</Text>
                            <FlatList
                                data={files}
                                keyExtractor={(item) => item}
                                renderItem={({ item }) => (
                                    <View style={{ padding: 10, borderBottomWidth: 1, borderColor: "#eee" }}>
                                        <Text>{item}</Text>
                                    </View>
                                )}
                                ListEmptyComponent={<Text>No encrypted files found.</Text>}
                            />
                            <Pressable style={styles.cancelButton} onPress={clearFiles}>
                                <Text style={styles.buttonText}>Clear Files</Text>
                            </Pressable>
                            <Pressable style={styles.exportButton} onPress={exportAndClear}>
                                <Text style={styles.buttonText}>Save Encrypted Files</Text>
                            </Pressable>
                        </>
                    ) : (
                        <View>
                            <Text style={{ fontSize: 20, marginBottom: 10 }}>How to Secure Files</Text>
                            <Text style={styles.info}>
                                1. Click the <Text style={styles.strong}>Secure</Text> tab at the bottom, and select a file to encrypt.
                            </Text>
                            <Text style={styles.info}>
                                2. Follow the process and set a password. Once the file has been encrypted, return to the <Text style={styles.strong}>View</Text> page.
                            </Text>
                            <Text style={styles.info}>
                                3. Click the <Text style={styles.strong}>Save Encrypted Files</Text> button to save the file to your online storage, like Google Drive.
                            </Text>
                            <Text style={styles.info}>
                                4. Click the <Text style={styles.strong}>Reveal</Text> tab below to remove encryption from previously secured files.
                            </Text>
                        </View>
                    )}
                </View>

                <Pressable style={styles.button} onPress={() => signOut()}>
                    <Text style={styles.buttonText}>Sign out</Text>
                </Pressable>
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
    exportButton: {
        backgroundColor: "darkgreen",
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 8,
        alignItems: "center",
    },
    cancelButton: {
        backgroundColor: "darkred",
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 8,
        alignItems: "center",
    },
    buttonText: {
        color: "#fff",
        fontWeight: "600",
    },
    info: {
        paddingBottom: 20,
    },
    strong: {
        fontWeight: "bold",
        textDecorationLine: "underline",
    },
});
