# Branded splash with Me / XO card flip

## Goal

Replace the Expo-logo overlay with a purple in-app splash. "Me" and "XO" flip on the Y axis until the user taps Get Started, which reveals the existing tabs. Show it on every launch. Do not add NativeWind.

## Decisions

- Style with `StyleSheet` and the already installed `react-native-reanimated` (`4.7.1`). Do not install NativeWind, Tailwind, Babel, or Metro config. Do not add `@tailwind` to `src/global.css`.
- This is not the native splash. Native splash cannot rotate text. Keep `SplashScreen.preventAutoHideAsync()` in `src/app/_layout.tsx`, hide the native splash once the branded view has laid out, then keep the branded screen mounted until Get Started.
- No persistence. Local state only, so a new JS launch shows the splash again. Do not add AsyncStorage.
- Card flip, not a single spinning wordmark. Front face is `Me`. Back face is `XO`. Loop `rotateY` from 0 to 360. Do not reverse the timing.
- Leave `AnimatedIcon` on the home screen. Do not redesign `src/app/index.tsx`.
- Do not create or edit `ios/` or `android/`.

## Colors

Add a `Brand` object to `src/constants/theme.ts`. Use these hex values, not CSS variables:

- primary `#A855F7` — screen background
- primary-light `#C084FC` — circle borders
- primary-dark `#7E22CE` — unused on this screen, keep the token
- accent `#F472B6` — button
- accent-hover `#EC4899` — button pressed
- star `#FBBF24`
- foreground `#FFFFFF`
- muted `#E9D5FF` — unused on this screen, keep the token
- lavender `#F5F3FF` — unused on this screen, keep the token

Splash fill is primary purple, not lavender.

## Files

- `src/constants/theme.ts` — add `Brand`
- `src/components/brand-splash.tsx` — new screen. Do not name the export `SplashScreen`
- `src/app/_layout.tsx` — render the new splash instead of `AnimatedSplashOverlay`
- `src/components/animated-icon.tsx` — remove `AnimatedSplashOverlay` and styles used only by it. Keep `AnimatedIcon`
- `src/components/animated-icon.web.tsx` — remove the null `AnimatedSplashOverlay`. Keep `AnimatedIcon`
- `app.json` — splash plugin `backgroundColor` from `#208AEF` to `#A855F7`. Leave the existing image. A branded PNG is out of scope

Do not add a `.web.tsx` for the new splash. The web overlay currently returns null; a platform-specific file would hide the screen on web.

## Layout

Full-screen overlay, `zIndex` 1000, `pointerEvents` `auto`, primary background, `overflow: "hidden"`. Unmount it after Get Started so tabs receive touches.

Static decoration, `pointerEvents: "none"`:

- Four centered circles, diameters 500, 400, 300, 200, 2px `primary-light` borders at opacity 0.3, 0.4, 0.5, 0.6
- Stars: white `★` near top-left, `#FBBF24` `★` near top-right, smaller white `★` lower-left. Offset the top stars by the safe-area top so they clear the notch

Center column, above the circles:

- Fixed-size flip stage, about 220 by 88, centered. Both faces absolutely fill that stage
- Tagline under the stage, not on a face: `Skin tracking for psoriasis`, white at 0.8 opacity
- `expo-status-bar` `style="light"` inside this component so it unmounts with the splash

Bottom, using `useSafeAreaInsets()`:

- Get Started `Pressable`, accent background, white semibold label, pill radius, `accessibilityRole="button"`
- Pressed background is accent-hover
- Footer `Track • Monitor • Understand`, white at 0.6 opacity, above the button
- Button sits above the home indicator. Do not use the guide's `bottom-16` plus `bottom-6` pair; those overlap

## Card flip

Use `useSharedValue`, `useAnimatedStyle`, `withRepeat`, and `withTiming`. Do not use `Keyframe`; that only runs on enter.

- Duration 2400ms, `Easing.linear`, repeat `-1`, reverse `false`
- Put `perspective: 800` in the same `transform` array as `rotateY`. A parent perspective is not enough on React Native
- Front: `rotateY` of the shared degrees. Back: that value plus 180
- Both faces: `backfaceVisibility: "hidden"`, centered white text, font size 60, font weight `900`
- Also gate opacity from the normalized angle. Front visible when angle is `< 90` or `> 270`; back visible otherwise. Android and web often ignore `backfaceVisibility` and would otherwise show a mirrored second face
- Start the loop on mount. Cancel nothing special on unmount beyond unmounting the component

Reduce motion: read `AccessibilityInfo.isReduceMotionEnabled()` on mount and subscribe to changes. If enabled, do not start the loop, render only `Me`, and hide the back face.

## Native splash handoff

On the branded view's first `onLayout`, call `SplashScreen.hideAsync().finally(...)`. A rejection must not block the branded screen or the flip. Do not hide the native splash before that layout, or the tabs can flash underneath.

`app.json` background `#A855F7` only matches in a new native build. Expo Go still shows the app icon, not this animation. The existing Expo splash image will sit on purple until a later asset replaces it.

## Out of scope

- NativeWind, `tailwind.config.js`, and className styling
- Remembering Get Started across launches
- Replacing the home `AnimatedIcon` or the Expo welcome copy
- A new splash PNG, native folders, or an EAS build
- Animating circles or stars

## Validation

```bash
yarn lint
yarn typecheck
```

Manual:

1. Launch. Native splash hides into the purple screen. Tabs are not tappable.
2. `Me` and `XO` alternate in one centered stage. Tagline, circles, and stars do not flip. Only one face is readable at a time.
3. Get Started removes the overlay and shows the existing tabs.
4. Reload. The splash shows again.
5. With Reduce Motion on, `Me` stays still and Get Started still dismisses the screen.

Do not commit unless the user asks.
