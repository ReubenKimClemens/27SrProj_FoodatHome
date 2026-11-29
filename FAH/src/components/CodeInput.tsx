import { useRef, useState, type ComponentRef } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { Colors, Fonts } from "@/constants/theme";

type Props = {
  value: string;
  onChange: (code: string) => void;
  length?: number;
};

// Six boxes drawn over one hidden text field, so typing, pasting and
// the phone's "fill code from Messages" all work like a normal input
export default function CodeInput({ value, onChange, length = 6 }: Props) {
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(true);
  const activeIndex = Math.min(value.length, length - 1);

  return (
    <Pressable onPress={() => inputRef.current?.focus()} style={styles.boxes} accessibilityLabel="Verification code">
      {Array.from({ length }, (_, i) => {
        const digit = value[i];
        const isActive = focused && i === activeIndex && value.length < length;
        return (
          <View key={i} style={[styles.box, isActive && styles.boxActive]}>
            {digit ? <Text style={styles.digit}>{digit}</Text> : isActive ? <View style={styles.caret} /> : null}
          </View>
        );
      })}
      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={(text) => onChange(text.replace(/\D/g, "").slice(0, length))}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        maxLength={length}
        autoFocus
        caretHidden
        style={styles.hiddenInput}
        accessibilityLabel="Verification code"
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  boxes: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
  box: {
    width: 48,
    height: 56,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.textFaint,
    backgroundColor: Colors.bgPageSecondary,
    alignItems: "center",
    justifyContent: "center",
  },
  boxActive: {
    borderWidth: 2,
    borderColor: Colors.borderFocus,
  },
  digit: {
    fontFamily: Fonts.quicksandBold,
    fontSize: 20,
    lineHeight: 26,
    color: Colors.textPrimary,
  },
  caret: {
    width: 2,
    height: 24,
    backgroundColor: Colors.borderFocus,
  },
  hiddenInput: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    opacity: 0,
  },
});
