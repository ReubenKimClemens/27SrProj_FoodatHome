import { Feather } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Colors, Layout, Typography } from "@/constants/theme";

type Props = {
  title: string;
  subtitle?: string;
  onUndo: () => void;
};

// Dark confirmation bar with an Undo link, pinned to the bottom of the screen
export default function UndoToast({ title, subtitle, onUndo }: Props) {
  return (
    <View style={styles.toast} accessibilityLiveRegion="polite">
      <View style={styles.check}>
        <Feather name="check" size={14} color={Colors.textOnAction} />
      </View>
      <View style={styles.text}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      <Pressable accessibilityRole="button" onPress={onUndo} hitSlop={8} style={styles.undo}>
        <Feather name="corner-up-left" size={16} color={Colors.textOnAction} />
        <Text style={styles.undoText}>Undo</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: "absolute",
    left: Layout.pagePadding,
    right: Layout.pagePadding,
    bottom: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 16,
    backgroundColor: Colors.toastBg,
  },
  check: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.brandButton,
  },
  text: {
    flex: 1,
    gap: 2,
  },
  title: {
    ...Typography.bodySmBold,
    color: Colors.textOnAction,
  },
  subtitle: {
    ...Typography.bodyXsm,
    color: Colors.textOnAction,
    opacity: 0.8,
  },
  undo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  undoText: {
    ...Typography.bodyMdBold,
    color: Colors.textOnAction,
  },
});
