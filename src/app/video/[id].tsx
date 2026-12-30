import { StyleSheet, View } from 'react-native';
import { useCanGoBack, useLocalSearchParams, useRouter } from 'expo-router';
import { DetailScreen } from '@/components/DetailScreen';
import { LikeButton } from '@/components/LikeButton';
import { PlaceRow } from '@/components/PlaceRow';
import { Player } from '@/components/Player';
import { Skeleton } from '@/components/Skeleton';
import { LoadError, StateView } from '@/components/StateView';
import { Text } from '@/components/Text';
import { useQuery } from '@/hooks/useQuery';
import type { VideoDetail } from '@/lib/api';
import { color, GUTTER, text } from '@/theme';

/** from 은 이 영상을 연 장소다 */
export default function VideoScreen() {
  const { id, from } = useLocalSearchParams<{ id: string; from?: string }>();
  const router = useRouter();
  const canGoBack = useCanGoBack();
  const query = useQuery<VideoDetail>(`/api/videos/${id}`);

  if (query.status !== 'ok') {
    return (
      <DetailScreen>
        {query.status === 'loading' && <Skeleton bars={[{ height: 400 }, { height: 28, width: '80%' }, { height: 52 }, { height: 52 }]} />}
        {query.status === 'error' && <LoadError onRetry={query.retry} />}
        {query.status === 'notFound' && <StateView title="영상을 찾을 수 없어요" body="영상이 내려갔거나 주소가 바뀌었어요" />}
      </DetailScreen>
    );
  }

  const video = query.data;
  return (
    <DetailScreen>
      <Player video={video} />
      <View style={styles.info}>
        <View style={{ flex: 1, gap: 4 }}>
          <Text accessibilityRole="header" style={text.title3}>{video.title}</Text>
          <Text style={text.labelSm}>{`${video.channelTitle} · YouTube`}</Text>
        </View>
        <LikeButton id={video.videoId} />
      </View>
      {video.places.length > 0 && (
        <View style={styles.places}>
          <Text accessibilityRole="header" style={[text.bodyMedium, styles.count]}>{`영상 속 장소 ${video.places.length}곳`}</Text>
          {video.places.map((place) => (
            <PlaceRow
              key={place.contentId}
              place={place}
              inVideo
              onBack={place.contentId === from && canGoBack ? () => router.back() : undefined}
            />
          ))}
        </View>
      )}
    </DetailScreen>
  );
}

const styles = StyleSheet.create({
  info: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingLeft: GUTTER, paddingRight: GUTTER - 7, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: color.hair },
  places: { gap: 6, paddingHorizontal: GUTTER - 4, paddingTop: 16 },
  count: { paddingHorizontal: 4, fontWeight: '700' },
});
