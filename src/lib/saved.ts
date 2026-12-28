export type SavedPlace = { id: string; savedAt: string };

const isSavedPlace = (v: unknown): v is SavedPlace =>
  typeof v === 'object' &&
  v !== null &&
  typeof (v as SavedPlace).id === 'string' &&
  typeof (v as SavedPlace).savedAt === 'string';

/** 최근 저장순. 읽을 수 없는 값은 버린다 */
export function parseSaved(raw: string | null): SavedPlace[] {
  try {
    const parsed: unknown = JSON.parse(raw ?? '[]');
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isSavedPlace).sort((a, b) => b.savedAt.localeCompare(a.savedAt));
  } catch {
    return [];
  }
}

export function toggleSaved(saved: SavedPlace[], id: string, now = new Date()): SavedPlace[] {
  return saved.some((p) => p.id === id)
    ? saved.filter((p) => p.id !== id)
    : [{ id, savedAt: now.toISOString() }, ...saved];
}
