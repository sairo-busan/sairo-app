import Storage from 'expo-sqlite/kv-store';
import { openCourseSheet } from '@/components/CourseSheet';
import { hideToast, showToast } from '@/components/Toast';
import { withObjectParticle } from '@/lib/display';
import { persisted } from '@/lib/persisted';
import { parseSaved, withSaved } from '@/lib/saved';
import { useStore } from '@/lib/store';

const saved = persisted(Storage, 'saved_places', parseSaved);

/** null 이면 기기에서 읽지 못한 것이다 */
export const useSaved = () => useStore(saved.store);

export function reloadSaved() {
  if (!saved.load()) showToast('불러오지 못했어요');
}

export function setPlaceSaved(id: string, name: string, on: boolean) {
  try {
    saved.update((places) => withSaved(places, id, on));
  } catch {
    showToast('기기에 저장하지 못했어요. 다시 눌러 주세요', {
      label: '다시 시도',
      onPress: () => setPlaceSaved(id, name, on),
    });
    return;
  }
  if (on) showToast(`${withObjectParticle(name)} 저장했어요`, { label: '코스에 담기', onPress: () => openCourseSheet(id) });
  else hideToast();
}
