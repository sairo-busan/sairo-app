import type { Video } from '@/lib/api';
import { useQuery } from './useQuery';

/** 장소가 나온 영상 중 앱에서 재생할 수 있는 것 */
export function usePlaceVideos(placeId: string) {
  const query = useQuery<Video[]>(`/api/place/${placeId}/videos`);
  return { status: query.status, retry: query.retry, videos: query.status === 'ok' ? query.data.filter((video) => video.embeddable) : [] };
}
