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

/** 이미 그 상태면 그대로 둔다. 재시도가 겹쳐도 반대로 뒤집히거나 저장 시각이 바뀌지 않는다 */
export function withSaved(saved: SavedPlace[], id: string, on: boolean, now = new Date()): SavedPlace[] {
  if (saved.some((p) => p.id === id) === on) return saved;
  return on ? [{ id, savedAt: now.toISOString() }, ...saved] : saved.filter((p) => p.id !== id);
}
