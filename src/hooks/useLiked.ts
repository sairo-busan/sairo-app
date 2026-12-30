import Storage from 'expo-sqlite/kv-store';
import { hideToast, showToast } from '@/components/Toast';
import { persisted } from '@/lib/persisted';
import { parseSaved, withSaved } from '@/lib/saved';
import { useStore } from '@/lib/store';

/** 저장한 장소와 같은 모양으로 영상 ID 와 시각을 둔다 */
const liked = persisted(Storage, 'liked_videos', parseSaved);

export const useLiked = (id: string) => useStore(liked.store)?.some((video) => video.id === id) ?? false;

export function setVideoLiked(id: string, on: boolean) {
  try {
    liked.update((videos) => withSaved(videos, id, on));
    hideToast();
  } catch {
    showToast('기기에 저장하지 못했어요. 다시 눌러 주세요', { label: '다시 시도', onPress: () => setVideoLiked(id, on) });
  }
}
