import Storage from 'expo-sqlite/kv-store';
import { router } from 'expo-router';
import { hideToast, showToast } from '@/components/Toast';
import { persisted } from '@/lib/persisted';
import { parseSaved, withSaved } from '@/lib/saved';
import { useStore } from '@/lib/store';

/** 저장한 장소와 같은 모양으로 영상 ID 와 시각을 둔다 */
const liked = persisted(Storage, 'liked_videos', parseSaved);

export const useLiked = (id: string) => useStore(liked.store)?.some((video) => video.id === id) ?? false;

/** 최근 좋아요순. null 이면 기기에서 읽지 못한 것이다 */
export const useLikedVideos = () => useStore(liked.store);

export function reloadLiked() {
  if (!liked.load()) showToast('불러오지 못했어요');
}

export function setVideoLiked(id: string, on: boolean) {
  try {
    liked.update((videos) => withSaved(videos, id, on));
    if (on) showToast('영상을 좋아요에 담았어요', { label: '목록 보기', onPress: () => router.navigate('/liked') });
    else hideToast();
  } catch {
    showToast('기기에 저장하지 못했어요. 다시 눌러 주세요', { label: '다시 시도', onPress: () => setVideoLiked(id, on) });
  }
}
