import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text } from "react-native";

import PillButton from "@/components/PillButton";
import SetupScreen from "@/components/SetupScreen";
import SetupTextField from "@/components/SetupTextField";
import { Colors, Fonts } from "@/constants/theme";
import { errorMessage, updateUserName } from "@/lib/foodData";
import { getSetupAnswers, setSetupAnswers } from "@/lib/onboarding";

export default function NameStep() {
  const [name, setName] = useState(() => getSetupAnswers().name);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function next() {
    router.push("/setup/household");
  }

  async function handleContinue() {
    const trimmed = name.trim();
    setError("");
    setBusy(true);
    try {
      await updateUserName(trimmed);
      setSetupAnswers({ name: trimmed });
      next();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <SetupScreen
      step={1}
      title="What should we call you?"
      onSkip={next}
      footer={
        <>
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <PillButton label="Continue" onPress={handleContinue} disabled={busy || !name.trim()} />
        </>
      }
    >
      <SetupTextField
        label="Your name"
        value={name}
        onChangeText={setName}
        placeholder="Your first name"
        autoComplete="given-name"
        textContentType="givenName"
        autoCapitalize="words"
        returnKeyType="next"
        onSubmitEditing={() => name.trim() && handleContinue()}
        autoFocus
      />
    </SetupScreen>
  );
}

const styles = StyleSheet.create({
  error: {
    fontFamily: Fonts.nunitoMedium,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.errorText,
    textAlign: "center",
    marginBottom: 8,
  },
});
