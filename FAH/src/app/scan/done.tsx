import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import PillButton from "@/components/PillButton";
import { Colors, Fonts, Shadows } from "@/constants/theme";

export default function ScanDoneScreen() {
  const { count } = useLocalSearchParams<{ count?: string }>();
  const added = Number(count) || 0;

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.content}>
        <Text style={styles.title} accessibilityRole="header">
          {added} {added === 1 ? "item" : "items"} added!!
        </Text>

        <View>
          <View style={styles.tomiCircle}>
            <Image
              source={require("@/assets/images/tomi.png")}
              style={styles.tomi}
              contentFit="contain"
              accessibilityLabel="Tomi the tomato holding groceries"
            />
          </View>
          <View style={styles.bubble}>
            <Text style={styles.bubbleText}>You did it!</Text>
          </View>
        </View>
      </View>

      <View style={styles.actions}>
        <PillButton label="View in inventory" onPress={() => router.replace("/inventory")} style={styles.button} />
        <Pressable onPress={() => router.replace("/scan")} style={styles.link} accessibilityRole="button">
          <Text style={styles.linkText}>Scan another receipt</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.bgPage,
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 32,
    paddingHorizontal: 24,
  },
  title: {
    fontFamily: Fonts.quicksandBold,
    fontSize: 28,
    lineHeight: 34,
    color: Colors.textPrimary,
    textAlign: "center",
  },
  tomiCircle: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: Colors.brandTint,
    alignItems: "center",
    justifyContent: "center",
  },
  tomi: {
    width: 184,
    height: 134,
  },
  bubble: {
    position: "absolute",
    top: -8,
    right: -48,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: Colors.bgPageSecondary,
    boxShadow: Shadows.tabPlus,
  },
  bubbleText: {
    fontFamily: Fonts.nunitoBold,
    fontSize: 15,
    lineHeight: 20,
    color: Colors.textPrimary,
  },
  actions: {
    paddingHorizontal: 24,
    paddingBottom: 16,
    gap: 8,
  },
  button: {
    height: 48,
  },
  link: {
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  linkText: {
    fontFamily: Fonts.nunitoBold,
    fontSize: 16,
    lineHeight: 20,
    color: Colors.buttonPrimary,
  },
});
