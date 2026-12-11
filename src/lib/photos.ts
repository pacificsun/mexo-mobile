import { Platform } from "react-native";

import { getDatabase } from "@/lib/db";
import { createId } from "@/lib/id";
import {
  deleteStoredFile,
  deleteTempFile,
  persistCapture,
} from "@/lib/photos-file";

export type Photo = {
  id: string;
  createdAt: number;
  description: string | null;
  uri: string | null;
  bytes: Uint8Array | null;
};

export type ChatMessage = {
  id: string;
  createdAt: number;
  role: "user" | "assistant";
  text: string;
  photoId: string | null;
  photoUri: string | null;
  photoRemoved: boolean;
};

type PhotoRow = {
  id: string;
  created_at: number;
  description: string | null;
  uri: string | null;
  bytes: unknown;
};

type MessageRow = {
  id: string;
  created_at: number;
  role: string;
  text: string;
  photo_id: string | null;
  photo_uri: string | null;
  photo_bytes: unknown;
};

export function normalizeDescription(value: string): string | null {
  const trimmed = value.trim().slice(0, 500);
  return trimmed.length === 0 ? null : trimmed;
}

export function photoSource(photo: {
  uri: string | null;
  bytes: Uint8Array | null;
}): string | null {
  if (photo.uri) return photo.uri;
  if (!photo.bytes || photo.bytes.length === 0) return null;
  return `data:image/jpeg;base64,${encodeBase64(photo.bytes)}`;
}

export async function listPhotos(): Promise<Photo[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<PhotoRow>(
    "SELECT id, created_at, description, uri, bytes FROM photos ORDER BY created_at DESC",
  );
  return rows.map(mapPhoto);
}

export async function getPhoto(id: string): Promise<Photo | null> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<PhotoRow>(
    "SELECT id, created_at, description, uri, bytes FROM photos WHERE id = ?",
    id,
  );
  return row ? mapPhoto(row) : null;
}

export async function saveCapture(input: {
  tempUri: string;
  base64?: string;
  description: string;
}): Promise<string> {
  const id = createId();
  const description = normalizeDescription(input.description);
  if (Platform.OS === "web") {
    await insertPhoto({
      id,
      description,
      uri: null,
      bytes: decodeJpeg(input.base64 ?? input.tempUri),
    });
    return id;
  }
  const uri = await persistCapture(id, input.tempUri);
  try {
    await insertPhoto({ id, description, uri, bytes: null });
  } catch (error) {
    deleteStoredFile(uri);
    throw error;
  }
  deleteTempFile(input.tempUri);
  return id;
}

export async function deletePhoto(id: string): Promise<void> {
  const photo = await getPhoto(id);
  const db = await getDatabase();
  await db.runAsync("DELETE FROM photos WHERE id = ?", id);
  if (Platform.OS !== "web") deleteStoredFile(photo?.uri ?? null);
}

export async function listMessages(): Promise<ChatMessage[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<MessageRow>(`
    SELECT
      messages.id,
      messages.created_at,
      messages.role,
      messages.text,
      messages.photo_id,
      photos.uri AS photo_uri,
      photos.bytes AS photo_bytes
    FROM messages
    LEFT JOIN photos ON photos.id = messages.photo_id
    ORDER BY messages.created_at ASC
  `);
  return rows.map((row) => {
    const bytes = readBytes(row.photo_bytes);
    const photoUri =
      row.photo_uri ?? (bytes ? photoSource({ uri: null, bytes }) : null);
    return {
      id: row.id,
      createdAt: Number(row.created_at),
      role: row.role === "assistant" ? "assistant" : "user",
      text: row.text,
      photoId: row.photo_id,
      photoUri,
      photoRemoved: row.photo_id != null && photoUri == null,
    };
  });
}

export async function insertMessage(input: {
  role: "user" | "assistant";
  text: string;
  photoId: string | null;
}): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    "INSERT INTO messages (id, created_at, role, text, photo_id) VALUES (?, ?, ?, ?, ?)",
    createId(),
    Date.now(),
    input.role,
    input.text,
    input.photoId,
  );
}

async function insertPhoto(input: {
  id: string;
  description: string | null;
  uri: string | null;
  bytes: Uint8Array | null;
}): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    "INSERT INTO photos (id, created_at, description, uri, bytes) VALUES (?, ?, ?, ?, ?)",
    input.id,
    Date.now(),
    input.description,
    input.uri,
    input.bytes,
  );
}

function mapPhoto(row: PhotoRow): Photo {
  return {
    id: row.id,
    createdAt: Number(row.created_at),
    description: row.description,
    uri: row.uri,
    bytes: readBytes(row.bytes),
  };
}

function readBytes(value: unknown): Uint8Array | null {
  if (value == null) return null;
  if (value instanceof Uint8Array) return value;
  if (value instanceof ArrayBuffer) return new Uint8Array(value);
  if (Array.isArray(value) && value.every((item) => typeof item === "number")) {
    return Uint8Array.from(value);
  }
  return null;
}

function decodeJpeg(value: string): Uint8Array {
  const payload = value.includes(",")
    ? value.slice(value.indexOf(",") + 1)
    : value;
  const binary = atob(payload);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

function encodeBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunk = 0x8000;
  for (let index = 0; index < bytes.length; index += chunk) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunk));
  }
  return btoa(binary);
}
