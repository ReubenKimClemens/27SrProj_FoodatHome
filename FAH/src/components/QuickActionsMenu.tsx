import { Image, type ImageSource } from "expo-image";
import { router } from "expo-router";
import { useEffect } from "react";
import { BackHandler, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";

import { Colors, Typography } from "@/constants/theme";
import { setQuickActionsOpen, useQuickActions } from "@/lib/quickActions";

type ActionProps = {
  label: string;
  icon: ImageSource;
  color: string;
  onPress: () => void;
};

function QuickAction({ label, icon, color, onPress }: ActionProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.action, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <View style={[styles.circle, { backgroundColor: color }]}>
        <Image source={icon} style={styles.icon} />
      </View>
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

export default function QuickActionsMenu() {
  const { open, navHeight } = useQuickActions();

  // Android back button closes the menu instead of leaving the screen
  useEffect(() => {
    if (!open) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      setQuickActionsOpen(false);
      return true;
    });
    return () => sub.remove();
  }, [open]);

  if (!open) return null;

  function close() {
    setQuickActionsOpen(false);
  }

  function scanReceipt() {
    close();
    router.push("/scan");
  }

  function addItem() {
    close();
    router.navigate({ pathname: "/inventory", params: { add: "1" } });
  }

  return (
    // Stops at the top of the nav bar so the bar stays bright and tappable
    <Animated.View
      entering={FadeIn.duration(150)}
      exiting={FadeOut.duration(150)}
      style={[styles.overlay, { bottom: navHeight }]}
    >
      <Pressable style={styles.scrim} onPress={close} accessibilityRole="button" accessibilityLabel="Close quick actions" />
      <View style={styles.actions}>
        <QuickAction
          label="Scan receipt"
          icon={require("@/assets/icons/quick_receipt.svg")}
          color={Colors.brandButton}
          onPress={scanReceipt}
        />
        <QuickAction
          label="Add item"
          icon={require("@/assets/icons/quick_add_item.svg")}
          color={Colors.accentOrange}
          onPress={addItem}
        />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
  },
  scrim: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.scrim,
  },
  actions: {
    position: "absolute",
    bottom: 10,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "center",
    gap: 22,
  },
  action: {
    width: 120,
    alignItems: "center",
    gap: 8,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.96 }],
  },
  circle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
  },
  icon: {
    width: 24,
    height: 24,
  },
  label: {
    ...Typography.bodySmBold,
    lineHeight: 20,
    color: Colors.textOnAction,
  },
});
