import { Image } from "expo-image";
import { router, useFocusEffect } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/auth/button";
import { Brand, MaxContentWidth, Spacing } from "@/constants/theme";
import { takePendingCapture } from "@/lib/capture-handoff";
import {
  getPhoto,
  insertMessage,
  listMessages,
  listPhotos,
  photoSource,
  type ChatMessage,
  type Photo,
} from "@/lib/photos";
import { askOnDevice, type AskResult } from "../../../modules/on-device-model";

export default function AskScreen() {
  const [availability, setAvailability] = useState<AskResult | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [draft, setDraft] = useState("");
  const [attachment, setAttachment] = useState<Photo | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    try {
      const [status, thread, library] = await Promise.all([
        askOnDevice({ probe: true }),
        listMessages(),
        listPhotos(),
      ]);
      setAvailability(status);
      setMessages(thread);
      setPhotos(library);
      const pending = takePendingCapture();
      if (pending) {
        const photo = await getPhoto(pending);
        if (photo) setAttachment(photo);
      }
      setError("");
    } catch {
      setError("Ask AI could not be loaded.");
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload]),
  );

  const canSend =
    !sending &&
    availability?.available === true &&
    (draft.trim().length > 0 || attachment != null);

  async function send() {
    if (!canSend) return;
    const text = draft.trim();
    const photo = attachment;
    setSending(true);
    setError("");
    try {
      await insertMessage({
        role: "user",
        text,
        photoId: photo?.id ?? null,
      });
      setDraft("");
      setAttachment(null);
      const result = await askOnDevice({
        text,
        imageUri: photo?.uri,
        imageBytes: photo?.bytes,
      });
      if (!result.available) setAvailability(result);
      await insertMessage({
        role: "assistant",
        text: result.text,
        photoId: null,
      });
      setMessages(await listMessages());
    } catch {
      setError("The model could not answer. Nothing was sent off this phone.");
    } finally {
      setSending(false);
    }
  }

  async function choosePhoto() {
    try {
      setPhotos(await listPhotos());
      setPickerOpen(true);
    } catch {
      setError("Photos could not be loaded.");
    }
  }

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.safe}>
      <StatusBar style="light" />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          Platform.OS === "web" ? styles.webContent : null,
        ]}
      >
        <Text style={styles.title}>Ask AI</Text>
        <Text style={styles.tagline}>Your photo never leaves your phone.</Text>
        {availability && !availability.available ? (
          <View style={styles.unavailable}>
            <Text style={styles.unavailableText}>{availability.text}</Text>
          </View>
        ) : null}
        {messages.length === 0 ? (
          <Text style={styles.empty}>
            Ask about a photo saved on this phone.
          </Text>
        ) : (
          messages.map((message) => (
            <MessageRow key={message.id} message={message} />
          ))
        )}
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </ScrollView>
      <View style={styles.composer}>
        {attachment ? (
          <View style={styles.attachment}>
            {photoSource(attachment) ? (
              <Image
                source={{ uri: photoSource(attachment) ?? undefined }}
                style={styles.attachmentImage}
                contentFit="cover"
              />
            ) : null}
            <Pressable
              accessibilityRole="button"
              onPress={() => setAttachment(null)}
            >
              <Text style={styles.link}>Remove</Text>
            </Pressable>
          </View>
        ) : null}
        <TextInput
          value={draft}
          onChangeText={setDraft}
          placeholder="Ask about a skin photo"
          placeholderTextColor={Brand.textMuted}
          selectionColor={Brand.primary}
          keyboardAppearance="dark"
          multiline
          style={styles.input}
        />
        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              router.push({ pathname: "/capture", params: { attach: "1" } })
            }
          >
            <Text style={styles.link}>Take photo</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => void choosePhoto()}
          >
            <Text style={styles.link}>Choose photo</Text>
          </Pressable>
        </View>
        <View
          pointerEvents={canSend ? "auto" : "none"}
          style={canSend ? null : styles.disabled}
        >
          <Button
            label={sending ? "Sending" : "Send"}
            onPress={() => void send()}
          />
        </View>
      </View>
      {pickerOpen ? (
        <View style={styles.picker}>
          <SafeAreaView
            edges={["top", "left", "right", "bottom"]}
            style={styles.pickerSafe}
          >
            <View style={styles.pickerHeader}>
              <Text style={styles.pickerTitle}>Saved photos</Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => setPickerOpen(false)}
              >
                <Text style={styles.link}>Close</Text>
              </Pressable>
            </View>
            {photos.length === 0 ? (
              <Text style={styles.empty}>No photos yet.</Text>
            ) : null}
            <View style={styles.pickerGrid}>
              {photos.map((photo) => {
                const source = photoSource(photo);
                return (
                  <Pressable
                    key={photo.id}
                    accessibilityRole="button"
                    accessibilityLabel="Choose photo"
                    onPress={() => {
                      setAttachment(photo);
                      setPickerOpen(false);
                    }}
                    style={styles.tile}
                  >
                    {source ? (
                      <Image
                        source={{ uri: source }}
                        style={styles.image}
                        contentFit="cover"
                      />
                    ) : null}
                  </Pressable>
                );
              })}
            </View>
          </SafeAreaView>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

function MessageRow({ message }: { message: ChatMessage }) {
  return (
    <View
      style={[
        styles.message,
        message.role === "user" ? styles.userMessage : styles.assistantMessage,
      ]}
    >
      {message.photoUri ? (
        <Image
          source={{ uri: message.photoUri }}
          style={styles.messageImage}
          contentFit="cover"
        />
      ) : null}
      {message.photoRemoved ? (
        <Text style={styles.removed}>Photo removed.</Text>
      ) : null}
      {message.text ? (
        <Text style={styles.messageText}>{message.text}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Brand.background,
  },
  scroll: {
    flex: 1,
  },
  content: {
    width: "100%",
    maxWidth: MaxContentWidth,
    alignSelf: "center",
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    paddingBottom: Spacing.three,
    gap: Spacing.three,
  },
  webContent: {
    paddingTop: Spacing.six + Spacing.three,
  },
  title: {
    color: Brand.textPrimary,
    fontSize: 32,
    lineHeight: 40,
    fontWeight: 600,
  },
  tagline: {
    color: Brand.textPrimary,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: 600,
  },
  unavailable: {
    backgroundColor: Brand.surface,
    borderColor: Brand.border,
    borderWidth: 1,
    borderRadius: Spacing.three,
    padding: Spacing.three,
  },
  unavailableText: {
    color: Brand.textSecondary,
    fontSize: 16,
    lineHeight: 24,
  },
  empty: {
    color: Brand.textMuted,
    fontSize: 16,
    lineHeight: 24,
  },
  error: {
    color: Brand.error,
    fontSize: 14,
    lineHeight: 20,
  },
  message: {
    maxWidth: "88%",
    borderRadius: Spacing.three,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  userMessage: {
    alignSelf: "flex-end",
    backgroundColor: Brand.surfaceElevated,
  },
  assistantMessage: {
    alignSelf: "flex-start",
    backgroundColor: Brand.surface,
  },
  messageText: {
    color: Brand.textPrimary,
    fontSize: 16,
    lineHeight: 24,
  },
  removed: {
    color: Brand.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  messageImage: {
    width: 160,
    height: 160,
    borderRadius: Spacing.two,
    backgroundColor: Brand.background,
  },
  composer: {
    width: "100%",
    maxWidth: MaxContentWidth,
    alignSelf: "center",
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.three,
    gap: Spacing.two,
  },
  input: {
    minHeight: 48,
    maxHeight: 120,
    color: Brand.textPrimary,
    fontSize: 16,
    lineHeight: 22,
    backgroundColor: Brand.surface,
    borderWidth: 1,
    borderColor: Brand.border,
    borderRadius: Spacing.three,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  link: {
    color: Brand.textSecondary,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: 600,
  },
  disabled: {
    opacity: 0.4,
  },
  attachment: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
  },
  attachmentImage: {
    width: 64,
    height: 64,
    borderRadius: Spacing.two,
    backgroundColor: Brand.surface,
  },
  picker: {
    ...StyleSheet.absoluteFill,
    backgroundColor: Brand.background,
  },
  pickerSafe: {
    flex: 1,
    paddingHorizontal: Spacing.four,
    gap: Spacing.three,
  },
  pickerHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  pickerTitle: {
    color: Brand.textPrimary,
    fontSize: 20,
    lineHeight: 28,
    fontWeight: 600,
  },
  pickerGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.one,
  },
  tile: {
    width: "32%",
    aspectRatio: 1,
    borderRadius: Spacing.two,
    overflow: "hidden",
    backgroundColor: Brand.surface,
  },
  image: {
    width: "100%",
    height: "100%",
  },
});
