import React from "react";
import { TouchableOpacity, Text, StyleSheet, ViewStyle } from "react-native";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";

export interface GlassTheme {
  // Main glass color
  fill: string;

  // Slightly stronger glass color
  fillStrong: string;

  // Main colored border
  border: string;

  // Ambient glow
  glow: string;
}

interface GlassButtonProps {
  title?: string;
  onPress: () => void;
  style?: ViewStyle;
  theme: GlassTheme;
  icon?: React.ReactNode;
}

export default function GlassButton({
  title,
  onPress,
  style,
  theme,
  icon,
}: GlassButtonProps) {
  return (
    <TouchableOpacity
      activeOpacity={0.82}
      onPress={onPress}
      style={[styles.button, style]}
    >
      {/* ========================================== */}
      {/* OUTER GLASS EDGE */}
      {/* ========================================== */}

      <LinearGradient
        colors={[
          "rgba(255,255,255,0.96)",
          "rgba(255,255,255,0.72)",

          theme.border,

          "rgba(255,255,255,0.72)",
          "rgba(255,255,255,0.96)",
        ]}
        locations={[0, 0.18, 0.5, 0.82, 1]}
        start={{ x: -1, y: 0.5 }}
        end={{ x: 2, y: 0.5 }}
        style={styles.outer}
      >
        {/* ========================================== */}
        {/* INNER GLASS */}
        {/* ========================================== */}

        <BlurView intensity={55} tint="light" style={styles.glass}>
          {/* ====================================== */}
          {/* GLASS COLOR */}
          {/* ====================================== */}

          <LinearGradient
            colors={[
              "rgba(255,255,255,0.32)",
              theme.fill,
              theme.fillStrong,
              theme.fill,
              "rgba(255,255,255,0.32)",
            ]}
            locations={[0, 0.2, 0.5, 0.8, 1]}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={StyleSheet.absoluteFill}
          />

          {/* ====================================== */}
          {/* TOP GLASS REFLECTION */}
          {/* ====================================== */}

          <LinearGradient
            colors={[
              "rgba(255,255,255,0.38)",
              "rgba(255,255,255,0.12)",
              "rgba(255,255,255,0)",
            ]}
            locations={[0, 0.35, 1]}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={styles.highlight}
          />

          {/* ====================================== */}
          {/* CONTENT */}
          {/* ====================================== */}

          {icon ? icon : <Text style={styles.text}>{title}</Text>}
        </BlurView>
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 58,

    /*
     * Full pill.
     * This prevents the corner-radius distortion
     * you were getting previously.
     */
    borderRadius: 999,

    shadowOffset: {
      width: 0,
      height: 7,
    },

    shadowOpacity: 0.28,
    shadowRadius: 18,

    elevation: 8,
  },

  outer: {
    flex: 1,

    borderRadius: 999,

    /*
     * This is the glass border thickness.
     */
    padding: 2.5,

    overflow: "hidden",
  },

  glass: {
    flex: 1,

    borderRadius: 999,

    overflow: "hidden",

    alignItems: "center",
    justifyContent: "center",
  },

  highlight: {
    position: "absolute",

    top: 0,
    left: 0,
    right: 0,

    height: "60%",
  },

  text: {
    color: "#FFFFFF",

    fontSize: 16,
    fontWeight: "700",

    letterSpacing: 0.4,
  },
});
