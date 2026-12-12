# Husky pre-commit lint and pre-push typecheck

## Goal

Block commits that fail Prettier or ESLint, auto-fix what can be fixed, and block pushes that fail TypeScript. Do not run a native or EAS build from a Git hook.

## Decisions

- Package manager is Yarn Classic (`yarn.lock` v1). Do not run `npm install` or `bun add`. Do not create `package-lock.json`.
- This package is `"private": true`. Do not add `pinst`.
- Yarn Classic does not reliably run `prepare`. Use `"postinstall": "husky"`. Do not use `yarn husky init`.
- Pre-commit runs lint-staged only: Prettier then ESLint `--fix` on staged files. Errors fail the commit. Warnings do not (`no --max-warnings 0`). lint-staged restages fixes.
- Pre-push runs `yarn typecheck` (`tsc --noEmit`) on the whole project. This is the build check. No `expo export`, `eas build`, or `expo run:*`.
- ESLint is not installed or configured yet. Bootstrap it with Expo's flat config (SDK 58) before hooks can pass.
- One-time format of existing source is in scope so `yarn lint` is green. Do not reformat `yarn.lock`.

## Files

- `package.json` — scripts, devDependencies, lint-staged config
- `yarn.lock`
- `eslint.config.js` — created by `yarn expo lint`, then Prettier plugin added
- `.prettierrc` — only if Expo's generated setup needs an explicit file; otherwise rely on Prettier defaults shared by the plugin
- `.prettierignore`
- `.husky/pre-commit`
- `.husky/pre-push`
- `.husky/.gitignore` or `.husky/_/.gitignore` if `husky` generates one — commit the ignore, do not commit generated `.husky/_` internals
- Existing `src/**` and `scripts/**` only if the one-time format or lint fixes them

## Install

From the repo root, with dependencies already installable:

```bash
yarn install
yarn expo install eslint eslint-config-expo prettier eslint-config-prettier eslint-plugin-prettier --dev
yarn expo lint
yarn add --dev husky lint-staged
```

If `yarn expo lint` prompts to install ESLint, accept it. If it is non-interactive and exits before writing `eslint.config.js`, install the ESLint packages above and write the flat config from the Expo guide, then re-run `yarn expo lint` to confirm it lints instead of bootstrapping.

`husky` and `lint-staged` are not Expo modules. Install them with `yarn add --dev`, not `expo install`.

## package.json scripts

Keep the existing `"lint": "expo lint"`. Add:

```json
"typecheck": "tsc --noEmit",
"postinstall": "husky"
```

After editing scripts, run `yarn postinstall` once so `core.hooksPath` is set in this clone.

## ESLint

Start from the file `yarn expo lint` generates. It should extend `eslint-config-expo/flat`. Then match the Expo flat-config Prettier snippet:

- `eslint-plugin-prettier/recommended` after `expoConfig`
- ignore `dist/*`
- also ignore `.expo`, `ios`, and `android` (generated; `ios`/`android` are gitignored)

Do not switch to legacy `.eslintrc`. Do not set `prettier/prettier` to `warn`. Fixable format issues should be errors so unfixed formatting fails the hook; lint-staged writes the fix before that check.

## Prettier ignore

Create `.prettierignore`:

```
node_modules
.expo
dist
web-build
ios
android
yarn.lock
```

## lint-staged

Put this in `package.json`. Array order is required so the two writers do not race:

```json
"lint-staged": {
  "*.{js,jsx,ts,tsx}": [
    "prettier --write",
    "eslint --fix"
  ],
  "*.{json,md,css}": [
    "prettier --write"
  ]
}
```

Do not add a second overlapping glob that also runs Prettier on those JS/TS files. Do not pass filenames into `tsc`.

## Hooks

POSIX shell, executable (`chmod +x`). No bash-only syntax.

`.husky/pre-commit`:

```sh
yarn lint-staged
```

`.husky/pre-push`:

```sh
yarn typecheck
```

Commit these hook files. After `yarn postinstall`, `git config --get core.hooksPath` must be `.husky/_`.

## One-time format

After config exists, format the small existing tree so full lint matches the hook:

```bash
yarn prettier --write "src/**/*.{js,jsx,ts,tsx}" "scripts/**/*.js" "*.{json,md}" --ignore-unknown
```

Review the diff. Revert formatting of `yarn.lock` if it was touched. Fix any real ESLint errors the new config reports. Do not disable rules to go green.

## Validation

```bash
git config --get core.hooksPath
yarn lint
yarn typecheck
yarn lint-staged
```

Then prove the gates:

1. Stage a source file, introduce a fixable Prettier issue, run `yarn lint-staged`. It must rewrite and restage the file.
2. Introduce an unfixable ESLint error in a staged file, run `yarn lint-staged`. It must exit non-zero. Revert that error.
3. Run `sh .husky/pre-push` and confirm it is `tsc --noEmit`.
4. Do not create a commit unless the user asks.

`yarn lint` warnings are acceptable. Errors are not.

## Out of scope

- Native/EAS/`expo export` builds
- CI workflow files
- commitlint, tests, or rewriting the README's `npm install` instructions
- Formatting or linting `node_modules`, `.expo`, `ios`, or `android`

Manual checks:

1. Profile tab shows dark theme, silhouette avatar (or placeholder), name, email, Edit Profile button, and Log out.
2. Edit Profile opens with form fields pre-filled.
3. Changing name/email and saving returns to Profile with the new values.
4. Log out returns to Login.
5. All buttons and surfaces match the existing purple-pink dark theme.
6. No light backgrounds appear.ki

Do not commit unless the user asks.
