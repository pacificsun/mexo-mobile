import { CameraView, useCameraPermissions } from "expo-camera";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/auth/button";
import { Brand, Spacing } from "@/constants/theme";
import { setPendingCapture } from "@/lib/capture-handoff";
import { saveCapture } from "@/lib/photos";
import { deleteTempFile } from "@/lib/photos-file";

const permissionCopy =
  "The camera saves skin photos on this phone and they are not uploaded.";

type Shot = {
  uri: string;
  base64?: string;
};

function previewUri(shot: Shot): string {
  if (Platform.OS !== "web" || shot.uri.startsWith("data:")) return shot.uri;
  return `data:image/jpeg;base64,${shot.base64 ?? shot.uri}`;
}

export default function CaptureScreen() {
  const { attach } = useLocalSearchParams<{ attach?: string }>();
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const shotRef = useRef<Shot | null>(null);
  const savedRef = useRef(false);
  const [ready, setReady] = useState(false);
  const [shot, setShot] = useState<Shot | null>(null);
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    return () => {
      if (!savedRef.current) deleteTempFile(shotRef.current?.uri ?? null);
    };
  }, []);

  function keepShot(next: Shot | null) {
    shotRef.current = next;
    setShot(next);
  }

  async function takePhoto() {
    if (!ready || !cameraRef.current || saving) return;
    setError("");
    try {
      const picture = await cameraRef.current.takePictureAsync({
        quality: 0.7,
        base64: Platform.OS === "web",
      });
      if (!picture?.uri) return;
      keepShot({ uri: picture.uri, base64: picture.base64 });
      setReady(false);
    } catch {
      setError("The photo could not be taken.");
    }
  }

  function retake() {
    deleteTempFile(shot?.uri ?? null);
    keepShot(null);
    setDescription("");
    setReady(false);
    setError("");
  }

  function close() {
    router.back();
  }

  async function save() {
    if (!shot || saving) return;
    setSaving(true);
    setError("");
    try {
      const id = await saveCapture({
        tempUri: shot.uri,
        base64: shot.base64,
        description,
      });
      savedRef.current = true;
      if (attach === "1") setPendingCapture(id);
      router.back();
    } catch {
      setSaving(false);
      setError("The photo could not be saved.");
    }
  }

  return (
    <SafeAreaView
      edges={["top", "left", "right", "bottom"]}
      style={styles.safe}
    >
      <StatusBar style="light" />
      <View style={styles.header}>
        <Pressable accessibilityRole="button" onPress={close} disabled={saving}>
          <Text style={styles.link}>Cancel</Text>
        </Pressable>
      </View>
      {!permission ? <View style={styles.fill} /> : null}
      {permission && !permission.granted ? (
        <View style={styles.explain}>
          <Text style={styles.body}>{permissionCopy}</Text>
          {permission.canAskAgain ? (
            <Button label="Continue" onPress={() => void requestPermission()} />
          ) : (
            <Text style={styles.body}>
              The camera must be enabled in Settings.
            </Text>
          )}
        </View>
      ) : null}
      {permission?.granted && !shot ? (
        <View style={styles.fill}>
          <CameraView
            ref={cameraRef}
            style={styles.fill}
            facing="back"
            mode="picture"
            onCameraReady={() => setReady(true)}
          />
          <View style={styles.shutterRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Take photo"
              disabled={!ready}
              onPress={() => void takePhoto()}
              style={[styles.shutter, !ready ? styles.disabled : null]}
            />
          </View>
        </View>
      ) : null}
      {shot ? (
        <View style={styles.preview}>
          <Image
            source={{ uri: previewUri(shot) }}
            style={styles.previewImage}
            contentFit="contain"
          />
          <TextInput
            value={description}
            onChangeText={setDescription}
            maxLength={500}
            placeholder="Describe the skin issue"
            placeholderTextColor={Brand.textMuted}
            selectionColor={Brand.primary}
            keyboardAppearance="dark"
            multiline
            style={styles.input}
          />
          <Button
            label={saving ? "Saving" : "Save"}
            onPress={() => void save()}
          />
          <Pressable
            accessibilityRole="button"
            onPress={retake}
            disabled={saving}
          >
            <Text style={styles.link}>Retake</Text>
          </Pressable>
        </View>
      ) : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Brand.background,
  },
  header: {
    alignItems: "flex-end",
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
  },
  fill: {
    flex: 1,
  },
  explain: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: Spacing.four,
    gap: Spacing.three,
  },
  body: {
    color: Brand.textSecondary,
    fontSize: 16,
    lineHeight: 24,
  },
  shutterRow: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: Spacing.five,
    alignItems: "center",
  },
  shutter: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Brand.primary,
    borderWidth: 4,
    borderColor: Brand.textPrimary,
  },
  disabled: {
    opacity: 0.4,
  },
  preview: {
    flex: 1,
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.four,
    gap: Spacing.three,
  },
  previewImage: {
    flex: 1,
    borderRadius: Spacing.three,
    backgroundColor: Brand.surface,
  },
  input: {
    minHeight: 88,
    color: Brand.textPrimary,
    fontSize: 16,
    lineHeight: 22,
    backgroundColor: Brand.surface,
    borderWidth: 1,
    borderColor: Brand.border,
    borderRadius: Spacing.three,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    textAlignVertical: "top",
  },
  link: {
    color: Brand.textSecondary,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: 600,
    textAlign: "center",
  },
  error: {
    color: Brand.error,
    fontSize: 14,
    lineHeight: 20,
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.three,
  },
});
