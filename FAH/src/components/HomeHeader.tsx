import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Colors, Fonts, Shadows, Typography } from "@/constants/theme";

type Props = {
  userName: string | null;
  tip: string;
  onPressBell?: () => void;
};

function timeGreeting() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return "Good morning";
  if (hour >= 12 && hour < 17) return "Good afternoon";
  if (hour >= 17 && hour < 21) return "Good evening";
  return "Good night";
}

export default function HomeHeader({ userName, tip, onPressBell }: Props) {
  const insets = useSafeAreaInsets();
  const greeting = timeGreeting();

  return (
    <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
      <View style={styles.topRow}>
        <View style={styles.greeting}>
          {/* Without a name the title already says the greeting */}
          {userName ? <Text style={styles.eyebrow}>{greeting}!</Text> : null}
          <Text style={styles.title} accessibilityRole="header">
            {userName ? `${greeting}, ${userName}!` : `${greeting}!`}
          </Text>
        </View>
        <Pressable
          onPress={onPressBell}
          style={styles.bell}
          accessibilityRole="button"
          accessibilityLabel="Notifications"
          hitSlop={8}
        >
          <Feather name="bell" size={20} color={Colors.textPrimary} />
        </Pressable>
      </View>

      <View style={styles.tipRow}>
        <View style={styles.tipText}>
          <View style={styles.tipLabelRow}>
            <MaterialCommunityIcons name="lightbulb-outline" size={16} color={Colors.brandTintText} />
            <Text style={styles.tipLabel}>Tomi’s tip</Text>
          </View>
          <Text style={styles.tip}>{tip}</Text>
        </View>
        <Image
          source={require("@/assets/images/tomi.png")}
          style={styles.mascot}
          contentFit="contain"
          accessibilityLabel="Tomi the tomato holding groceries"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: Colors.homeHeaderBg,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    gap: 12,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  greeting: {
    flex: 1,
    gap: 4,
  },
  eyebrow: {
    ...Typography.bodySmBold,
    color: Colors.textSecondary,
  },
  title: {
    ...Typography.titleLg,
    color: Colors.textPrimary,
  },
  bell: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.bgPageSecondary,
    alignItems: "center",
    justifyContent: "center",
    boxShadow: Shadows.card,
  },
  tipRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 12,
  },
  tipText: {
    flex: 1,
    gap: 6,
    paddingBottom: 8,
  },
  tipLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  tipLabel: {
    fontFamily: Fonts.nunitoBold,
    fontSize: 14,
    lineHeight: 18,
    color: Colors.brandTintText,
  },
  tip: {
    ...Typography.bodyMd,
    color: Colors.textPrimary,
  },
  mascot: {
    width: 96,
    height: 70,
  },
});
