import { useAuth } from "@clerk/expo";
import { Redirect, Stack } from "expo-router";

export default function AuthRoutesLayout() {
    const { isSignedIn, isLoaded } = useAuth();

    if (!isLoaded) {
        return null;
    }

    if (isSignedIn) {
        return <Redirect href={"/"} />;
    }

    return (
        <Stack>
            <Stack.Screen name="sign-in" options={{ title: "Secure File Shield", headerTitleAlign: "center" }} />
            <Stack.Screen name="sign-up" options={{ title: "Secure File Shield", headerTitleAlign: "center" }} />
            <Stack.Screen name="index" options={{ title: "Secure File Shield", headerShown: false }} />
        </Stack>
    );
}
