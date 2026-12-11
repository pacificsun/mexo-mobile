export async function persistCapture(): Promise<string> {
  throw new Error("Web photos are stored in the database.");
}

export function deleteStoredFile(): void {}

export function deleteTempFile(): void {}
