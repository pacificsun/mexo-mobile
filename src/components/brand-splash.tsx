import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Brand, Spacing } from "@/constants/theme";

const FLIP_DURATION = 2400;

const CIRCLES = [
  { size: 500, opacity: 0.3 },
  { size: 400, opacity: 0.4 },
  { size: 300, opacity: 0.5 },
  { size: 200, opacity: 0.6 },
] as const;

type BrandSplashProps = {
  onGetStarted: () => void;
};

export function BrandSplash({ onGetStarted }: BrandSplashProps) {
  const insets = useSafeAreaInsets();
  const rotation = useSharedValue(0);
  const didHideNativeSplash = useRef(false);
  const [reduceMotion, setReduceMotion] = useState<boolean | null>(null);

  useEffect(() => {
    let mounted = true;

    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (mounted) setReduceMotion(enabled);
      })
      .catch(() => {
        if (mounted) setReduceMotion(false);
      });

    const subscription = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      (enabled) => {
        if (mounted) setReduceMotion(enabled);
      },
    );

    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    if (reduceMotion !== false) {
      cancelAnimation(rotation);
      rotation.value = 0;
      return;
    }

    rotation.value = withRepeat(
      withTiming(360, { duration: FLIP_DURATION, easing: Easing.linear }),
      -1,
      false,
    );
  }, [reduceMotion, rotation]);

  const frontStyle = useAnimatedStyle(() => {
    const angle = ((rotation.value % 360) + 360) % 360;
    return {
      opacity: angle < 90 || angle > 270 ? 1 : 0,
      transform: [{ perspective: 800 }, { rotateY: `${rotation.value}deg` }],
    };
  });

  const backStyle = useAnimatedStyle(() => {
    const angle = ((rotation.value % 360) + 360) % 360;
    return {
      opacity: angle >= 90 && angle <= 270 ? 1 : 0,
      transform: [
        { perspective: 800 },
        { rotateY: `${rotation.value + 180}deg` },
      ],
    };
  });

  const onLayout = () => {
    if (didHideNativeSplash.current) return;
    didHideNativeSplash.current = true;
    SplashScreen.hideAsync()
      .finally(() => undefined)
      .catch(() => undefined);
  };

  return (
    <View
      accessibilityViewIsModal
      pointerEvents="auto"
      style={styles.overlay}
      onLayout={onLayout}
    >
      <StatusBar style="light" />
      <View pointerEvents="none" style={styles.decoration}>
        {CIRCLES.map((circle) => (
          <View key={circle.size} style={styles.circleWrap}>
            <View
              style={[
                styles.circle,
                {
                  width: circle.size,
                  height: circle.size,
                  borderRadius: circle.size / 2,
                  opacity: circle.opacity,
                },
              ]}
            />
          </View>
        ))}
        <Text
          style={[styles.star, styles.starTopLeft, { top: insets.top + 20 }]}
        >
          ★
        </Text>
        <Text
          style={[
            styles.star,
            styles.starTopRight,
            { top: insets.top + 48, color: Brand.star },
          ]}
        >
          ★
        </Text>
        <Text style={[styles.star, styles.starLowerLeft]}>★</Text>
      </View>
      <View pointerEvents="none" style={styles.center}>
        <View style={styles.stage}>
          <Animated.View style={[styles.face, frontStyle]}>
            <Text style={styles.word}>Me</Text>
          </Animated.View>
          {reduceMotion === false ? (
            <Animated.View style={[styles.face, backStyle]}>
              <Text style={styles.word}>XO</Text>
            </Animated.View>
          ) : null}
        </View>
        <Text style={styles.tagline}>Self Care</Text>
      </View>
      <View
        style={[styles.bottom, { paddingBottom: insets.bottom + Spacing.four }]}
      >
        <Text style={styles.footer}>Track • Monitor • Understand</Text>
        <Pressable
          accessibilityRole="button"
          onPress={onGetStarted}
          style={({ pressed }) => [
            styles.button,
            pressed ? styles.buttonPressed : null,
          ]}
        >
          <Text style={styles.buttonLabel}>Get Started</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 1000,
    backgroundColor: Brand.primary,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  decoration: {
    ...StyleSheet.absoluteFill,
    zIndex: 0,
  },
  circleWrap: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
  },
  circle: {
    borderWidth: 2,
    borderColor: Brand.primaryLight,
  },
  star: {
    position: "absolute",
    zIndex: 1,
    color: Brand.foreground,
  },
  starTopLeft: {
    left: 28,
    fontSize: 22,
  },
  starTopRight: {
    right: 36,
    fontSize: 26,
  },
  starLowerLeft: {
    left: 48,
    top: "26%",
    fontSize: 14,
  },
  center: {
    alignItems: "center",
    zIndex: 1,
    paddingHorizontal: Spacing.four,
  },
  stage: {
    width: 220,
    height: 88,
  },
  face: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
    backfaceVisibility: "hidden",
  },
  word: {
    color: Brand.foreground,
    fontSize: 60,
    fontWeight: 900,
    lineHeight: 72,
    textAlign: "center",
    includeFontPadding: false,
  },
  tagline: {
    marginTop: Spacing.three,
    color: Brand.foreground,
    opacity: 0.8,
    fontSize: 16,
    textAlign: "center",
  },
  bottom: {
    position: "absolute",
    left: Spacing.four,
    right: Spacing.four,
    bottom: 0,
    zIndex: 2,
    alignItems: "center",
    gap: Spacing.three,
  },
  footer: {
    color: Brand.foreground,
    opacity: 0.6,
    fontSize: 13,
    textAlign: "center",
  },
  button: {
    alignSelf: "stretch",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Brand.accent,
    borderRadius: 999,
    paddingVertical: Spacing.three,
  },
  buttonPressed: {
    backgroundColor: Brand.accentHover,
  },
  buttonLabel: {
    color: Brand.foreground,
    fontSize: 17,
    fontWeight: 600,
  },
});
