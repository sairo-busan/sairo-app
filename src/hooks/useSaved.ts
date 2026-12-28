import { router } from 'expo-router';
import Storage from 'expo-sqlite/kv-store';
import { hideToast, showToast } from '@/components/Toast';
import { withObjectParticle } from '@/lib/display';
import { parseSaved, withSaved, type SavedPlace } from '@/lib/saved';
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
export function setPlaceSaved(id: string, name: string, on: boolean) {
  try {
    const next = withSaved(parseSaved(Storage.getItemSync(KEY)), id, on);
    Storage.setItemSync(KEY, JSON.stringify(next));
    store.set(next);
  } catch {
    showToast('기기에 저장하지 못했어요. 다시 눌러 주세요', {
      label: '다시 시도',
      onPress: () => setPlaceSaved(id, name, on),
    });
    return;
  }
  if (on) showToast(`${withObjectParticle(name)} 저장했어요`, { label: '저장한 곳 보기', onPress: () => router.push('/saved-places') });
  else hideToast();
}
