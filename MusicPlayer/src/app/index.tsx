import React, { useState, useEffect, useRef } from "react";
import {
  Text,
  TouchableOpacity,
  View,
  Dimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import Animated, {
  useSharedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  interpolate,
  Extrapolate,
  SharedValue,
} from "react-native-reanimated";
import GlassButton from "@/components/GlassButton";
import Svg, { Path } from "react-native-svg";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

interface ArrowProps {
  size?: number;
  color?: string;
  strokeWidth?: number;
}

const GLASS_THEMES = {
  pink: {
    fill: "rgba(255,105,170,0.28)",
    fillStrong: "rgba(255,65,145,0.38)",
    border: "rgba(255,105,175,0.58)",
    glow: "#ff5c9d",
  },

  orange: {
    fill: "rgba(255,140,45,0.28)",
    fillStrong: "rgba(255,90,20,0.38)",
    border: "rgba(255,145,55,0.60)",
    glow: "#ff7a25",
  },

  cool: {
    fill: "rgba(75,150,255,0.24)",
    fillStrong: "rgba(90,105,220,0.34)",
    border: "rgba(100,170,255,0.55)",
    glow: "#5c9cff",
  },

  sunset: {
    fill: "rgba(255,105,55,0.27)",
    fillStrong: "rgba(235,65,35,0.38)",
    border: "rgba(255,125,65,0.58)",
    glow: "#ff7040",
  },
};
const SLIDES = [
  {
    title: "Music Player 1",
    description:
      "Welcome to Music Player. Listen to over 500,000 independent legal tracks completely free.",
    image: require("@/assets/images/onboarding-page/1.png"),
    glassTheme: GLASS_THEMES.pink,
  },

  {
    title: "Music Player 2",
    description:
      "Welcome to Music Player. Save media direct to sandboxed hardware storage.",
    image: require("@/assets/images/onboarding-page/2.png"),
    glassTheme: GLASS_THEMES.orange,
  },

  {
    title: "Music Player 3",
    description:
      "Welcome to Music Player. 95% of your listening history stays fully private.",
    image: require("@/assets/images/onboarding-page/3.png"),
    glassTheme: GLASS_THEMES.cool,
  },

  {
    title: "Music Player 4",
    description:
      "Welcome to Music Player. Click continue to build your personalized audio dashboard layout.",
    image: require("@/assets/images/onboarding-page/4.png"),
    glassTheme: GLASS_THEMES.sunset,
  },
];

const SlideItem = ({
  slide,
  index,
  scrollX,
}: {
  slide: (typeof SLIDES)[0];
  index: number;
  scrollX: SharedValue<number>;
}) => {
  const animatedTextProps = useAnimatedStyle(() => {
    const inputRange = [
      (index - 1) * SCREEN_WIDTH,
      index * SCREEN_WIDTH,
      (index + 1) * SCREEN_WIDTH,
    ];
    const opacity = interpolate(
      scrollX.value,
      inputRange,
      [0, 1, 0],
      Extrapolate.CLAMP,
    );
    const translateY = interpolate(
      scrollX.value,
      inputRange,
      [40, 0, -40],
      Extrapolate.CLAMP,
    );
    return { opacity, transform: [{ translateY }] };
  });

  return (
    <View style={{ width: SCREEN_WIDTH }} className="flex-1">
      <Animated.Image
        source={slide.image}
        resizeMode="cover"
        className="absolute w-full h-full"
      />
      <View className="absolute w-full h-full bg-black/20" />
      <SafeAreaView className="flex-1 justify-center p-8">
        <Animated.View style={animatedTextProps} className="max-w-sm mt-20">
          <Text className="text-5xl font-black text-white tracking-wider mb-4 leading-none">
            {slide.title}
          </Text>
          <Text className="text-slate-300 font-medium text-lg leading-relaxed">
            {slide.description}
          </Text>
        </Animated.View>
      </SafeAreaView>
    </View>
  );
};

function ArrowRight({
  size = 30,
  color = "#FFFFFF",
  strokeWidth = 2.8,
}: ArrowProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path
        d="M6 16H26"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />

      <Path
        d="M18 8L26 16L18 24"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function ArrowLeft({
  size = 22,
  color = "#FFFFFF",
  strokeWidth = 2.8,
}: ArrowProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path
        d="M26 16H6"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />

      <Path
        d="M14 8L6 16L14 24"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export default function SmoothLandingScreen() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  const scrollX = useSharedValue(0);
  const flatListRef = useRef<Animated.FlatList<any>>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // FIXED: Removed conflicting onMomentumScrollEnd from inside the handler definition block
  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollX.value = event.contentOffset.x;
    },
  });

  // FIXED: Placed index sync handler into a standard JS callback event framework
  const handleMomentumScrollEnd = (
    event: NativeSyntheticEvent<NativeScrollEvent>,
  ) => {
    const index = Math.round(event.nativeEvent.contentOffset.x / SCREEN_WIDTH);
    setCurrentIndex(index);
  };

  const startTimer = () => {
    stopTimer();
    timerRef.current = setInterval(() => {
      setCurrentIndex((prev) => {
        const next = prev === SLIDES.length - 1 ? prev : prev + 1;
        flatListRef.current?.scrollToIndex({ index: next, animated: true });
        return next;
      });
    }, 2500);
  };

  const stopTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
  };

  useEffect(() => {
    startTimer();
    return () => stopTimer();
  }, []);

  const navigateTo = (index: number) => {
    stopTimer();
    setCurrentIndex(index);
    flatListRef.current?.scrollToIndex({ index, animated: true });
    startTimer();
  };

  const handleSkip = () => {
    stopTimer();
    setCurrentIndex(SLIDES.length - 1);
    flatListRef.current?.scrollToIndex({
      index: SLIDES.length - 1,
      animated: true,
    });
  };

  if (isCompleted) {
    return (
      <View className="flex-1 justify-center items-center bg-slate-950 p-6">
        <Text className="text-emerald-400 font-black text-3xl">
          🏠 Dashboard Unlocked
        </Text>
      </View>
    );
  }

  const isLastSlide = currentIndex === SLIDES.length - 1;

  return (
    <GestureHandlerRootView className="flex-1 bg-slate-950">
      <View className="flex-1 relative">
        <Animated.FlatList
          ref={flatListRef}
          data={SLIDES}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={scrollHandler}
          onMomentumScrollEnd={handleMomentumScrollEnd} // FIXED: Passed cleanly at component property configuration level
          scrollEventThrottle={16}
          onScrollBeginDrag={stopTimer}
          renderItem={({ item, index }) => (
            <SlideItem slide={item} index={index} scrollX={scrollX} />
          )}
          keyExtractor={(_, index) => index.toString()}
        />

        {/* Floating Controls Layer */}
        <View className="absolute top-0 left-0 right-0 bottom-0 pointer-events-box-none justify-between p-6">
          <SafeAreaView
            edges={["top"]}
            className="flex-row justify-between items-center w-full h-12"
          >
            <View className="flex-row gap-x-2">
              {SLIDES.map((_, index) => {
                const dotStyle = useAnimatedStyle(() => {
                  const inputRange = [
                    (index - 1) * SCREEN_WIDTH,
                    index * SCREEN_WIDTH,
                    (index + 1) * SCREEN_WIDTH,
                  ];
                  const width = interpolate(
                    scrollX.value,
                    inputRange,
                    [8, 24, 8],
                    Extrapolate.CLAMP,
                  );
                  const opacity = interpolate(
                    scrollX.value,
                    inputRange,
                    [0.4, 1, 0.4],
                    Extrapolate.CLAMP,
                  );
                  return { width, opacity };
                });

                return (
                  <Animated.View
                    key={index}
                    style={dotStyle}
                    className="h-2 rounded-full bg-emerald-500"
                  />
                );
              })}
            </View>

            {!isLastSlide && (
              <TouchableOpacity
                onPress={handleSkip}
                className="px-4 py-2 bg-slate-900/60 rounded-full border border-slate-800"
              >
                <Text className="text-slate-300 font-bold text-xs tracking-wider uppercase">
                  Skip
                </Text>
              </TouchableOpacity>
            )}
          </SafeAreaView>

          <SafeAreaView edges={["bottom"]} className="w-full mb-4">
            {isLastSlide ? (
              <GlassButton
                title="Continue to App"
                onPress={() => setIsCompleted(true)}
                theme={SLIDES[currentIndex].glassTheme}
                style={{
                  width: "100%",
                }}
              />
            ) : (
              <View className="flex-row justify-between items-center w-full">
                <TouchableOpacity
                  onPress={() => navigateTo(currentIndex - 1)}
                  disabled={currentIndex === 0}
                  className={currentIndex === 0 ? "opacity-0" : ""}
                >
                  <View
                    style={{
                      width: 100,
                      height: 56,
                      borderRadius: 999,
                      overflow: "hidden",

                      shadowColor: "#000000",
                      shadowOffset: {
                        width: 0,
                        height: 6,
                      },
                      shadowOpacity: 0.18,
                      shadowRadius: 14,

                      elevation: 6,
                    }}
                  >
                    {/* Outer glass border */}
                    <LinearGradient
                      colors={[
                        "rgba(255,255,255,0.95)",
                        "rgba(255,255,255,0.60)",
                        "rgba(255,255,255,0.30)",
                        "rgba(255,255,255,0.60)",
                        "rgba(255,255,255,0.95)",
                      ]}
                      locations={[0, 0.18, 0.5, 0.82, 1]}
                      start={{ x: 0, y: 0.5 }}
                      end={{ x: 1, y: 0.5 }}
                      style={{
                        flex: 1,
                        padding: 2.5,
                        borderRadius: 999,
                      }}
                    >
                      {/* Frosted glass */}
                      <BlurView
                        intensity={5}
                        tint="light"
                        style={{
                          flex: 1,
                          borderRadius: 999,
                          overflow: "hidden",

                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        {/* Neutral glass surface */}
                        <LinearGradient
                          colors={[
                            "rgba(255,255,255,0.22)",
                            "rgba(255,255,255,0.10)",
                            "rgba(255,255,255,0.16)",
                            "rgba(255,255,255,0.10)",
                            "rgba(255,255,255,0.22)",
                          ]}
                          locations={[0, 0.2, 0.5, 0.8, 1]}
                          start={{ x: 0, y: 0.5 }}
                          end={{ x: 1, y: 0.5 }}
                          style={{
                            position: "absolute",
                            left: 0,
                            right: 0,
                            top: 0,
                            bottom: 0,
                          }}
                        />

                        {/* Top glass reflection */}
                        <LinearGradient
                          colors={[
                            "rgba(255,255,255,0.32)",
                            "rgba(255,255,255,0.10)",
                            "rgba(255,255,255,0)",
                          ]}
                          locations={[0, 0.4, 1]}
                          start={{ x: 0.5, y: 0 }}
                          end={{ x: 0.5, y: 1 }}
                          style={{
                            position: "absolute",
                            top: 0,
                            left: 0,
                            right: 0,
                            height: "60%",
                          }}
                        />

                        <ArrowLeft
                          size={22}
                          color="#FFFFFF"
                          strokeWidth={2.8}
                        />
                      </BlurView>
                    </LinearGradient>
                  </View>
                </TouchableOpacity>

                <GlassButton
                  onPress={() => navigateTo(currentIndex + 1)}
                  theme={SLIDES[currentIndex].glassTheme}
                  icon={
                    <ArrowRight size={22} color="#FFFFFF" strokeWidth={2.8} />
                  }
                  style={{
                    width: 100,
                    height: 56,
                  }}
                />
              </View>
            )}
          </SafeAreaView>
        </View>
      </View>
    </GestureHandlerRootView>
  );
}
