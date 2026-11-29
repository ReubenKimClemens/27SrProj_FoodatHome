import { Image } from "expo-image";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import BudgetEditModal from "@/components/BudgetEditModal";
import ProgressBar from "@/components/ProgressBar";
import { Colors, Fonts, Shadows } from "@/constants/theme";

type Props = {
  spent: number;
  budget: number;
  lastMonthSpent: number;
  onBudgetChange: (newBudget: number) => void;
  showTitle?: boolean;
};

export default function BudgetCard({ spent, budget, lastMonthSpent, onBudgetChange, showTitle = true }: Props) {
  const [showModal, setShowModal] = useState(false);

  const isOverBudget = spent > budget;
  const statusColor = isOverBudget ? Colors.warning : Colors.brandPrimary;
  const percentage = budget > 0 ? Math.round((spent / budget) * 100) : 0;
  const diff = spent - lastMonthSpent;
  const diffPercent = lastMonthSpent ? (Math.abs(diff) / lastMonthSpent) * 100 : 0;
  const comparisonText = lastMonthSpent
    ? `${diffPercent.toFixed(1)}% ${diff > 0 ? "more" : "less"} than last month`
    : `${percentage}%`;

  return (
    <View style={styles.budgetCheck}>
      {showTitle ? <Text style={styles.sectionTitle}>Budget Check</Text> : null}

      <View
        style={[
          styles.budgetContent,
          { backgroundColor: isOverBudget ? Colors.warningLight : Colors.brandPrimaryLight },
        ]}
      >
        <View style={styles.spendingRow}>
          <Image
            source={
              isOverBudget
                ? require("@/assets/icons/icon_budgetcheck_orange.svg")
                : require("@/assets/icons/icon_budgetcheck_green.svg")
            }
            style={styles.statusIcon}
          />

          <View style={styles.spendingInfo}>
            <View style={styles.amountSpent}>
              <Text style={[styles.spentAmount, { color: statusColor }]}>
                ${spent.toFixed(2)} spent
              </Text>
              <Text style={[styles.bodyXsm, { color: statusColor }]}>{comparisonText}</Text>
            </View>
            <View>
              <Text style={styles.totalAmount}>${budget.toFixed(0)}</Text>
              <Text style={styles.budgetLabel}>Budget</Text>
            </View>
          </View>
        </View>

        <View style={styles.progressWrapper}>
          <ProgressBar value={spent} max={budget} color={statusColor} />
          <View style={styles.spentText}>
            <Text style={[styles.bodyXsm, styles.secondaryText]}>${spent.toFixed(2)} spent</Text>
            <Text style={[styles.bodyXsm, styles.secondaryText]}>out of ${budget.toFixed(0)}</Text>
          </View>
        </View>

        <Pressable onPress={() => setShowModal(true)} hitSlop={8} accessibilityRole="button">
          <Text style={styles.setBudgetLink}>Set New Monthly Budget</Text>
        </Pressable>
      </View>

      <BudgetEditModal
        visible={showModal}
        budget={budget}
        onClose={() => setShowModal(false)}
        onConfirm={onBudgetChange}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  budgetCheck: {
    gap: 8,
  },
  sectionTitle: {
    color: Colors.textDefault,
    fontFamily: Fonts.quicksandBold,
    fontSize: 20,
    lineHeight: 24,
    paddingTop: 24,
  },
  budgetContent: {
    padding: 24,
    borderRadius: 8,
    boxShadow: Shadows.card,
    gap: 16,
  },
  spendingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  statusIcon: {
    width: 56,
    height: 56,
  },
  spendingInfo: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  amountSpent: {
    flex: 1,
    gap: 4,
  },
  spentAmount: {
    fontFamily: Fonts.quicksandBold,
    fontSize: 18,
    lineHeight: 24,
  },
  totalAmount: {
    color: Colors.textDefault,
    fontFamily: Fonts.quicksandBold,
    fontSize: 24,
    lineHeight: 32,
    textAlign: "right",
  },
  budgetLabel: {
    color: Colors.textSecondary,
    fontFamily: Fonts.nunitoMedium,
    fontSize: 12,
    lineHeight: 16,
    textAlign: "right",
  },
  bodyXsm: {
    fontFamily: Fonts.nunitoMedium,
    fontSize: 12,
    lineHeight: 16,
  },
  secondaryText: {
    color: Colors.textSecondary,
  },
  progressWrapper: {
    gap: 8,
  },
  spentText: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  setBudgetLink: {
    color: Colors.textSecondary,
    fontFamily: Fonts.nunitoBold,
    fontSize: 16,
    lineHeight: 20,
    textAlign: "center",
    textDecorationLine: "underline",
  },
});
