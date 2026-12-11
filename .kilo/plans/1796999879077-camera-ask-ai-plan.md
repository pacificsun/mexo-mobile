# Camera library and on-device Ask AI

## Goal

Replace Track with a Camera tab that saves skin photos on the device and groups them like Photos. Add an Ask AI tab. On a supported iPhone, Ask AI answers from Apple's on-device model. The photo never leaves the phone.

## Decisions

- Tabs are Home, Camera, Ask AI, Profile. Delete `src/app/(app)/track.tsx`. Track is no longer a route.
- Reuse `Brand` tokens and `StyleSheet`. No new colors, NativeWind, or chart library.
- Status bar stays `style="light"`. Dark `Brand.background` on every new screen.
- Photos live in the app sandbox, not the system Photos library and not cache. Logout does not delete them.
- One library. A photo taken from Camera or Ask AI is the same row. Description is optional.
- Ask AI uses only `SystemLanguageModel`. Do not call `PrivateCloudComputeLanguageModel`, any server model, or `fetch` for the photo or prompt.
- Android, web, and iPhones without Apple Intelligence show the tagline and a clear unavailable state. The composer does not send.
- This is not a diagnosis. The model instructions must say so, and must tell the user to seek urgent care for severe pain, spreading infection, trouble breathing, or a rapidly changing lesion.
- Do not edit `ios/` or `android/` by hand. Do not enable Files sharing or microphone permission.

## Navigation

Update both tab files. Trigger `name` must match the route file.

- Native icons, `sf` and `md` together, `renderingMode="template"`: `camera` / `photo_camera`, `sparkles` / `auto_awesome`. If a name fails the SDK 58 symbol types, use the closest documented symbol. Do not add PNGs.
- Tint `Brand.primary`. Selected label `Brand.textPrimary`. Bar background `Brand.surface`.
- Web tabs point at `/home`, `/camera`, `/ask`, and `/profile`. Same labels. No starter branding.

Routes:

- `src/app/(app)/camera.tsx` — library, `/camera`
- `src/app/(app)/ask.tsx` — chat, `/ask`
- `src/app/capture.tsx` — stack screen, `/capture`

Native tabs mount every tab immediately. Do not put `CameraView` in the Camera tab. Open `/capture` only while taking a picture, then leave it so the preview unmounts.

## Storage

Install with `npx expo install`: `expo-camera`, `expo-file-system`, `expo-sqlite`. `expo-image` is already present. Read the SDK 58 pages before writing calls. Do not use the legacy filesystem import.

`expo-file-system` is not a web platform. On iOS and Android, copy the capture out of cache into `Paths.document/photos/{id}.jpg` and store the URI. On web, store the JPEG bytes in SQLite. Do not call `File` or `Paths` on web.

One SQLite database in the app documents area:

- `photos`: `id`, `created_at`, optional `description`, `uri` on native, image bytes on web
- `messages`: `id`, `created_at`, `role` (`user` or `assistant`), `text`, optional `photo_id`

Empty description is stored as null. Cap description at 500 characters. Delete removes the row and the file. A chat message whose photo was deleted keeps its text and shows “Photo removed.”

## Camera

Library:

- Segmented control: Week, Month, Year. Default Month.
- Newest first. Week bounds follow the device locale. Headers are a date range, “December 2026”, or “2026”.
- Three-column grid. Tap opens the photo, date, description, and Delete.
- Empty state: “No photos yet.”

Capture:

- `useCameraPermissions`. Permission copy: the camera saves skin photos on this phone and they are not uploaded.
- Plugin: `barcodeScannerEnabled: false`, `recordAudioAndroid: false`. No microphone string.
- Back camera, picture mode. Wait for `onCameraReady`. `quality` about `0.7`. Do not request base64 on native.
- After the shot, show the preview and an optional “Describe the skin issue” field. Save or Retake.
- Save inserts one row only after the permanent copy succeeds. Cancel or back before save deletes the temp file and inserts nothing.
- Denied permission stays on an explanation. If `canAskAgain` is false, say the camera must be enabled in Settings. Do not open a settings URL unless the SDK 58 permission API already provides one.

## Ask AI

Tagline, always visible: “Your photo never leaves your phone.”

- One local thread. Messages persist in SQLite.
- Composer: text, take photo, choose a saved photo, send.
- Take photo uses `/capture`. The saved photo is attached.
- Send is enabled with text, a photo, or both. A photo with no text still sends.
- Supported iPhone: pass the text and, when present, the local image to a `LanguageModelSession` on `SystemLanguageModel`. Read these pages before writing the module. Do not invent method names:
  - https://developer.apple.com/documentation/foundationmodels/detecting-available-apple-foundation-models
  - https://developer.apple.com/documentation/foundationmodels/analyzing-images-with-multimodal-prompting
  - https://developer.apple.com/documentation/foundationmodels/systemlanguagemodel
- Check availability before every send. If the installed SDK names differ, follow the installed docs.
- Unavailable, model error, or guardrail refusal: show a short failure in the thread. Do not retry over the network.
- Put the native bridge in a local Expo module, `modules/on-device-model`. JS calls one function: availability, then generate. The module accepts a local file URI or bytes and never uploads them.
- Expo Go cannot load that module. Camera and the library can run in Expo Go. Ask AI answers only in a development build on a supported iPhone.

## Out of scope

- Private Cloud Compute, cloud models, and account sync
- An on-device model for Android or web
- Saving into the system Photos app, video, sharing, or multiple chats
- Home metric changes, a new splash, or a native rebuild beyond what the new module requires
- Medical diagnosis or treatment advice

## Validation

```bash
yarn lint
yarn typecheck
```

Manual:

1. Tabs are Home, Camera, Ask AI, Profile. `/track` is gone.
2. A saved photo appears in the selected group. Blank description is allowed. Retake and cancel add nothing.
3. Week, Month, and Year regroup the same photos. Delete removes the photo and its file.
4. Ask AI shows the tagline. A new photo lands in the library and in the chat.
5. Android and web never send the photo. The unavailable state is visible.
6. On an unsupported iPhone, Ask AI does not call Private Cloud Compute.
7. Reload still opens the splash. Saved photos are still there. Logout does not delete them.

Do not commit unless the user asks.
