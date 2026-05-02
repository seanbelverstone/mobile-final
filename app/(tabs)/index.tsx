import { Show, useClerk, useUser } from "@clerk/expo";
import { Directory, Paths } from "expo-file-system";
import { Link, Stack } from "expo-router";
import { useEffect, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";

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

    useEffect(() => {
        loadFiles();
    }, []);

    return (
        <View style={styles.container}>
            <Stack.Screen options={{ headerShown: false }} />
            <Text style={styles.title}>Welcome!</Text>
            <Show when="signed-out">
                <Link href="/(auth)/sign-in">
                    <Text>Sign in</Text>
                </Link>
                <Link href="/(auth)/sign-up">
                    <Text>Sign up</Text>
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
                        </>
                    ) : (
                        <>
                            <Text style={{ fontSize: 20, marginBottom: 10 }}>How to secure files</Text>
                            <Text>Click the Secure tab at the bottom, and select a file to encrypt.</Text>
                            <Text>
                                Follow the process and set a password. Once the file has been encrypted, you will get the option to store the new encrypted version in your phone. The temporary files
                                will then be cleared.
                            </Text>
                            <Text>Click the Reveal tab below to remove encryption.</Text>
                        </>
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
    buttonText: {
        color: "#fff",
        fontWeight: "600",
    },
});
