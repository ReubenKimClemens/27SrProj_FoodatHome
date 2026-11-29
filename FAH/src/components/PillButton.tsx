import { Image, type ImageSource } from "expo-image";
import { Pressable, StyleSheet, Text } from "react-native";

import { Colors, Fonts } from "@/constants/theme";

type Props = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  icon?: ImageSource;
};

// Full-width green pill from the Figma onboarding screens (Button-large, primary)
export default function PillButton({ label, onPress, disabled = false, icon }: Props) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={({ pressed }) => [styles.button, pressed && styles.pressed, disabled && styles.disabled]}
    >
      {icon ? <Image source={icon} tintColor={Colors.textOnAction} style={styles.icon} /> : null}
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: "100%",
    minHeight: 48,
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: Colors.buttonPrimary,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.85,
  },
  disabled: {
    opacity: 0.5,
  },
  icon: {
    width: 16,
    height: 16,
  },
  label: {
    fontFamily: Fonts.nunitoBold,
    fontSize: 16,
    lineHeight: 20,
    color: Colors.textOnAction,
  },
});
