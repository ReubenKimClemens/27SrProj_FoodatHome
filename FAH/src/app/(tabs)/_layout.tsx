import { Tabs } from "expo-router/js-tabs";
import { View } from "react-native";

import NavigationBar from "@/components/NavigationBar";
import QuickActionsMenu from "@/components/QuickActionsMenu";
import { Colors } from "@/constants/theme";

export default function TabLayout() {
  return (
    <View style={{ flex: 1 }}>
      <Tabs
        tabBar={(props) => <NavigationBar {...props} />}
        screenOptions={{
          headerShown: false,
          sceneStyle: { backgroundColor: Colors.bgPagePrimary },
        }}
      >
        <Tabs.Screen name="index" options={{ title: "Home" }} />
        <Tabs.Screen name="inventory" options={{ title: "Inventory" }} />
        {/* The "+" opens the quick actions menu instead of this screen */}
        <Tabs.Screen name="receipt" options={{ title: "Receipt" }} />
        <Tabs.Screen name="metrics" options={{ title: "Metrics" }} />
        <Tabs.Screen name="profile" options={{ title: "Profile" }} />
      </Tabs>
      <QuickActionsMenu />
    </View>
  );
}
