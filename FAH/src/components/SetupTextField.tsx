import { useState } from "react";
import { StyleSheet, Text, TextInput, View, type TextInputProps } from "react-native";

import { Colors, Fonts } from "@/constants/theme";

type Props = Omit<TextInputProps, "style"> & {
  label: string;
  error?: string;
};

// Input field from the Figma design system: label above, 48 tall, 16 corners
export default function SetupTextField({ label, error, onFocus, onBlur, ...inputProps }: Props) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        {...inputProps}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        placeholderTextColor={Colors.textFaint}
        accessibilityLabel={label}
        style={[styles.input, focused && styles.inputFocused, error ? styles.inputError : null]}
      />
      {error ? (
        <Text style={styles.error} accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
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
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.textFaint,
    backgroundColor: Colors.bgPageSecondary,
    fontFamily: Fonts.nunitoMedium,
    fontSize: 16,
    color: Colors.textPrimary,
  },
  inputFocused: {
    borderWidth: 2,
    borderColor: Colors.borderFocus,
  },
  inputError: {
    borderColor: Colors.errorText,
  },
  error: {
    fontFamily: Fonts.nunitoMedium,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.errorText,
  },
});
