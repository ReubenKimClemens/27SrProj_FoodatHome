import { Image, type ImageSource } from "expo-image";
import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from "react-native";

import { Colors, Typography } from "@/constants/theme";

type Props = {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "danger";
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  icon?: ImageSource;
};

// Rounded button from the FaH Design System (sheet footers)
export default function PillButton({ label, onPress, variant = "primary", disabled = false, style, icon }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [styles.base, styles[variant], disabled && styles.disabled, pressed && styles.pressed, style]}
    >
      {icon ? (
        <Image
          source={icon}
          tintColor={variant === "secondary" ? Colors.textPrimary : Colors.textOnAction}
          style={styles.icon}
        />
      ) : null}
      <Text style={[styles.label, variant === "secondary" ? styles.labelDark : styles.labelLight]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 44,
    paddingHorizontal: 22,
    borderRadius: 999,
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  icon: {
    width: 16,
    height: 16,
  },
  primary: {
    backgroundColor: Colors.brandButton,
    borderColor: Colors.brandButton,
  },
  secondary: {
    backgroundColor: Colors.bgPageSecondary,
    borderColor: Colors.borderSecondary,
  },
  danger: {
    backgroundColor: Colors.errorText,
    borderColor: Colors.errorText,
  },
  disabled: {
    opacity: 0.4,
  },
  pressed: {
    opacity: 0.85,
  },
  label: {
    ...Typography.bodyMdBold,
  },
  labelLight: {
    color: Colors.textOnAction,
  },
  labelDark: {
    color: Colors.textPrimary,
  },
});
