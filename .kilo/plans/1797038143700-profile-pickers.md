# Profile pickers

## Goal

Replace free-text Gender, Birth year, and Skin type on Edit Profile with constrained pickers, and add an optional race or ethnicity field for psoriasis tracking. Keep the dark theme. No new packages. In-memory profile state only.

## Decisions

- Gender, skin type, birth, and race stay optional. Name and email validation is unchanged.
- Empty means not chosen. Do not add extra options beyond the lists below. Users who do not fit a race option leave it unset.
- User-facing race label is `Race or ethnicity`, not "Racial profile". Stored field name is `race`.
- Birth is month and year only. No day.
- Do not use `@expo/ui` Picker or DateTimePicker. Wheel appearance is iOS-only, the date picker includes a day, and neither matches the existing input style on Android and web.
- Build two theme-matched controls with React Native `Modal` so iOS, Android, and web behave the same.

## Options

- Gender: `Female`, `Male`, `Other`
- Skin type: `Normal`, `Oily`, `Dry`, `Sensitive`, `Combination`
- Race or ethnicity: `Asian`, `Black`, `White`, `Hispanic`
- Months: `January` through `December`
- Years: `2026` down to `1920`

Put these lists in `src/constants/profile.ts`.

## Data

Update `Profile` in `src/context/profile.tsx`:

- Keep `gender` and `skinType` as `string` (`""` when unset).
- Replace `birthYear: string` with `birthMonth: number | null` (`1`–`12`) and `birthYear: number | null`.
- Add `race: string` (`""` when unset).
- Demo profile stays empty for these fields. `memberSince` stays `"December 2026"`.

No persistence migration. State is lost on reload.

## Controls

Match `TextField`: label above, surface `#221B32`, border `#3D3354`, radius `16`, white value, muted placeholder `Select`, pink error only if a later validation needs it. These fields have no error state.

### `src/components/select-field.tsx`

- Props: `label`, `value`, `options`, `onChange`.
- Closed control is a button. Show the selected label, or `Select` in muted text, plus a chevron.
- Tap opens a dark modal sheet. Title is the field label. Each option is a row. The selected row shows a checkmark.
- Tap an option, save it, and close. Backdrop or cancel closes without changing the value.

Use this for Gender, Skin type, and Race or ethnicity.

### `src/components/month-year-field.tsx`

- Props: `month`, `year`, `onChange(month, year)`.
- Closed control uses the same button style. Display `March 1994`, or `Select` when either value is null.
- Tap opens a dark modal titled `Birth` with two snap columns side by side: month | year.
- Item height `44`. Show about five rows. Center row uses elevated surface `#2C2340`.
- Months top to bottom are January–December. Years top to bottom are 2026–1920.
- If unset, scroll starts at June and `1996`, but do not write state until Done.
- If set, scroll to the saved month and year.
- Done calls `onChange` with both values and closes. Cancel or backdrop closes without saving.
- `ScrollView` `snapToInterval` is enough. No new wheel library.

## Screens

### `src/app/edit-profile.tsx`

Replace the Gender, Birth year, and Skin type `TextField`s. Order:

1. First name, last name, email, phone (unchanged)
2. Gender select
3. Birth month-year picker
4. Skin type select
5. Race or ethnicity select

Save writes the new fields. Do not trim picker values. Keep header checkmark and bottom Save on the same `onSave`.

### `src/app/(app)/profile.tsx`

Detail card rows, in order:

- Gender
- Birth (`March 1994`, or `Not set`)
- Skin type
- Race or ethnicity
- Member since

Unset rows stay muted `Not set`. Add a small `formatBirth(month, year)` helper next to the profile context.

## Out of scope

- Day of birth, age calculation, Fitzpatrick scale
- Extra race or gender options, multi-select, free-text "Other" detail
- Required validation for these fields
- Backend, AsyncStorage, photo upload
- Using these fields in tracking or comparison logic

## Validation

```bash
yarn lint
yarn typecheck
```

Confirm on the edit screen that each dropdown only offers its list, the birth modal scrolls month and year independently, cancel does not change a saved value, and the profile tab shows the saved labels after save.
