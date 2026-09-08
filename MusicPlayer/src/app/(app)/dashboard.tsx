import React from "react";
import { View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function DashboardScreen() {
  return (
    <SafeAreaView className="flex-1 bg-slate-950">
      <View className="flex-1 px-6 pt-6">
        <Text className="text-white text-3xl font-black">
          Dashboard
        </Text>

        <Text className="text-slate-400 mt-2">
          Welcome to your cargo and logistics dashboard.
        </Text>
      </View>
    </SafeAreaView>
  );
}