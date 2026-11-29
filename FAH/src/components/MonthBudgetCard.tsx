import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import BudgetEditModal from "@/components/BudgetEditModal";
import ProgressBar from "@/components/ProgressBar";
import { Colors, Fonts, Typography } from "@/constants/theme";

type Props = {
  spent: number;
  budget: number;
  onBudgetChange: (newBudget: number) => void;
};

const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export default function MonthBudgetCard({ spent, budget, onBudgetChange }: Props) {
  const [showModal, setShowModal] = useState(false);
  const left = budget - spent;

  let status: string;
  if (budget <= 0) status = "Tap to set a monthly budget";
  else if (left >= 0) status = `${dollars.format(left)} left this month`;
  else status = `${dollars.format(-left)} over budget`;

  return (
    <>
      <Pressable
        onPress={() => setShowModal(true)}
        style={({ pressed }) => [styles.card, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel={`You have spent ${dollars.format(spent)} of ${dollars.format(budget)} budget. ${status}. Tap to change your budget.`}
      >
        <Text style={styles.label}>You have spent</Text>
        <View style={styles.amountRow}>
          <Text style={styles.spent}>{dollars.format(spent)}</Text>
          <Text style={styles.budget}>of {dollars.format(budget)} budget</Text>
        </View>
        <ProgressBar value={spent} max={budget} color={Colors.budgetText} trackColor={Colors.budgetTrack} />
        <Text style={[styles.status, left < 0 && budget > 0 && styles.over]}>{status}</Text>
      </Pressable>

      <BudgetEditModal
        visible={showModal}
        budget={budget}
        onClose={() => setShowModal(false)}
        onConfirm={onBudgetChange}
      />
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 20,
    borderRadius: 16,
    backgroundColor: Colors.budgetBg,
    gap: 8,
  },
  pressed: {
    opacity: 0.85,
  },
  label: {
    ...Typography.bodyXsm,
    color: Colors.textPrimary,
  },
  amountRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    gap: 8,
  },
  spent: {
    fontFamily: Fonts.quicksandBold,
    fontSize: 28,
    lineHeight: 34,
    color: Colors.textPrimary,
  },
  budget: {
    ...Typography.bodySm,
    color: Colors.textPrimary,
    paddingBottom: 4,
  },
  status: {
    ...Typography.bodySmBold,
    color: Colors.budgetText,
  },
  over: {
    color: Colors.errorText,
  },
});
