# Profile screen (view + edit)

## Goal

Add a Profile tab screen that shows the signed-in user’s details and an Edit Profile flow. Match the existing dark purple theme exactly. Use a silhouette avatar when no photo is present. Keep the screen focused on a skin-tracking app (remove generic social/app settings that do not fit).

## Design system (must match existing theme)

- Background: `#16121F`
- Cards / inputs: `#221B32` (surface)
- Elevated surface: `#2C2340`
- Text primary: `#FFFFFF`
- Text secondary: `#C4B5FD`
- Text muted: `#8B7AA8`
- Border: `#3D3354`
- Primary gradient buttons: `['#8B5CF6', '#EC4899']`
- Status bar: `style="light"`
- Log out button uses the same gradient pill style as other primary buttons.
- All screens stay dark. No light backgrounds.

## Recommendations (what to keep / remove / add)

**Keep**

- Avatar (circular, with small camera badge for edit)
- Full name
- Email
- Edit Profile action
- Log out

**Remove** (do not implement these — they do not fit a skin-tracking app)

- Favourites, Downloads, Language, Location, Display, Feed preference, Subscription
- Clear Cache, Clear history
- App version footer (optional; can add later)

**Add / keep simple**

- Optional fields that are useful for a skin app: Gender, Age or Birth year (or Date of birth), Skin type (optional short text or picker). Keep the form short.
- Avatar falls back to a simple silhouette (icon or placeholder circle with person icon) when no photo is set.
- No photo upload library required yet — tapping the camera badge can open a placeholder “Photo picker coming soon” alert or just be visual for now.

## Screens

### 1. Profile (view) — `src/app/(app)/profile.tsx`

- Header: back arrow (if needed) or none, title “My Profile”, optional settings gear (can link to a future settings screen or be omitted).
- Top card / section:
  - Circular avatar (120–140 size). If no photo, show a dark circle with a white/light person silhouette icon.
  - Small camera badge overlapping the bottom-right of the avatar (visual only for now).
  - Name in white, bold.
  - Email in `textSecondary`.
  - Gradient “Edit Profile” pill button below the name/email.
- Simple list section (optional, keep minimal):
  - One or two rows only if useful (e.g. “Skin type”, “Member since”). Otherwise skip the long menu.
- Bottom: full-width gradient “Log out” button. On press: `router.replace("/login")`.
- Scrollable, safe area, dark background.

### 2. Edit Profile — new route `src/app/(app)/edit-profile.tsx` (or modal)

- Header: back arrow, title “Edit Profile”, checkmark / Save on the right (or a Save button at the bottom).
- Avatar at top, centered, with camera badge (same as view).
- Form section titled “Your Information”:
  - First name (TextInput)
  - Last name (TextInput)
  - Email (TextInput, pre-filled, editable or read-only — your choice)
  - Phone (optional TextInput)
  - Gender (optional picker or TextInput)
  - Age or Birth year (optional)
  - Skin type (optional short text)
- Inputs: surface background, border color, white text, rounded ~12–16, labels above or as floating labels.
- Save button: gradient pill at bottom or in header. On save, update local state (or context) and go back. For this phase, in-memory state is enough; no backend or AsyncStorage required unless you already have it.
- Validation: basic (non-empty name, valid email format). Show field errors in pink/error color.

## Shared / reusable pieces

- Reuse the existing gradient `button.tsx` from auth.
- Create a simple `Avatar` component that accepts a photo URI or falls back to silhouette.
- Create a reusable `TextField` or reuse the auth one (adapt colors if needed).
- Keep styles in `StyleSheet` using the Brand tokens. No new packages.

## Navigation

- Profile is already a tab. “Edit Profile” pushes or presents the edit screen.
- Log out replaces with `/login` (same as before).
- After successful edit, pop back to Profile and show the updated values.

## Data (this phase)

- Store profile data in React state, Context, or a simple store that lives while the app is open.
- Pre-fill with demo values (e.g. name “Suraj Thapa”, email from the demo account or a sample).
- No photo persistence, no backend, no AsyncStorage required for this step.
- Changes are lost on full app reload (acceptable for now).

## Out of scope

- Real photo upload / camera / gallery permissions
- Backend save or sync
- Complex settings (notifications, privacy, language, theme toggle)
- Subscription, cache, history management
- Medical data beyond the optional skin-type field
- Animations beyond basic press states

## Validation

```bash
yarn lint
yarn typecheck
```
