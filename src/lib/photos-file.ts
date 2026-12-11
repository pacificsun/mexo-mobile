import { Directory, File, Paths } from "expo-file-system";

export async function persistCapture(
  id: string,
  tempUri: string,
): Promise<string> {
  const directory = new Directory(Paths.document, "photos");
  if (!directory.exists) {
    directory.create({ intermediates: true, idempotent: true });
  }
  const destination = new File(directory, `${id}.jpg`);
  await new File(tempUri).copy(destination);
  return destination.uri;
}

export function deleteStoredFile(uri: string | null): void {
  if (!uri) return;
  try {
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch {
    return;
  }
}

export function deleteTempFile(uri: string | null): void {
  deleteStoredFile(uri);
}
