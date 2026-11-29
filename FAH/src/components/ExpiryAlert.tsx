import { Feather } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Colors, Fonts, Typography } from "@/constants/theme";

type Props = {
  itemName: string;
  onPress?: () => void;
};

export default function ExpiryAlert({ itemName, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.alert, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={`${itemName} is past its date. Check it.`}
    >
      <Feather name="alert-triangle" size={20} color={Colors.errorText} />
      <Text style={styles.message} numberOfLines={1}>
        <Text style={styles.itemName}>{itemName}</Text> is past its date
      </Text>
      <View style={styles.action}>
        <Text style={styles.actionText}>Check it</Text>
        <Feather name="chevron-right" size={16} color={Colors.errorText} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  alert: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 16,
    backgroundColor: Colors.errorBg,
  },
  pressed: {
    opacity: 0.8,
  },
  message: {
    flex: 1,
    ...Typography.bodyMd,
    color: Colors.errorText,
  },
  itemName: {
    fontFamily: Fonts.nunitoBold,
  },
  action: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  actionText: {
    ...Typography.bodySmBold,
    color: Colors.errorText,
  },
});
