/** Image types people paste or attach as screenshots and photos. */
export const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'] as const;

const EXTENSIONS: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

/**
 * A readable name for a pasted image. Browsers call every pasted screenshot "image.png", so
 * they'd all look the same on the ticket: "screenshot-2026-12-07-1432-1.png" instead. Pure.
 */
export function pastedFileName(mimeType: string, when: Date, index: number): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  const stamp = `${when.getFullYear()}-${pad(when.getMonth() + 1)}-${pad(when.getDate())}-${pad(
    when.getHours(),
  )}${pad(when.getMinutes())}`;
  return `screenshot-${stamp}-${index + 1}.${EXTENSIONS[mimeType] ?? 'png'}`;
}

/** Image files from a paste (screenshots, copied images), renamed so they're told apart. */
export function imagesFromClipboard(data: DataTransfer | null, when = new Date()): File[] {
  if (!data) return [];
  const files = Array.from(data.files).filter((f) => (IMAGE_TYPES as readonly string[]).includes(f.type));
  return files.map((f, i) => new File([f], pastedFileName(f.type, when, i), { type: f.type }));
}
