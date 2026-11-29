import type { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import BackButton from "@/components/BackButton";
import { Colors, Fonts } from "@/constants/theme";

const STEP_COUNT = 4;

type Props = {
  step: number; // 1 to 4
  title: string;
  subtitle?: string;
  onBack?: () => void;
  onSkip: () => void;
  footer: ReactNode;
  children?: ReactNode;
};

// Layout shared by the four setup steps: back, step bars, Skip, title, content, and a pinned button
export default function SetupScreen({ step, title, subtitle, onBack, onSkip, footer, children }: Props) {
  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <View style={styles.topBar}>
          {onBack ? <BackButton onPress={onBack} /> : <View style={styles.backSpacer} />}
          <View
            style={styles.steps}
            accessibilityRole="progressbar"
            accessibilityLabel={`Step ${step} of ${STEP_COUNT}`}
          >
            {Array.from({ length: STEP_COUNT }, (_, i) => (
              <View key={i} style={[styles.stepBar, i < step && styles.stepBarDone]} />
            ))}
          </View>
          <Pressable onPress={onSkip} accessibilityRole="button" hitSlop={8}>
            <Text style={styles.skip}>Skip</Text>
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.titleBlock}>
            <Text style={styles.title} accessibilityRole="header">
              {title}
            </Text>
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          </View>
          {children}
        </ScrollView>

        <View style={styles.footer}>{footer}</View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.bgPage,
  },
  topBar: {
    height: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingHorizontal: 24,
    marginTop: 8,
  },
  backSpacer: {
    width: 34,
  },
  steps: {
    flex: 1,
    flexDirection: "row",
    gap: 4,
  },
  stepBar: {
    flex: 1,
    height: 6,
    borderRadius: 999,
    backgroundColor: Colors.stepRest,
  },
  stepBarDone: {
    backgroundColor: Colors.brandButton,
  },
  skip: {
    fontFamily: Fonts.nunitoBold,
    fontSize: 16,
    lineHeight: 20,
    color: Colors.iconBrand,
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 24,
    gap: 24,
  },
  titleBlock: {
    gap: 8,
  },
  title: {
    fontFamily: Fonts.quicksandBold,
    fontSize: 28,
    lineHeight: 34,
    color: Colors.textPrimary,
  },
  subtitle: {
    fontFamily: Fonts.nunitoMedium,
    fontSize: 16,
    lineHeight: 24,
    color: Colors.textMuted,
  },
  footer: {
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 16,
  },
});
