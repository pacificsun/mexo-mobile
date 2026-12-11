# Auth screens and sample home — Dark Purple Theme

## Goal

Rebuild the splash, login, sign up, reset-password, and home screens so they match the dark purple design language in the reference image. The entire app theme (splash + auth + home) must feel like one cohesive dark product. Email and password are the only fields. Google and Apple are visible buttons with no provider SDK. Nothing is stored and no backend is called.

## Design system (non-negotiable)

Switch to a full dark theme inspired by the reference. Update the existing `Brand` tokens (or create a dedicated dark theme object) to these values and use them everywhere. Do not mix the previous light lavender screens with the new dark screens.

### Color tokens

| Token             | Hex / Value              | Usage                                   |
| ----------------- | ------------------------ | --------------------------------------- |
| `background`      | `#16121F`                | Full-screen background                  |
| `surface`         | `#221B32`                | Cards, input fields, secondary surfaces |
| `surfaceElevated` | `#2C2340`                | Slightly raised cards / selected states |
| `primary`         | `#A855F7`                | Main purple accent                      |
| `accent`          | `#EC4899`                | Pink end of gradients                   |
| `accentGradient`  | `['#8B5CF6', '#EC4899']` | Buttons, charts, highlights             |
| `textPrimary`     | `#FFFFFF`                | Titles, primary text                    |
| `textSecondary`   | `#C4B5FD`                | Subtitles, muted labels                 |
| `textMuted`       | `#8B7AA8`                | Placeholders, hints                     |
| `border`          | `#3D3354`                | Input borders, dividers                 |
| `error`           | `#F472B6`                | Error text                              |
| `success`         | `#A78BFA`                | Success accents                         |

### Visual rules

- All screens (including splash) use the dark `background`.
- Primary buttons are full-width pills with a linear gradient from `#8B5CF6` to `#EC4899`, white semibold text, soft glow/shadow.
- Input fields sit on `surface` with `border` color, rounded corners (~16), white text, light purple placeholders.
- Cards are `surface` with soft elevation / subtle inner border.
- Status bar is always light (`style="light"`).
- Wordmark is large white “MeXO” with a subtle purple-pink gradient on the text or a small glowing accent.
- Keep the concentric circle / soft glow motif on the splash, but rendered in the new dark palette with purple-pink gradients.
- No light lavender backgrounds anywhere.

## Decisions

- Style with `StyleSheet` and the updated `Brand` tokens. Do not add NativeWind, Tailwind, Babel, Metro, or any package.
- Do not edit `ios/` or `android/`. Do not add AsyncStorage or a session. A new JS launch shows the splash again.
- Splash stays the initial route. Get Started pushes Login, so back returns to the splash. It no longer reveals the tabs.
- Email login accepts only `admin@email.com` / `admin123`. Compare the trimmed, lowercased email. Do not trim the password.
- Google and Apple, on every platform including web, navigate straight to Home. No SDK and no credential check.
- Sign up collects email, password, and confirm password. A valid pair enters Home and is not saved. Do not say an account was created.
- Reset collects an email, then shows a check-your-email preview. Any valid email is enough. Do not change `admin123`. Say that no email is sent.
- After a successful entry, replace the current route with Home. Profile has Log out, which replaces the route with Login.
- Tabs are Home, Track, and Profile. Explore is no longer a tab.

## Navigation

Root `src/app/_layout.tsx` must render an `expo-router` `Stack` with `headerShown: false`, wrapped in the existing `ThemeProvider`. Keep `SplashScreen.preventAutoHideAsync()` at module scope. Do not render `AppTabs` or the splash overlay here.

Do not put the tab home at `src/app/(app)/index.tsx`. Route groups do not change the URL, so that file would collide with the splash at `/`.

- `src/app/index.tsx` — splash route, `/`
- `src/app/login.tsx` — `/login`
- `src/app/signup.tsx` — `/signup`
- `src/app/forgot-password.tsx` — `/forgot-password`
- `src/app/check-email.tsx` — `/check-email`
- `src/app/(app)/_layout.tsx` — native tabs
- `src/app/(app)/_layout.web.tsx` — web tabs
- `src/app/(app)/home.tsx` — `/home`
- `src/app/(app)/track.tsx` — `/track`
- `src/app/(app)/profile.tsx` — `/profile`

`BrandSplash` becomes the body of the index route. Replace its absolute overlay (`zIndex`, `pointerEvents`) with a `flex: 1` screen so it cannot cover later routes. Keep the native-splash `hideAsync().finally(...)` on its first `onLayout`. Get Started calls `router.push("/login")`. Restyle the splash to the new dark palette: dark background, concentric circles in low-opacity purple, glowing stars, large “MeXO” wordmark, and the gradient pill button.

Update both tab implementations. Native triggers are `home`, `track`, and `profile`. Use `NativeTabs.Trigger.Icon` `sf` and `md` together: `house` / `home`, `list.clipboard` / `edit_note`, `person` / `person`. Do not add icon PNGs. Tint with the new `primary`. Selected label color is white or `accent`.

The web tab file currently links `/` and `/explore` and shows “Expo Starter” plus a docs link. Point it at `/home`, `/track`, and `/profile`, and remove that starter branding.

Delete `src/app/explore.tsx` so the starter screen is not a hidden stack route. Leave `AnimatedIcon`, `hint-row`, and `web-badge` in place even if nothing imports them.

## Shared auth UI

Put these in `src/components/auth/`. Each screen composes them. Do not duplicate field, button, or social styles.

- `auth-screen.tsx` — safe area, `KeyboardAvoidingView` (`padding` on iOS only), `ScrollView` with `keyboardShouldPersistTaps="handled"`, horizontal padding, max width. Dark `background`. Static large white “MeXO” wordmark with subtle gradient. `expo-status-bar` `style="light"`.
- `text-field.tsx` — label (`textSecondary`), value, `onChangeText`, optional `secureTextEntry` with a show/hide pressable, and an error string. `surface` background, `border` color, white text, error in `error` color. `autoCapitalize="none"` for email and password. Rounded ~16.
- `button.tsx` — full-width pill with linear gradient (`accentGradient`), white semibold label, soft purple glow, `accessibilityRole="button"`. Pressed state slightly darker.
- `social-auth-button.tsx` — `provider: "google" | "apple"`, labels “Continue with Google” and “Continue with Apple”. `surface` background, white text, subtle border. No image assets.
- `or-divider.tsx` — “or”, `textMuted`.

Put the demo account in `src/constants/auth.ts`:

```ts
export const DEMO_EMAIL = "admin@email.com";
export const DEMO_PASSWORD = "admin123";
Put isValidEmail beside it. Require a single @ and a dot in the domain. Minimum sign-up password length is 8.
Screens
Login: title “Log in” in white, email field, password field, gradient “Log in” button, divider, both social buttons, text links “Create an account” and “Reset password” in textSecondary. Wrong credentials set one form error: “Email or password is incorrect.” Empty or invalid email is a field error and does not submit. Social press calls the same Home replace as a successful login.
Sign up: title “Create your account”, email, password, confirm password, gradient “Create account” button, social buttons, link “Log in”. Field errors: invalid email, password shorter than 8, confirm mismatch. Valid submit replaces with Home.
Reset: title “Reset password”, one email field, gradient “Send reset link” button. Valid submit pushes /check-email with the trimmed email as a search param. Check email reads it with useLocalSearchParams, shows the address, and says no email is sent. “Back to log in” replaces with /login. If the param is missing, show the preview without an address.
Home, Track, Profile
Home is a scroll screen on the dark background, with style="light" status bar and bottom inset left to the native tab bar. Title “Your progress” in white. Caption “Sample data” in textMuted.
Three surface cards with soft elevation, then one comparison block:

Tracking duration: 12 weeks, “Since you started”
Improvement: 18%, “Clearer than your first check-in”
Peer comparison: “People like you”, “Ages 25–34, similar skin type”

comparison-bar.tsx draws two horizontal bars with View widths. You is 72. Similar people is 54. Scale both against 100. Use the purple-pink gradient for the “You” bar and a muted purple for “Similar people”. Show the label and number. No chart library and no animation.
metric-card.tsx takes a label, value, and detail. Home owns the sample numbers. Cards are surface with white titles and textSecondary details.
Track: title “Track”, body “Check-ins will show up here.”
Profile: title “Profile”, body “Signed in”, gradient Log out button. Log out uses router.replace("/login").
Out of scope

Provider SDKs, network calls, deep links, and saving a new password or account
Remembering login across launches
Name, phone, or username fields
Charts, filters, or live metrics
A check-in form, profile editor, or medical copy beyond the sample caption
Deleting unused starter components
A new native build or splash PNG

Validation
Bashyarn lint
yarn typecheck
Manual:

Launch lands on the dark purple splash with gradient button. Get Started opens Login. Back returns to the splash.
admin@email.com / admin123 opens Home. Any other pair shows the form error and stays on Login.
Both social buttons open Home on iOS, Android, and web.
Sign up rejects a bad email, a short password, and a mismatched confirm. A valid pair opens Home and does not become a login.
Reset with a valid email opens the preview and names that email. It does not change admin123.
Home shows the three dark cards, the two-bar comparison with gradient, and the sample caption. Track and Profile are placeholders. Log out returns to Login.
Every screen (splash, login, signup, reset, home, profile) uses the dark background and the same purple-pink gradient buttons.
Reload shows the splash again.

Do not commit unless the user asks.
```
