import Storage from 'expo-sqlite/kv-store';
import { showToast } from '@/components/Toast';
import { withObjectParticle } from '@/lib/display';
import { parseSaved, toggleSaved, type SavedPlace } from '@/lib/saved';
import { createStore, useStore } from '@/lib/store';

const KEY = 'saved_places';

function readInitial(): SavedPlace[] {
  try {
    return parseSaved(Storage.getItemSync(KEY));
  } catch {
    return [];
  }
}

const store = createStore(readInitial());

export const useSaved = () => useStore(store);

/** 기기에 쓴 뒤에만 화면 상태를 바꾼다. 다시 읽고 쓰므로 처음 읽기에 실패했어도 기존 목록을 덮지 않는다 */
export function toggleSavedPlace(id: string, name: string) {
  try {
    const next = toggleSaved(parseSaved(Storage.getItemSync(KEY)), id);
    Storage.setItemSync(KEY, JSON.stringify(next));
    store.set(next);
    if (next.some((p) => p.id === id)) showToast(`${withObjectParticle(name)} 저장했어요`, { linkToSaved: true });
  } catch {
    showToast('기기에 저장하지 못했어요. 다시 눌러 주세요');
  }
}
