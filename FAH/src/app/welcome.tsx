import { Image } from "expo-image";
import { router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import PillButton from "@/components/PillButton";
import { Colors, Fonts } from "@/constants/theme";

export default function WelcomeScreen() {
  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.content}>
        <Image
          source={require("@/assets/images/welcome-hero.png")}
          style={styles.hero}
          contentFit="contain"
          accessibilityLabel="Food at Home logo with food icons"
        />

        <View style={styles.text}>
          <Text style={styles.title} accessibilityRole="header">
            Make home food{"\n"}feel easy.
          </Text>
          <Text style={styles.subtitle}>Become more mindful of grocery spending through small easy steps.</Text>
        </View>
      </View>

      <View style={styles.footer}>
        <PillButton label="Get started" onPress={() => router.push("/login")} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.bgPage,
    paddingHorizontal: 24,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 48,
  },
  hero: {
    width: "100%",
    maxWidth: 345,
    aspectRatio: 1168 / 1035,
  },
  text: {
    gap: 8,
  },
  title: {
    fontFamily: Fonts.quicksandBold,
    fontSize: 34,
    lineHeight: 40,
    color: Colors.textPrimary,
    textAlign: "center",
  },
  subtitle: {
    fontFamily: Fonts.nunitoMedium,
    fontSize: 18,
    lineHeight: 28,
    color: Colors.textMuted,
    textAlign: "center",
  },
  footer: {
    paddingBottom: 16,
  },
});
