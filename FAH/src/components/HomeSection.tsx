import { Feather } from "@expo/vector-icons";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Colors, Typography } from "@/constants/theme";

type Props = {
  title: string;
  linkText?: string;
  onPressLink?: () => void;
  children: ReactNode;
};

// Section title with an optional "All lists ›" style link, used on Home
export default function HomeSection({ title, linkText, onPressLink, children }: Props) {
  return (
    <View style={styles.section}>
      <View style={styles.titleRow}>
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
        {linkText ? (
          <Pressable onPress={onPressLink} style={styles.link} accessibilityRole="button" hitSlop={8}>
            <Text style={styles.linkText}>{linkText}</Text>
            <Feather name="chevron-right" size={16} color={Colors.brandText} />
          </Pressable>
        ) : null}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 12,
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    ...Typography.titleLg,
    color: Colors.textPrimary,
  },
  link: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  linkText: {
    ...Typography.bodyMdBold,
    color: Colors.brandText,
  },
});
