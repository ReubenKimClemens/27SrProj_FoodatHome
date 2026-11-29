import { Image } from "expo-image";
import { Pressable, StyleSheet } from "react-native";

type Props = {
  onPress: () => void;
};

export default function BackButton({ onPress }: Props) {
  return (
    <Pressable onPress={onPress} style={styles.button} accessibilityRole="button" accessibilityLabel="Back" hitSlop={4}>
      <Image source={require("@/assets/icons/chevron_left.svg")} style={styles.icon} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: -10,
  },
  icon: {
    width: 24,
    height: 24,
  },
});
