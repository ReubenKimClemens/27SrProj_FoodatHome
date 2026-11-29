import { useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Colors, Fonts, Shadows } from "@/constants/theme";

type Props = {
  visible: boolean;
  budget: number;
  onClose: () => void;
  onConfirm: (newBudget: number) => void;
};

const MAX_BUDGET = 99999;

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function normalizeBudgetInput(value: string) {
  const digitsAndDotOnly = value.replace(/[^\d.]/g, "");
  const [whole = "", ...fractionParts] = digitsAndDotOnly.split(".");
  const limitedWhole = whole.slice(0, 8);
  if (fractionParts.length === 0) return limitedWhole;
  return `${limitedWhole}.${fractionParts.join("").slice(0, 2)}`;
}

export default function BudgetEditModal({ visible, budget, onClose, onConfirm }: Props) {
  const insets = useSafeAreaInsets();
  const [budgetInput, setBudgetInput] = useState("");
  const [budgetError, setBudgetError] = useState("");

  // Start from the current budget each time it opens
  function handleShow() {
    setBudgetInput(budget > 0 ? currencyFormatter.format(budget) : "");
    setBudgetError("");
  }

  function handleBudgetInput(rawValue: string) {
    if (/[^\d.$,]/.test(rawValue)) {
      setBudgetInput(rawValue);
      setBudgetError("Please enter a valid number.");
      return;
    }
    setBudgetInput(normalizeBudgetInput(rawValue));
    setBudgetError("");
  }

  function handleBudgetFocus() {
    setBudgetInput(normalizeBudgetInput(budgetInput));
  }

  function handleConfirm() {
    const newAmount = parseFloat(budgetInput.replace(/[$,]/g, ""));

    if (isNaN(newAmount) || newAmount <= 0) {
      setBudgetError("Please enter a valid budget amount.");
      return;
    }
    if (newAmount > MAX_BUDGET) {
      setBudgetError("We only accept budget up to $99,999");
      return;
    }

    onConfirm(newAmount);
    onClose();
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} onShow={handleShow}>
      <KeyboardAvoidingView style={styles.modalBackdrop} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={[styles.modal, { paddingBottom: 32 + insets.bottom }]}>
          <View style={styles.modalHandle} />
          <Text style={styles.modalTitle}>Set Your Monthly Budget</Text>

          <View style={styles.inputSection}>
            <Text style={styles.inputLabel}>Enter Your Budget Here</Text>
            <TextInput
              value={budgetInput}
              onChangeText={handleBudgetInput}
              onFocus={handleBudgetFocus}
              placeholder="$0.00"
              placeholderTextColor={Colors.textSecondary}
              keyboardType="decimal-pad"
              returnKeyType="done"
              onSubmitEditing={handleConfirm}
              style={[styles.input, budgetError ? styles.inputError : null]}
              accessibilityLabel="Enter Your Budget Here"
            />
            <Text style={styles.errorMessage} accessibilityLiveRegion="polite">
              {budgetError}
            </Text>
          </View>

          <Pressable
            onPress={handleConfirm}
            style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
            accessibilityRole="button"
          >
            <Text style={styles.buttonText}>Confirm</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalBackdrop: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modal: {
    paddingTop: 32,
    paddingHorizontal: 16,
    backgroundColor: Colors.bgPageSecondary,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    alignItems: "center",
    gap: 24,
  },
  modalHandle: {
    width: 50,
    height: 5,
    backgroundColor: Colors.borderSecondary,
    borderRadius: 2.5,
  },
  modalTitle: {
    color: Colors.textDefault,
    fontFamily: Fonts.quicksandBold,
    fontSize: 24,
    lineHeight: 32,
    textAlign: "center",
  },
  inputSection: {
    width: "100%",
    gap: 8,
  },
  inputLabel: {
    color: Colors.textDefault,
    fontFamily: Fonts.nunitoBold,
    fontSize: 14,
    lineHeight: 16,
  },
  input: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: Colors.borderSecondary,
    borderRadius: 8,
    color: Colors.textDefault,
    fontFamily: Fonts.nunitoMedium,
    fontSize: 16,
  },
  inputError: {
    borderColor: Colors.textDanger,
  },
  errorMessage: {
    minHeight: 18,
    color: Colors.textDanger,
    fontFamily: Fonts.nunitoMedium,
    fontSize: 12,
    lineHeight: 17,
  },
  button: {
    width: "100%",
    padding: 8,
    borderRadius: 8,
    backgroundColor: Colors.brandPrimary,
    boxShadow: Shadows.card,
    alignItems: "center",
  },
  buttonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.97 }],
  },
  buttonText: {
    color: Colors.textOnAction,
    fontFamily: Fonts.quicksandBold,
    fontSize: 18,
    lineHeight: 24,
  },
});
