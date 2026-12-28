import { useEffect, useState } from 'react';
import { getPlacesByIds, type Place } from '@/lib/api';
import { useSaved } from './useSaved';

/** 저장한 순서대로, 아직 모르는 장소만 불러온다. place 가 null 이면 서버에 없는 장소, undefined 면 아직 못 받은 장소다 */
export function useSavedRows() {
  const saved = useSaved();
  const [known, setKnown] = useState<Record<string, Place | null>>({});
  const [attempt, setAttempt] = useState(0);
  const [failedKey, setFailedKey] = useState<string | null>(null);

  const missing = saved.map((p) => p.id).filter((id) => !(id in known)).join(',');
  const key = `${attempt} ${missing}`;

  useEffect(() => {
    if (!missing) return;
    const controller = new AbortController();
    const ids = missing.split(',');
    getPlacesByIds(ids, controller.signal).then(
      (places) => {
        if (controller.signal.aborted) return;
        const found = new Map(places.map((p) => [p.contentId, p]));
        setKnown((prev) => ({ ...prev, ...Object.fromEntries(ids.map((id) => [id, found.get(id) ?? null])) }));
      },
      () => {
        if (!controller.signal.aborted) setFailedKey(key);
      },
    );
    return () => controller.abort();
  }, [key, missing]);

  return {
    rows: saved.map(({ id }) => ({ id, place: known[id] })),
    failed: Boolean(missing) && failedKey === key,
    retry: () => setAttempt((n) => n + 1),
  };
}
