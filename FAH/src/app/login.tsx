import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import BackButton from "@/components/BackButton";
import PillButton from "@/components/PillButton";
import { Colors, Fonts } from "@/constants/theme";
import { sendPhoneCode } from "@/lib/auth";
import { formatUsPhone, setPendingPhone } from "@/lib/phone";

// US numbers only for now: 10 digits -> "+1XXXXXXXXXX".
function toE164(input: string): string | null {
  const digits = input.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
  return digits.length === 10 ? `+1${digits}` : null;
}

export default function LoginScreen() {
  const [phoneInput, setPhoneInput] = useState("");
  const [focused, setFocused] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace("/welcome");
  }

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

  function handleSendCode() {
    const e164 = toE164(phoneInput);
    if (!e164) return setError("Enter a 10-digit US phone number.");
    run(async () => {
      await sendPhoneCode(e164);
      setPendingPhone(e164);
      router.push("/verify");
    });
  }

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <BackButton onPress={goBack} />

          <View style={styles.titleBlock}>
            <Text style={styles.title} accessibilityRole="header">
              What’s your phone number?
            </Text>
            <Text style={styles.subtitle}>We’ll text you a code to log in. No password to remember.</Text>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Phone number</Text>
            <View style={[styles.input, focused && styles.inputFocused, error ? styles.inputError : null]}>
              <Text style={styles.prefix}>US +1</Text>
              <View style={styles.prefixDivider} />
              <TextInput
                value={phoneInput}
                onChangeText={(text) => setPhoneInput(formatUsPhone(text))}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                onSubmitEditing={handleSendCode}
                placeholder="(215) 555-0134"
                placeholderTextColor={Colors.textFaint}
                keyboardType="phone-pad"
                autoComplete="tel-national"
                textContentType="telephoneNumber"
                returnKeyType="send"
                style={styles.textInput}
                accessibilityLabel="Phone number"
              />
            </View>
            {error ? (
              <Text style={styles.error} accessibilityLiveRegion="polite">
                {error}
              </Text>
            ) : (
              <Text style={styles.helper}>We only use your number to log you in.{"\n"}We never share it.</Text>
            )}
          </View>

          <View style={styles.action}>
            <PillButton label={busy ? "Sending…" : "Send code"} onPress={handleSendCode} disabled={busy} />
            <Text style={styles.caption}>Message and data rates may apply.</Text>
          </View>

          {/* Google and Apple sign in come later, once they're set up in Supabase */}

          <Text style={styles.terms}>
            By continuing, you agree to our <Text style={styles.termsLink}>Terms</Text> and acknowledge our{" "}
            <Text style={styles.termsLink}>Privacy Policy</Text>.
          </Text>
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
  subtitle: {
    fontFamily: Fonts.nunitoMedium,
    fontSize: 16,
    lineHeight: 24,
    color: Colors.textMuted,
  },
  field: {
    gap: 8,
  },
  label: {
    fontFamily: Fonts.nunitoBold,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textPrimary,
  },
  input: {
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.borderDefault,
    backgroundColor: Colors.bgPageSecondary,
  },
  inputFocused: {
    borderWidth: 2,
    borderColor: Colors.borderFocus,
  },
  inputError: {
    borderColor: Colors.errorText,
  },
  prefix: {
    fontFamily: Fonts.nunitoMedium,
    fontSize: 16,
    lineHeight: 24,
    color: Colors.textPrimary,
  },
  prefixDivider: {
    width: 1,
    height: 24,
    backgroundColor: Colors.borderDefault,
  },
  textInput: {
    flex: 1,
    fontFamily: Fonts.nunitoMedium,
    fontSize: 16,
    color: Colors.textPrimary,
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
  action: {
    gap: 8,
  },
  caption: {
    fontFamily: Fonts.nunitoMedium,
    fontSize: 13,
    lineHeight: 18,
    color: Colors.textMuted,
    textAlign: "center",
  },
  terms: {
    marginTop: "auto",
    fontFamily: Fonts.nunitoMedium,
    fontSize: 13,
    lineHeight: 18,
    color: Colors.textFaint,
    textAlign: "center",
  },
  termsLink: {
    color: Colors.textMuted,
    textDecorationLine: "underline",
  },
});
