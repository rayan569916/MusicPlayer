import { Tabs } from "expo-router";

import GlassTabBar from "@/components/GlassTabBar";

export default function AppLayout() {
  return (
    <Tabs
      tabBar={(props) => (
        <GlassTabBar {...props} />
      )}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          title: "Home",
        }}
      />

      <Tabs.Screen
        name="library"
        options={{
          title: "Library",
        }}
      />

      <Tabs.Screen
        name="music-player"
        options={{
          title: "Music",
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
        }}
      />
    </Tabs>
  );
}