import { Image, type ImageSource } from "expo-image";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import PillButton from "@/components/PillButton";
import SetupScreen from "@/components/SetupScreen";
import SetupTextField from "@/components/SetupTextField";
import { Colors, Fonts, Shadows } from "@/constants/theme";
import { errorMessage, getHousehold, joinHousehold, renameHousehold } from "@/lib/foodData";
import { getSetupAnswers } from "@/lib/onboarding";

type Choice = "solo" | "start" | "join";

const OPTIONS: { value: Choice; label: string; icon: ImageSource }[] = [
  { value: "solo", label: "Just me", icon: require("@/assets/icons/setup_person.svg") },
  { value: "start", label: "Start a household", icon: require("@/assets/icons/setup_house.svg") },
  { value: "join", label: "Join a household", icon: require("@/assets/icons/setup_link.svg") },
];

function OptionCard({ label, icon, selected, onPress }: { label: string; icon: ImageSource; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.option, selected && styles.optionSelected]}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={label}
    >
      <View style={[styles.iconCircle, selected && styles.iconCircleSelected]}>
        <Image source={icon} tintColor={selected ? Colors.iconBrand : Colors.iconPrimary} style={styles.icon} />
      </View>
      <Text style={styles.optionLabel}>{label}</Text>
      {selected ? (
        <Image source={require("@/assets/icons/setup_radio_on.svg")} style={styles.radio} />
      ) : (
        <View style={[styles.radio, styles.radioOff]} />
      )}
    </Pressable>
  );
}

export default function HouseholdStep() {
  const [choice, setChoice] = useState<Choice>("solo");
  const [householdName, setHouseholdName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function next() {
    router.push("/setup/budget");
  }

  async function choose(value: Choice) {
    setChoice(value);
    setError("");
    // Starting a household reuses the one made at first login, so show its code to share
    if (value === "start" && !inviteCode) {
      try {
        const household = await getHousehold();
        setInviteCode(household.inviteCode);
        const name = getSetupAnswers().name;
        setHouseholdName(name ? `${name}’s Household` : household.name);
      } catch (e) {
        setError(errorMessage(e));
      }
    }
  }

  async function handleContinue() {
    setError("");
    setBusy(true);
    try {
      if (choice === "start") await renameHousehold(householdName.trim() || "My Household");
      if (choice === "join") await joinHousehold(joinCode);
      next();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  const canContinue = choice !== "join" || joinCode.trim().length > 0;

  return (
    <SetupScreen
      step={2}
      title="Do you share groceries?"
      subtitle="You can change this later in Profile"
      onBack={() => router.back()}
      onSkip={next}
      footer={
        <>
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <PillButton label="Continue" onPress={handleContinue} disabled={busy || !canContinue} />
        </>
      }
    >
      <View style={styles.options} accessibilityRole="radiogroup">
        {OPTIONS.map((option) => (
          <OptionCard
            key={option.value}
            label={option.label}
            icon={option.icon}
            selected={choice === option.value}
            onPress={() => choose(option.value)}
          />
        ))}
      </View>

      {choice === "start" ? (
        <View style={styles.extra}>
          <SetupTextField
            label="Household name"
            value={householdName}
            onChangeText={setHouseholdName}
            placeholder="My Household"
            autoCapitalize="words"
          />
          {inviteCode ? (
            <View style={styles.codeCard}>
              <Text style={styles.codeLabel}>Invite code</Text>
              <Text style={styles.code} selectable>
                {inviteCode}
              </Text>
              <Text style={styles.codeHint}>Share it so others can join your household.</Text>
            </View>
          ) : null}
        </View>
      ) : null}

      {choice === "join" ? (
        <SetupTextField
          label="Invite code"
          value={joinCode}
          onChangeText={(text) => setJoinCode(text.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6))}
          placeholder="ABC123"
          autoCapitalize="characters"
          autoCorrect={false}
          returnKeyType="done"
          onSubmitEditing={() => canContinue && handleContinue()}
          autoFocus
        />
      ) : null}
    </SetupScreen>
  );
}

const styles = StyleSheet.create({
  options: {
    gap: 12,
  },
  option: {
    height: 64,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "transparent",
    backgroundColor: Colors.bgPageSecondary,
  },
  optionSelected: {
    borderColor: Colors.brandButton,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.bgSubtle,
    alignItems: "center",
    justifyContent: "center",
  },
  iconCircleSelected: {
    backgroundColor: Colors.brandTint,
  },
  icon: {
    width: 24,
    height: 24,
  },
  optionLabel: {
    flex: 1,
    fontFamily: Fonts.nunitoBold,
    fontSize: 16,
    lineHeight: 24,
    color: Colors.textPrimary,
  },
  radio: {
    width: 22,
    height: 22,
  },
  radioOff: {
    borderRadius: 11,
    borderWidth: 2,
    borderColor: Colors.textFaint,
  },
  extra: {
    gap: 16,
  },
  codeCard: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: Colors.bgPageSecondary,
    boxShadow: Shadows.tabPlus,
    alignItems: "center",
    gap: 4,
  },
  codeLabel: {
    fontFamily: Fonts.nunitoBold,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textMuted,
  },
  code: {
    fontFamily: Fonts.quicksandBold,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: 4,
    color: Colors.textPrimary,
  },
  codeHint: {
    fontFamily: Fonts.nunitoMedium,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textMuted,
    textAlign: "center",
  },
  error: {
    fontFamily: Fonts.nunitoMedium,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.errorText,
    textAlign: "center",
    marginBottom: 8,
  },
});
