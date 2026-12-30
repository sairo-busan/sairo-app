import { ScrollView, StyleSheet, View } from 'react-native';
import { useQuery } from '@/hooks/useQuery';
import type { Video } from '@/lib/api';
import { GUTTER, radius, text } from '@/theme';
import { Skeleton } from './Skeleton';
import { LoadError, StateView } from './StateView';
import { Text } from './Text';
import { VideoCard } from './VideoCard';

const WIDTH = 140;
const HEIGHT = 168;

/** 영상의 순서는 서버가 정한다 */
export function TrendTab() {
  const hot = useQuery<Video[]>('/api/videos?section=hot');
  const food = useQuery<Video[]>('/api/videos?section=busan-food');
  const rows = [{ title: '지금 핫한 영상', query: hot }, { title: '맛집 모아보기', query: food }]
    .filter(({ query }) => query.status !== 'ok' || query.data.length > 0);

  if (rows.length === 0) return <StateView title="아직 보여 드릴 영상이 없어요" />;
  return (
    <ScrollView contentContainerStyle={styles.content}>
      {rows.map(({ title, query }) => (
        <View key={title} style={{ gap: 12 }}>
          <Text accessibilityRole="header" style={[text.title3, { paddingHorizontal: GUTTER }]}>{title}</Text>
          {query.status === 'loading' && <Skeleton bars={[{ height: HEIGHT, round: radius.lg }, { height: 20, width: '40%' }]} />}
          {(query.status === 'error' || query.status === 'notFound') && <LoadError onRetry={query.retry} />}
          {query.status === 'ok' && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cards}>
              {query.data.map((video) => <VideoCard key={video.videoId} video={video} width={WIDTH} height={HEIGHT} />)}
            </ScrollView>
          )}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { gap: 32, paddingTop: 24, paddingBottom: 48 },
  cards: { gap: 12, paddingHorizontal: GUTTER },
});
