let pendingId: string | null = null;

export function setPendingCapture(id: string): void {
  pendingId = id;
}

export function takePendingCapture(): string | null {
  const id = pendingId;
  pendingId = null;
  return id;
}
