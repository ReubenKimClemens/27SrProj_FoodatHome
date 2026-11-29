import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import PillButton from "@/components/PillButton";
import SetupScreen from "@/components/SetupScreen";
import { Colors, Fonts, Shadows } from "@/constants/theme";
import { createBudget, errorMessage } from "@/lib/foodData";
import { setSetupAnswers } from "@/lib/onboarding";

type Period = "week" | "month";

const PRESETS: Record<Period, number[]> = {
  week: [50, 75, 100, 125],
  month: [200, 300, 400, 500],
};

// Budgets are monthly in the database, so a weekly amount is saved as its monthly equivalent
function toMonthly(amount: number, period: Period) {
  return period === "week" ? Math.round((amount * 52) / 12) : amount;
}

export default function BudgetStep() {
  const [period, setPeriod] = useState<Period>("month");
  const [amountInput, setAmountInput] = useState("300");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const amount = Number(amountInput) || 0;
  const label = amount > 0 ? `Set $${amount} a ${period}` : "Continue";

  function next() {
    router.push("/setup/pantry");
  }

  function switchPeriod(value: Period) {
    setPeriod(value);
    setAmountInput(String(PRESETS[value][1]));
  }

  async function handleSet() {
    if (amount <= 0) return next();
    setError("");
    setBusy(true);
    try {
      const monthly = toMonthly(amount, period);
      await createBudget(monthly);
      setSetupAnswers({ monthlyBudget: monthly });
      next();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <SetupScreen
      step={3}
      title="Set a grocery budget?"
      onBack={() => router.back()}
      onSkip={next}
      footer={
        <>
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <PillButton label={label} onPress={handleSet} disabled={busy} />
        </>
      }
    >
      <View style={styles.toggle} accessibilityRole="tablist">
        {(["week", "month"] as const).map((value) => (
          <Pressable
            key={value}
            onPress={() => switchPeriod(value)}
            style={[styles.toggleOption, period === value && styles.toggleOptionActive]}
            accessibilityRole="tab"
            accessibilityState={{ selected: period === value }}
          >
            <Text style={[styles.toggleText, period === value && styles.toggleTextActive]}>
              {value === "week" ? "Weekly" : "Monthly"}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.amountBlock}>
        <Text style={styles.amountLabel}>{period === "week" ? "Each week" : "Each month"}</Text>
        <View style={styles.amountField}>
          <Text style={styles.dollar}>$</Text>
          <TextInput
            value={amountInput}
            onChangeText={(text) => setAmountInput(text.replace(/\D/g, "").slice(0, 5))}
            keyboardType="number-pad"
            style={styles.amountInput}
            accessibilityLabel={period === "week" ? "Weekly budget" : "Monthly budget"}
          />
        </View>
        {period === "week" && amount > 0 ? (
          <Text style={styles.monthlyHint}>About ${toMonthly(amount, "week")} a month</Text>
        ) : null}
      </View>

      <View style={styles.presets}>
        {PRESETS[period].map((preset) => {
          const selected = amount === preset;
          return (
            <Pressable
              key={preset}
              onPress={() => setAmountInput(String(preset))}
              style={[styles.preset, selected && styles.presetSelected]}
              accessibilityRole="button"
              accessibilityState={{ selected }}
            >
              <Text style={[styles.presetText, selected && styles.presetTextSelected]}>${preset}</Text>
            </Pressable>
          );
        })}
      </View>
    </SetupScreen>
  );
}

const styles = StyleSheet.create({
  toggle: {
    flexDirection: "row",
    gap: 4,
    padding: 4,
    borderRadius: 999,
    backgroundColor: Colors.bgSubtle,
  },
  toggleOption: {
    flex: 1,
    height: 40,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  toggleOptionActive: {
    backgroundColor: Colors.bgPageSecondary,
    boxShadow: Shadows.tabPlus,
  },
  toggleText: {
    fontFamily: Fonts.nunitoBold,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textMuted,
  },
  toggleTextActive: {
    color: Colors.textPrimary,
  },
  amountBlock: {
    alignItems: "center",
    gap: 4,
  },
  amountLabel: {
    fontFamily: Fonts.nunitoBold,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textMuted,
  },
  amountField: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 2,
    paddingHorizontal: 12,
    paddingBottom: 4,
    borderBottomWidth: 2,
    borderBottomColor: Colors.brandButton,
  },
  dollar: {
    fontFamily: Fonts.quicksandBold,
    fontSize: 34,
    lineHeight: 40,
    color: Colors.textMuted,
  },
  amountInput: {
    minWidth: 70,
    fontFamily: Fonts.quicksandBold,
    fontSize: 34,
    lineHeight: 40,
    color: Colors.textPrimary,
    padding: 0,
  },
  monthlyHint: {
    fontFamily: Fonts.nunitoMedium,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textMuted,
  },
  presets: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
  preset: {
    minHeight: 28,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.borderDefault,
    backgroundColor: Colors.chipRest,
    justifyContent: "center",
  },
  presetSelected: {
    backgroundColor: Colors.brandButton,
    borderColor: Colors.brandButton,
  },
  presetText: {
    fontFamily: Fonts.nunitoBold,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textPrimary,
  },
  presetTextSelected: {
    color: Colors.textOnAction,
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
