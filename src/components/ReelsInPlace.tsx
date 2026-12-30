import { ScrollView, StyleSheet, View } from 'react-native';
import { useQuery } from '@/hooks/useQuery';
import type { Video } from '@/lib/api';
import { GUTTER, text } from '@/theme';
import { Text } from './Text';
import { VideoCard } from './VideoCard';

/** 장소가 나온 영상 중 앱에서 재생할 수 있는 것. 없거나 조회에 실패하면 묶음을 통째로 뺀다 */
export function ReelsInPlace({ placeId }: { placeId: string }) {
  const query = useQuery<Video[]>(`/api/place/${placeId}/videos`);
  const videos = query.status === 'ok' ? query.data.filter((video) => video.embeddable) : [];
  if (videos.length === 0) return null;
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={[text.title3, { paddingHorizontal: GUTTER }]}>이 장소가 나온 릴스</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.list}>
        {videos.map((video) => <VideoCard key={video.videoId} video={video} from={placeId} width={124} height={186} />)}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 12, paddingTop: 24 },
  list: { gap: 10, paddingHorizontal: GUTTER },
});
