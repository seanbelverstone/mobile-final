import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useAuth } from "@clerk/expo";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Redirect, Tabs } from "expo-router";
import React from "react";

export default function TabLayout() {
    const colorScheme = useColorScheme();
    const { isSignedIn, isLoaded } = useAuth();

    if (!isLoaded) {
        return null;
    }

    if (!isSignedIn) {
        return <Redirect href="/(auth)/sign-in" />;
    }

    return (
        <Tabs
            screenOptions={{
                tabBarActiveTintColor: Colors[colorScheme ?? "light"].tint,
                headerShown: false,
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: "View",
                    tabBarIcon: ({ color }) => <MaterialIcons name="remove-red-eye" size={28} color={color} />,
                }}
            />
            <Tabs.Screen
                name="secure"
                options={{
                    title: "Secure",
                    tabBarIcon: ({ color }) => <MaterialIcons name="lock" size={28} color={color} />,
                }}
            />
            <Tabs.Screen
                name="reveal"
                options={{
                    title: "Reveal",
                    tabBarIcon: ({ color }) => <MaterialIcons name="key" size={28} color={color} />,
                }}
            />
        </Tabs>
    );
}
