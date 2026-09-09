import { Tabs } from "expo-router";

import GlassTabBar from "@/components/GlassTabBar";
import {
  useEffect,
} from "react";

import {
  usePlaybackStore,
} from "@/store/playback.store";

export default function AppLayout() {
  const initializePlayback =
    usePlaybackStore(
      (state) => state.initialize,
    );

  useEffect(() => {
    const unsubscribe =
      initializePlayback();

    return unsubscribe;
  }, [initializePlayback]);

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