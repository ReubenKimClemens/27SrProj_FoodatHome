import { StyleSheet, Text, View } from "react-native";

import { Colors, Fonts } from "@/constants/theme";

type Props = {
  title: string;
};

export default function PageHeader({ title }: Props) {
  return (
    <View style={styles.header}>
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: 16,
  },
  title: {
    color: Colors.textDefault,
    fontFamily: Fonts.quicksandBold,
    fontSize: 24,
    lineHeight: 32,
    textTransform: "capitalize",
  },
});
