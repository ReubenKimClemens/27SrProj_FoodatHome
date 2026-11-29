import { Redirect, router } from "expo-router";
import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import BackButton from "@/components/BackButton";
import CodeInput from "@/components/CodeInput";
import PillButton from "@/components/PillButton";
import { Colors, Fonts } from "@/constants/theme";
import { sendPhoneCode, verifyPhoneCode } from "@/lib/auth";
import { formatUsPhone, getPendingPhone } from "@/lib/phone";

const RESEND_SECONDS = 30;

function formatCountdown(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export default function VerifyScreen() {
  const [phone] = useState(getPendingPhone);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  // Seconds until "Resend code" works again. Each text costs money.
  const [resendIn, setResendIn] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendIn]);

  // Opened without going through Log in (for example after a page refresh on web)
  if (!phone) return <Redirect href="/login" />;
  const sentTo = phone;

  async function run(action: () => Promise<void>) {
    setError("");
    setBusy(true);
    try {
      await action();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  function handleResend() {
    if (busy || resendIn > 0) return;
    run(async () => {
      await sendPhoneCode(sentTo);
      setResendIn(RESEND_SECONDS);
    });
  }

  // On success the root layout sees the login and leaves this screen
  function handleVerify() {
    run(() => verifyPhoneCode(sentTo, code));
  }

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <BackButton onPress={() => router.back()} />

          <View style={styles.titleBlock}>
            <Text style={styles.title} accessibilityRole="header">
              Enter the 6-digit code
            </Text>
            <View style={styles.subtitleRow}>
              <Text style={styles.subtitle}>Sent to {formatUsPhone(sentTo.slice(2))}.</Text>
              <Pressable onPress={() => router.back()} accessibilityRole="button" hitSlop={8}>
                <Text style={styles.link}>Change number</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.codeBlock}>
            <CodeInput value={code} onChange={setCode} />
            {error ? (
              <Text style={styles.error} accessibilityLiveRegion="polite">
                {error}
              </Text>
            ) : resendIn > 0 ? (
              <Text style={styles.helper}>You can ask for a new code in {formatCountdown(resendIn)}</Text>
            ) : null}
            {resendIn <= 0 ? (
              <Pressable onPress={handleResend} accessibilityRole="button" hitSlop={8}>
                <Text style={styles.link}>Send a new code</Text>
              </Pressable>
            ) : null}
          </View>

          <PillButton
            label={busy ? "Checking…" : "Confirm"}
            onPress={handleVerify}
            disabled={busy || code.length !== 6}
          />
        </ScrollView>
      </KeyboardAvoidingView>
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
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 24,
    gap: 20,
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
  subtitleRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 4,
  },
  subtitle: {
    fontFamily: Fonts.nunitoMedium,
    fontSize: 16,
    lineHeight: 24,
    color: Colors.textMuted,
  },
  link: {
    fontFamily: Fonts.nunitoBold,
    fontSize: 16,
    lineHeight: 24,
    color: Colors.buttonPrimary,
  },
  codeBlock: {
    gap: 8,
  },
  helper: {
    fontFamily: Fonts.nunitoMedium,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textMuted,
  },
  error: {
    fontFamily: Fonts.nunitoMedium,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.errorText,
  },
});
