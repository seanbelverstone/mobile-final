import type { ViewProps } from "react-native";
import { View } from "react-native";

interface ThemedViewProps extends ViewProps {
    children?: React.ReactNode;
}

export const ThemedView = ({ children, style, ...otherProps }: ThemedViewProps) => {
    return (
        <View style={style} {...otherProps}>
            {children}
        </View>
    );
};
