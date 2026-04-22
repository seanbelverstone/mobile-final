import type { TextProps } from "react-native";
import { Text } from "react-native";

interface ThemedTextProps extends TextProps {
    children?: React.ReactNode;
}

export const ThemedText = ({ children, style, ...otherProps }: ThemedTextProps) => {
    return (
        <Text style={style} {...otherProps}>
            {children}
        </Text>
    );
};
