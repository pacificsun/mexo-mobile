import { router } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, StyleSheet, Text, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/auth/button";
import { Brand, Spacing } from "@/constants/theme";

const FLIP_DURATION = 2400;

const CIRCLES = [
  { size: 500, opacity: 0.3 },
  { size: 400, opacity: 0.4 },
  { size: 300, opacity: 0.5 },
  { size: 200, opacity: 0.6 },
] as const;

export function BrandSplash() {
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
    <View style={styles.screen} onLayout={onLayout}>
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
          style={[styles.star, styles.starTopRight, { top: insets.top + 48 }]}
        >
          ★
        </Text>
        <Text style={[styles.star, styles.starLowerLeft]}>★</Text>
      </View>
      <View pointerEvents="none" style={styles.center}>
        <View style={styles.glow} />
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
        <Text style={styles.tagline}>Self Love</Text>
      </View>
      <View
        style={[styles.bottom, { paddingBottom: insets.bottom + Spacing.four }]}
      >
        <Text style={styles.footer}>Track • Monitor • Understand</Text>
        <Button label="Get Started" onPress={() => router.push("/login")} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Brand.background,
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
    borderColor: Brand.primary,
  },
  star: {
    position: "absolute",
    zIndex: 1,
    color: Brand.textPrimary,
    textShadowColor: Brand.primary,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  starTopLeft: {
    left: 28,
    fontSize: 22,
  },
  starTopRight: {
    right: 36,
    fontSize: 26,
    color: Brand.accent,
    textShadowColor: Brand.accent,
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
  glow: {
    position: "absolute",
    width: 240,
    height: 96,
    borderRadius: 48,
    backgroundColor: Brand.primary,
    opacity: 0.35,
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
    color: Brand.textPrimary,
    textShadowColor: Brand.accent,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 18,
    fontSize: 60,
    fontWeight: 900,
    lineHeight: 72,
    textAlign: "center",
    includeFontPadding: false,
  },
  tagline: {
    marginTop: Spacing.three,
    color: Brand.textSecondary,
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
    color: Brand.textMuted,
    fontSize: 13,
    textAlign: "center",
  },
});
