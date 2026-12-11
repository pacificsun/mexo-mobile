import { requireOptionalNativeModule } from "expo";
import { Platform } from "react-native";

type NativeAvailability = {
  available: boolean;
  reason: string;
};

type NativeGeneration = {
  ok: boolean;
  text?: string;
  reason?: string;
};

type NativeOnDeviceModel = {
  availability(): Promise<NativeAvailability>;
  generate(input: {
    text: string;
    imageUri: string | null;
    imageBytes: Uint8Array | null;
  }): Promise<NativeGeneration>;
};

export type AskRequest =
  | { probe: true }
  | {
      text: string;
      imageUri?: string | null;
      imageBytes?: Uint8Array | null;
    };

export type AskResult = {
  available: boolean;
  ok: boolean;
  text: string;
};

const reasons: Record<string, string> = {
  missing: "Ask AI answers only in a development build on a supported iPhone.",
  deviceNotEligible: "This iPhone cannot run the on-device model.",
  appleIntelligenceNotEnabled:
    "Turn on Apple Intelligence to use Ask AI on this phone.",
  modelNotReady: "The on-device model is not ready yet.",
  unavailable: "Ask AI is not available on this iPhone.",
  imageUnsupported:
    "This phone's on-device model cannot read photos yet. Nothing was sent off this phone.",
  guardrail: "The model declined to answer. Nothing was sent off this phone.",
  error: "The model could not answer. Nothing was sent off this phone.",
};

let native: NativeOnDeviceModel | null | undefined;

function nativeModule(): NativeOnDeviceModel | null {
  if (Platform.OS !== "ios") return null;
  if (native === undefined) {
    native = requireOptionalNativeModule<NativeOnDeviceModel>("OnDeviceModel");
  }
  return native;
}

function messageFor(reason: string): string {
  return reasons[reason] ?? reasons.error;
}

async function readAvailability(): Promise<AskResult> {
  if (Platform.OS !== "ios") {
    return {
      available: false,
      ok: false,
      text: "Ask AI is not available on this device.",
    };
  }
  const module = nativeModule();
  if (!module) {
    return { available: false, ok: false, text: reasons.missing };
  }
  const status = await module.availability();
  if (status.available) {
    return { available: true, ok: false, text: "" };
  }
  return { available: false, ok: false, text: messageFor(status.reason) };
}

export async function askOnDevice(input: AskRequest): Promise<AskResult> {
  const status = await readAvailability();
  if ("probe" in input) return status;
  if (!status.available) return status;

  const module = nativeModule();
  if (!module || Platform.OS !== "ios") {
    return { available: false, ok: false, text: reasons.missing };
  }

  const generated = await module.generate({
    text: input.text,
    imageUri: input.imageUri ?? null,
    imageBytes: input.imageBytes ?? null,
  });
  if (generated.ok && generated.text) {
    return { available: true, ok: true, text: generated.text };
  }
  const reason = generated.reason ?? "error";
  return {
    available: reason !== "unavailable" && reason !== "missing",
    ok: false,
    text: messageFor(reason),
  };
}
