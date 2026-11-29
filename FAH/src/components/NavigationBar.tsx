import { Image, type ImageSource } from "expo-image";
import type { BottomTabBarProps } from "expo-router/js-tabs";
import { Pressable, StyleSheet, View } from "react-native";

import { Colors, Shadows } from "@/constants/theme";
import { setNavHeight, setQuickActionsOpen, useQuickActions } from "@/lib/quickActions";

// Outline icons exported from the FaH Design System tab bar. Active tabs tint them green.
const ICONS: Record<string, ImageSource> = {
  index: require("@/assets/icons/tab_home.svg"),
  inventory: require("@/assets/icons/tab_inventory.svg"),
  metrics: require("@/assets/icons/tab_metrics.svg"),
  profile: require("@/assets/icons/tab_profile.svg"),
};

const SCAN_ROUTE = "receipt";

export default function NavigationBar({ state, descriptors, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const { open: quickActionsOpen } = useQuickActions();

  return (
    <View
      style={[
        styles.wrapper,
        { paddingBottom: Math.max(insets.bottom, 16) },
        // Dim around the bar while the menu is open so only the bar stays bright
        quickActionsOpen && { backgroundColor: Colors.scrimOnPage },
      ]}
      onLayout={(e) => setNavHeight(e.nativeEvent.layout.height)}
    >
      <View style={styles.navbar}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const label = options.title ?? route.name;
          const isFocused = state.index === index;

          function onPress() {
            setQuickActionsOpen(false);
            const event = emitter.emit({
              type: "tabPress",
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigateToTab(route.key);
            }
          }

          if (route.name === SCAN_ROUTE) {
            return (
              <View key={route.key} style={styles.tab}>
                <Pressable
                  onPress={() => setQuickActionsOpen(!quickActionsOpen)}
                  style={({ pressed }) => [styles.scanButton, pressed && styles.pressed]}
                  accessibilityRole="button"
                  accessibilityLabel={quickActionsOpen ? "Close quick actions" : "Open quick actions"}
                  accessibilityState={{ expanded: quickActionsOpen }}
                >
                  <Image source={require("@/assets/icons/tab_plus.svg")} style={styles.plusIcon} />
                </Pressable>
              </View>
            );
          }

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              style={styles.tab}
              accessibilityRole="tab"
              accessibilityLabel={label}
              accessibilityState={{ selected: isFocused }}
            >
              {isFocused ? <View style={styles.selection} /> : null}
              <Image
                source={ICONS[route.name]}
                tintColor={isFocused ? Colors.iconBrand : Colors.iconPrimary}
                style={styles.icon}
              />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingTop: 16,
    paddingHorizontal: 18,
    backgroundColor: Colors.bgPagePrimary,
  },
  navbar: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 4,
    paddingHorizontal: 2,
    borderRadius: 999,
    backgroundColor: Colors.bgPageSecondary,
    boxShadow: Shadows.tabBar,
  },
  tab: {
    flex: 1,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
  },
  selection: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 4,
    right: 4,
    borderRadius: 999,
    backgroundColor: Colors.tabSelection,
  },
  icon: {
    width: 25,
    height: 25,
  },
  scanButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.brandButton,
    alignItems: "center",
    justifyContent: "center",
    boxShadow: Shadows.tabPlus,
  },
  plusIcon: {
    width: 37,
    height: 37,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.96 }],
  },
});
