import { useEffect, useState } from 'react';
import { getPlacesByIds, type Place } from '@/lib/api';
import { createStore, useStore } from '@/lib/store';

/** 앱을 켜 둔 동안 화면들이 함께 쓴다 */
const store = createStore<Record<string, Place | null>>({});

/** 받은 ID 순서대로, 아직 모르는 장소만 불러온다. place 가 null 이면 서버에 없는 장소, undefined 면 아직 못 받은 장소다 */
export function usePlaces(ids: string[]) {
  const known = useStore(store);
  const [attempt, setAttempt] = useState(0);
  const [failedKey, setFailedKey] = useState<string | null>(null);

  const missing = [...new Set(ids)].filter((id) => !(id in known)).join(',');
  const key = `${attempt} ${missing}`;

  useEffect(() => {
    if (!missing) return;
    const controller = new AbortController();
    const wanted = missing.split(',');
    getPlacesByIds(wanted, controller.signal).then(
      (places) => {
        if (controller.signal.aborted) return;
        const found = new Map(places.map((p) => [p.contentId, p]));
        store.set({ ...store.get(), ...Object.fromEntries(wanted.map((id) => [id, found.get(id) ?? null])) });
      },
      () => {
        if (!controller.signal.aborted) setFailedKey(key);
      },
    );
    return () => controller.abort();
  }, [key, missing]);

  return {
    rows: ids.map((id) => ({ id, place: known[id] })),
    failed: Boolean(missing) && failedKey === key,
    retry: () => setAttempt((n) => n + 1),
  };
}
