import React from "react";

import {
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";

import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";

import Svg, {
  Path,
  Circle,
} from "react-native-svg";

// Lightweight local type to avoid requiring navigation types during typechecking
type BottomTabBarProps = {
  state: { index: number; routes: Array<{ key: string; name: string }> };
  descriptors: Record<string, any>;
  navigation: {
    navigate: (name: string) => void;
    emit: (...args: any[]) => any;
  };
};

import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { useTheme } from "@/context/ThemeContext";


// ============================================================
// DIMENSIONS
// ============================================================

const BAR_HEIGHT = 82;

const BAR_RADIUS = 41;

const ACTIVE_SIZE = 68;

const ICON_SIZE = 24;

const HORIZONTAL_MARGIN = 16;

const BOTTOM_MARGIN = 12;

const INNER_PADDING = 7;


// ============================================================
// NAVIGATION COLORS
// ============================================================

const NAV_COLORS = {
  active: "#D9FF55",

  activeIcon: "#171A0D",

  darkInactive:
    "rgba(245,245,250,0.82)",

  lightInactive:
    "rgba(55,48,65,0.72)",

  glow: "#D9FF55",
};


// ============================================================
// ICON PROPS
// ============================================================

interface IconProps {
  size?: number;
  color?: string;
  strokeWidth?: number;
}


// ============================================================
// HOME ICON
// ============================================================

function HomeIcon({
  size = ICON_SIZE,
  color = NAV_COLORS.darkInactive,
  strokeWidth = 1.9,
}: IconProps) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
    >
      <Path
        d="M3 12L5 10L12 3L19 10L21 12"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <Path
        d="M5 10V20C5 20.55 5.45 21 6 21H9V15H15V21H18C18.55 21 19 20.55 19 20V10"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}


// ============================================================
// LIBRARY ICON
// ============================================================

function LibraryIcon({
  size = ICON_SIZE,
  color = NAV_COLORS.darkInactive,
  strokeWidth = 1.8,
}: IconProps) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
    >
      <Path
        d="M7 4H17C18.1 4 19 4.9 19 6V18C19 19.1 18.1 20 17 20H7C5.9 20 5 19.1 5 18V6C5 4.9 5.9 4 7 4Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <Path
        d="M8.5 2.5H15.5"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />

      <Path
        d="M9 8H15"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />

      <Path
        d="M9 12H15"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />

      <Path
        d="M9 16H12"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </Svg>
  );
}


// ============================================================
// MUSIC PLAYER ICON
// ============================================================

function MusicIcon({
  size = ICON_SIZE,
  color = NAV_COLORS.darkInactive,
  strokeWidth = 1.8,
}: IconProps) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
    >
      <Path
        d="M9 18V6L18 4V16"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <Path
        d="M9 18C9 19.657 7.657 21 6 21C4.343 21 3 19.657 3 18C3 16.343 4.343 15 6 15C7.657 15 9 16.343 9 18Z"
        stroke={color}
        strokeWidth={strokeWidth}
      />

      <Path
        d="M18 16C18 17.657 16.657 19 15 19C13.343 19 12 17.657 12 16C12 14.343 13.343 13 15 13C16.657 13 18 14.343 18 16Z"
        stroke={color}
        strokeWidth={strokeWidth}
      />
    </Svg>
  );
}


// ============================================================
// PROFILE ICON
// ============================================================

function ProfileIcon({
  size = ICON_SIZE,
  color = NAV_COLORS.darkInactive,
  strokeWidth = 1.8,
}: IconProps) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
    >
      <Circle
        cx="12"
        cy="8"
        r="4"
        stroke={color}
        strokeWidth={strokeWidth}
      />

      <Path
        d="M4 21C4.8 16.9 7.6 14 12 14C16.4 14 19.2 16.9 20 21"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </Svg>
  );
}


// ============================================================
// SETTINGS ICON
// ============================================================

function SettingsIcon({
  size = ICON_SIZE,
  color = NAV_COLORS.darkInactive,
  strokeWidth = 1.7,
}: IconProps) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
    >
      <Path
        d="M12 8.5C13.933 8.5 15.5 10.067 15.5 12C15.5 13.933 13.933 15.5 12 15.5C10.067 15.5 8.5 13.933 8.5 12C8.5 10.067 10.067 8.5 12 8.5Z"
        stroke={color}
        strokeWidth={strokeWidth}
      />

      <Path
        d="M19.4 15C19.55 15.27 19.72 15.53 19.92 15.78L18.18 18.18C17.73 17.91 17.24 17.68 16.72 17.51C16.2 17.34 15.67 17.22 15.14 17.16L14.72 20H9.28L8.86 17.16C8.33 17.22 7.8 17.34 7.28 17.51C6.76 17.68 6.27 17.91 5.82 18.18L4.08 15.78C4.28 15.53 4.45 15.27 4.6 15C4.75 14.73 4.88 14.44 4.98 14.14L2.5 12.5L4.08 9.82L6.8 10.72C7.22 10.28 7.7 9.91 8.23 9.61L7.82 6.72L10.9 5.82L12 8.5L15.1 5.82L18.18 6.72L17.77 9.61C18.3 9.91 18.78 10.28 19.2 10.72L21.92 9.82L23.5 12.5L21.02 14.14C21.12 14.44 21.25 14.73 21.4 15"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}


// ============================================================
// ICON MAPPING
// ============================================================

function getIcon(
  routeName: string,
  color: string,
) {
  switch (routeName) {

    case "dashboard":
    case "home":
      return (
        <HomeIcon
          size={ICON_SIZE}
          color={color}
        />
      );

    case "library":
      return (
        <LibraryIcon
          size={ICON_SIZE}
          color={color}
        />
      );

    case "music-player":
      return (
        <MusicIcon
          size={ICON_SIZE}
          color={color}
        />
      );

    case "profile":
      return (
        <ProfileIcon
          size={ICON_SIZE}
          color={color}
        />
      );

    case "settings":
      return (
        <SettingsIcon
          size={ICON_SIZE}
          color={color}
        />
      );

    default:
      return (
        <HomeIcon
          size={ICON_SIZE}
          color={color}
        />
      );
  }
}


// ============================================================
// TAB ITEM
// ============================================================

interface TabItemProps {
  route: any;
  isFocused: boolean;
  onPress: () => void;
  theme: any;
}


function TabItem({
  route,
  isFocused,
  onPress,
  theme,
}: TabItemProps) {

  const pressed =
    useSharedValue(0);

  const pressStyle =
    useAnimatedStyle(() => {
      return {
        transform: [
          {
            scale:
              1 -
              pressed.value * 0.04,
          },
        ],
      };
    });


  const handlePressIn = () => {
    pressed.value =
      withTiming(1, {
        duration: 90,
      });
  };


  const handlePressOut = () => {
    pressed.value =
      withTiming(0, {
        duration: 180,
      });
  };


  const iconColor = isFocused
    ? NAV_COLORS.activeIcon
    : theme.mode === "dark"
      ? NAV_COLORS.darkInactive
      : NAV_COLORS.lightInactive;


  return (
    <Pressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={styles.tabItem}
    >

      <Animated.View
        style={[
          styles.iconHolder,
          pressStyle,
        ]}
      >

        {getIcon(
          route.name,
          iconColor
        )}

      </Animated.View>

    </Pressable>
  );
}


// ============================================================
// MAIN TAB BAR
// ============================================================

export default function GlassTabBar({
  state,
  descriptors,
  navigation,
}: BottomTabBarProps) {

  const { theme } =
    useTheme();


  const {
    width: screenWidth,
  } = useWindowDimensions();


  // ==========================================================
  // DIMENSIONS
  // ==========================================================

  const barWidth =
    screenWidth -
    HORIZONTAL_MARGIN * 2;


  const contentWidth =
    barWidth -
    INNER_PADDING * 2;


  const tabWidth =
    contentWidth /
    state.routes.length;


  // ==========================================================
  // ACTIVE POSITION
  //
  // IMPORTANT:
  // This is relative to itemsContainer,
  // not the outer wrapper.
  // ==========================================================

  const activeLeft =
    tabWidth *
      state.index +
    (tabWidth -
      ACTIVE_SIZE) /
      2;


  // ==========================================================
  // ACTIVE X ANIMATION
  // ==========================================================

  const activeX =
    useSharedValue(
      activeLeft
    );


  React.useEffect(() => {

    activeX.value =
      withSpring(
        activeLeft,
        {
          damping: 21,
          stiffness: 180,
          mass: 0.8,
          overshootClamping: false,
        }
      );

  }, [
    activeLeft,
  ]);


  const activeAnimatedStyle =
    useAnimatedStyle(() => {

      return {
        transform: [
          {
            translateX:
              activeX.value,
          },
        ],
      };

    });


  // ==========================================================
  // CURRENT ACTIVE ROUTE
  // ==========================================================

  const activeRoute =
    state.routes[
      state.index
    ];


  return (
    <View
      pointerEvents="box-none"
      style={styles.wrapper}
    >

      {/* ==================================================== */}
      {/* GLASS BACKGROUND                                     */}
      {/* ==================================================== */}

      <View
        pointerEvents="none"
        style={[
          styles.backgroundContainer,
          {
            backgroundColor:
              theme.glass.background,

            borderColor:
              theme.glass.border,
          },
        ]}
      >

        {/* ================================================== */}
        {/* BLUR */}
        {/* ================================================== */}

        <BlurView
          intensity={30}
          tint={
            theme.mode === "dark"
              ? "dark"
              : "light"
          }
          style={styles.blur}
        >

          {/* ================================================ */}
          {/* BASE GLASS */}
          {/* ================================================ */}

          <LinearGradient
            colors={
              theme.mode === "dark"
                ? [
                    "rgba(46,38,58,0.52)",
                    "rgba(12,10,18,0.88)",
                  ]
                : [
                    "rgba(255,255,255,0.86)",
                    "rgba(238,235,247,0.76)",
                  ]
            }
            start={{
              x: 0,
              y: 0,
            }}
            end={{
              x: 1,
              y: 1,
            }}
            style={
              StyleSheet.absoluteFill
            }
          />

          {/* ================================================ */}
          {/* TOP REFLECTION */}
          {/* ================================================ */}

          <LinearGradient
            colors={[
              "transparent",
              "rgba(255,255,255,0.16)",
              "rgba(255,255,255,0.28)",
              "rgba(255,255,255,0.16)",
              "transparent",
            ]}
            locations={[
              0,
              0.28,
              0.5,
              0.72,
              1,
            ]}
            start={{
              x: 0,
              y: 0,
            }}
            end={{
              x: 1,
              y: 0,
            }}
            style={
              styles.topReflection
            }
          />

        </BlurView>


        {/* ================================================ */}
        {/* BORDER */}
        {/* ================================================ */}

        <View
          pointerEvents="none"
          style={[
            styles.border,
            {
              borderColor:
                theme.glass.border,
            },
          ]}
        />

      </View>


      {/* ==================================================== */}
      {/* TAB CONTENT AREA                                     */}
      {/* ==================================================== */}

      <View
        style={styles.itemsContainer}
      >

        {/* ================================================== */}
        {/* ACTIVE GLOW                                        */}
        {/* ================================================== */}

        <Animated.View
          pointerEvents="none"
          style={[
            styles.activeGlow,
            activeAnimatedStyle,
          ]}
        />


        {/* ================================================== */}
        {/* ACTIVE CIRCLE                                      */}
        {/* ================================================== */}

        <Animated.View
          pointerEvents="none"
          style={[
            styles.activeCircle,
            activeAnimatedStyle,
          ]}
        >

          {/* ================================================ */}
          {/* INNER LIGHT                                      */}
          {/* ================================================ */}

          <View
            pointerEvents="none"
            style={
              styles.activeInnerGlow
            }
          />


          {/* ================================================ */}
          {/* TOP REFLECTION                                   */}
          {/* ================================================ */}

          <LinearGradient
            pointerEvents="none"
            colors={[
              "rgba(255,255,255,0.55)",
              "rgba(255,255,255,0.12)",
              "transparent",
            ]}
            locations={[
              0,
              0.35,
              1,
            ]}
            start={{
              x: 0.5,
              y: 0,
            }}
            end={{
              x: 0.5,
              y: 1,
            }}
            style={
              styles.activeHighlight
            }
          />


          {/* ================================================ */}
          {/* ACTIVE ICON                                      */}
          {/* ================================================ */}

          <View
            style={
              styles.activeIcon
            }
          >
            {activeRoute &&
              getIcon(
                activeRoute.name,
                NAV_COLORS.activeIcon
              )}
          </View>

        </Animated.View>


        {/* ================================================== */}
        {/* TABS                                               */}
        {/* ================================================== */}

        {state.routes.map((route: any, index: number) => {

            const {
              options,
            } =
              descriptors[
                route.key
              ];


            const isFocused =
              state.index ===
              index;


            const onPress =
              () => {

                const event =
                  navigation.emit(
                    {
                      type:
                        "tabPress",

                      target:
                        route.key,

                      canPreventDefault:
                        true,
                    }
                  );


                if (
                  !isFocused &&
                  !event.defaultPrevented
                ) {
                  navigation.navigate(
                    route.name
                  );
                }
              };


            return (
              <TabItem
                key={
                  route.key
                }
                route={
                  route
                }
                isFocused={
                  isFocused
                }
                onPress={
                  onPress
                }
                theme={
                  theme
                }
              />
            );
          }
        )}

      </View>

    </View>
  );
}


// ============================================================
// STYLES
// ============================================================

const styles =
  StyleSheet.create({

    // ========================================================
    // OUTER WRAPPER
    // ========================================================

    wrapper: {
      position:
        "absolute",

      left:
        HORIZONTAL_MARGIN,

      right:
        HORIZONTAL_MARGIN,

      bottom:
        BOTTOM_MARGIN,

      height:
        BAR_HEIGHT,

      zIndex:
        1000,

      overflow:
        "visible",
    },


    // ========================================================
    // GLASS CONTAINER
    // ========================================================

    backgroundContainer: {
      ...StyleSheet.absoluteFill,

      borderRadius:
        BAR_RADIUS,

      borderWidth:
        1,

      overflow:
        "hidden",
    },


    // ========================================================
    // BLUR
    // ========================================================

    blur: {
      ...StyleSheet.absoluteFill,

      borderRadius:
        BAR_RADIUS,

      overflow:
        "hidden",
    },


    // ========================================================
    // BORDER
    // ========================================================

    border: {
      ...StyleSheet.absoluteFill,

      borderRadius:
        BAR_RADIUS,

      borderWidth:
        1,
    },


    // ========================================================
    // TOP REFLECTION
    // ========================================================

    topReflection: {
      position:
        "absolute",

      top:
        0,

      left:
        "8%",

      right:
        "8%",

      height:
        1,
    },


    // ========================================================
    // ITEMS CONTAINER
    //
    // THIS IS THE COORDINATE SYSTEM FOR:
    //
    // 1. Active circle
    // 2. Active glow
    // 3. Tabs
    //
    // Therefore the highlight can NEVER drift.
    // ========================================================

    itemsContainer: {
      position:
        "absolute",

      left:
        INNER_PADDING,

      right:
        INNER_PADDING,

      top:
        0,

      bottom:
        0,

      flexDirection:
        "row",

      alignItems:
        "center",

      overflow:
        "visible",

      zIndex:
        10,
    },


    // ========================================================
    // TAB ITEM
    // ========================================================

    tabItem: {
      flex: 1,

      height:
        BAR_HEIGHT,

      alignItems:
        "center",

      justifyContent:
        "center",

      overflow:
        "visible",

      zIndex:
        20,
    },


    // ========================================================
    // ICON HOLDER
    // ========================================================

    iconHolder: {
      width:
        ICON_SIZE,

      height:
        ICON_SIZE,

      alignItems:
        "center",

      justifyContent:
        "center",

      zIndex:
        30,
    },


    // ========================================================
    // ACTIVE GLOW
    // ========================================================

    activeGlow: {
      position:
        "absolute",

      top:
        (BAR_HEIGHT -
          ACTIVE_SIZE) /
        2,

      left:
        0,

      width:
        ACTIVE_SIZE,

      height:
        ACTIVE_SIZE,

      borderRadius:
        ACTIVE_SIZE / 2,

      backgroundColor:
        NAV_COLORS.glow,

      opacity:
        0.28,

      shadowColor:
        NAV_COLORS.glow,

      shadowOffset: {
        width: 0,
        height: 0,
      },

      shadowOpacity:
        0.95,

      shadowRadius:
        24,

      elevation:
        16,

      zIndex:
        1,
    },


    // ========================================================
    // ACTIVE CIRCLE
    // ========================================================

    activeCircle: {
      position:
        "absolute",

      top:
        (BAR_HEIGHT -
          ACTIVE_SIZE) /
        2,

      left:
        0,

      width:
        ACTIVE_SIZE,

      height:
        ACTIVE_SIZE,

      borderRadius:
        ACTIVE_SIZE / 2,

      backgroundColor:
        NAV_COLORS.active,

      alignItems:
        "center",

      justifyContent:
        "center",

      borderWidth:
        1,

      borderColor:
        "rgba(255,255,255,0.52)",

      shadowColor:
        NAV_COLORS.glow,

      shadowOffset: {
        width: 0,
        height: 3,
      },

      shadowOpacity:
        0.75,

      shadowRadius:
        20,

      elevation:
        14,

      overflow:
        "hidden",

      zIndex:
        5,
    },


    // ========================================================
    // ACTIVE INNER GLOW
    // ========================================================

    activeInnerGlow: {
      position:
        "absolute",

      width:
        50,

      height:
        50,

      borderRadius:
        25,

      backgroundColor:
        "rgba(255,255,255,0.12)",

      opacity:
        0.9,
    },


    // ========================================================
    // ACTIVE HIGHLIGHT
    // ========================================================

    activeHighlight: {
      position:
        "absolute",

      top:
        0,

      left:
        5,

      right:
        5,

      height:
        31,

      borderRadius:
        999,
    },


    // ========================================================
    // ACTIVE ICON
    // ========================================================

    activeIcon: {
      width:
        ICON_SIZE,

      height:
        ICON_SIZE,

      alignItems:
        "center",

      justifyContent:
        "center",

      zIndex:
        20,
    },
  });