import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import type { ComponentProps } from "react";
import { Pressable, StyleSheet, Text } from "react-native";

import { Colors, Typography } from "@/constants/theme";

type Props = {
  label: string;
  onPress: () => void;
  selected?: boolean;
  // "solid" fills green when selected (sort), "tint" goes light green with a check (filters)
  look?: "solid" | "tint";
  icon?: ComponentProps<typeof MaterialCommunityIcons>["name"];
  iconColor?: string;
  // Shows an × instead of the check, for the chips under the search bar
  removable?: boolean;
  small?: boolean;
};

export default function FilterChip({
  label,
  onPress,
  selected = false,
  look = "tint",
  icon,
  iconColor,
  removable = false,
  small = false,
}: Props) {
  const solid = selected && look === "solid";
  const tint = selected && look === "tint";
  const textColor = solid ? Colors.textOnAction : tint ? Colors.brandTintText : Colors.textPrimary;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={removable ? `Remove ${label} filter` : label}
      onPress={onPress}
      hitSlop={small ? 4 : 0}
      style={({ pressed }) => [
        styles.chip,
        small && styles.small,
        solid && styles.solid,
        tint && styles.tint,
        pressed && styles.pressed,
      ]}
    >
      {icon ? <MaterialCommunityIcons name={icon} size={small ? 14 : 16} color={iconColor ?? textColor} /> : null}
      <Text style={[small ? styles.labelSmall : styles.label, { color: textColor }]}>{label}</Text>
      {removable ? (
        <Feather name="x" size={14} color={textColor} />
      ) : tint ? (
        <Feather name="check" size={16} color={textColor} />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    height: 40,
    paddingHorizontal: 16,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.borderSecondary,
    backgroundColor: Colors.chipBg,
  },
  small: {
    height: 30,
    paddingHorizontal: 10,
    gap: 4,
  },
  solid: {
    backgroundColor: Colors.brandButton,
    borderColor: Colors.brandButton,
  },
  tint: {
    backgroundColor: Colors.brandTintBg,
    borderColor: Colors.brandButton,
  },
  pressed: {
    opacity: 0.8,
  },
  label: {
    ...Typography.bodyMdBold,
  },
  labelSmall: {
    ...Typography.bodySmBold,
  },
});
