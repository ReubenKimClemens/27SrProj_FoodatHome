import { Image } from "expo-image";
import { router, type Href } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import PillButton from "@/components/PillButton";
import { Colors, Fonts, Shadows } from "@/constants/theme";
import { errorMessage } from "@/lib/foodData";
import { completeOnboarding, getSetupAnswers } from "@/lib/onboarding";

export default function DoneStep() {
  const [answers] = useState(getSetupAnswers);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const rows = [
    answers.monthlyBudget ? `$${answers.monthlyBudget} a month for groceries` : null,
    answers.itemCount > 0 ? `${answers.itemCount} ${answers.itemCount === 1 ? "item" : "items"} in your kitchen` : null,
  ].filter((row): row is string => row !== null);

  // Marks setup finished, then leaves once the app has switched over to the tabs
  async function finish(destination: Href) {
    setError("");
    setBusy(true);
    try {
      await completeOnboarding();
      setTimeout(() => router.replace(destination), 0);
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  }

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.tomiCircle}>
          <Image
            source={require("@/assets/images/tomi.png")}
            style={styles.tomi}
            contentFit="contain"
            accessibilityLabel="Tomi the tomato holding groceries"
          />
        </View>

        <View style={styles.titleBlock}>
          <Text style={styles.title} accessibilityRole="header">
            {answers.name ? `You’re all set, ${answers.name}!` : "You’re all set!"}
          </Text>
          <Text style={styles.subtitle}>Got groceries from your last trip? A receipt adds everything at once.</Text>
        </View>

        {rows.length > 0 ? (
          <View style={styles.summary}>
            {rows.map((row, i) => (
              <View key={row} style={[styles.row, i > 0 && styles.rowDivider]}>
                <Image source={require("@/assets/icons/setup_check.svg")} style={styles.check} />
                <Text style={styles.rowText}>{row}</Text>
              </View>
            ))}
          </View>
        ) : null}
      </ScrollView>

      <View style={styles.actions}>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <PillButton
          label="Scan a receipt"
          icon={require("@/assets/icons/setup_receipt.svg")}
          onPress={() => finish("/scan")}
          disabled={busy}
        />
        <Pressable
          onPress={() => finish({ pathname: "/inventory", params: { add: "1" } })}
          disabled={busy}
          style={({ pressed }) => [styles.outlineButton, pressed && styles.pressed]}
          accessibilityRole="button"
        >
          <Text style={styles.outlineText}>Add items myself</Text>
        </Pressable>
        <Pressable
          onPress={() => finish("/")}
          disabled={busy}
          style={styles.linkButton}
          accessibilityRole="button"
        >
          <Text style={styles.linkText}>Go to Home</Text>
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
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 24,
    gap: 24,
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
  titleBlock: {
    gap: 8,
  },
  title: {
    fontFamily: Fonts.quicksandBold,
    fontSize: 28,
    lineHeight: 34,
    color: Colors.textPrimary,
    textAlign: "center",
  },
  subtitle: {
    fontFamily: Fonts.nunitoMedium,
    fontSize: 16,
    lineHeight: 24,
    color: Colors.textMuted,
    textAlign: "center",
  },
  summary: {
    width: "100%",
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderRadius: 16,
    backgroundColor: Colors.bgPageSecondary,
    boxShadow: Shadows.tabPlus,
  },
  row: {
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  rowDivider: {
    borderTopWidth: 1,
    borderTopColor: Colors.borderDefault,
  },
  check: {
    width: 24,
    height: 24,
  },
  rowText: {
    flex: 1,
    fontFamily: Fonts.nunitoMedium,
    fontSize: 16,
    lineHeight: 24,
    color: Colors.textPrimary,
  },
  actions: {
    paddingHorizontal: 24,
    paddingBottom: 16,
    gap: 8,
  },
  outlineButton: {
    minHeight: 48,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: Colors.borderDefault,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.7,
  },
  outlineText: {
    fontFamily: Fonts.nunitoBold,
    fontSize: 16,
    lineHeight: 20,
    color: Colors.textPrimary,
  },
  linkButton: {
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
  error: {
    fontFamily: Fonts.nunitoMedium,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.errorText,
    textAlign: "center",
  },
});
