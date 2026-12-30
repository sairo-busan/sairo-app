import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useRouter } from 'expo-router';
import { usePlaceVideos } from '@/hooks/usePlaceVideos';
import { color, GUTTER, radius, text } from '@/theme';
import { Text } from './Text';
import { VideoCard } from './VideoCard';

const WIDTH = 124;
const GAP = 10;

/** 없거나 조회에 실패하면 묶음을 통째로 뺀다. 가로 줄에 다 보이지 않을 때만 더보기를 둔다 */
export function ReelsInPlace({ placeId }: { placeId: string }) {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { videos } = usePlaceVideos(placeId);
  if (videos.length === 0) return null;
  const overflows = GUTTER * 2 + videos.length * (WIDTH + GAP) - GAP > width;
  return (
    <View style={styles.section}>
      <View style={styles.head}>
        <Text accessibilityRole="header" style={[text.title3, { flex: 1 }]}>이 장소가 나온 릴스</Text>
        {overflows && (
          <Pressable
            onPress={() => router.navigate({ pathname: '/place/[id]/reels', params: { id: placeId } })}
            accessibilityRole="button"
            accessibilityLabel="이 장소가 나온 릴스 더보기"
            style={({ pressed }) => [styles.more, pressed && { backgroundColor: color.surface }]}
          >
            <Text style={text.labelSm}>더보기</Text>
          </Pressable>
        )}
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.list}>
        {videos.map((video) => <VideoCard key={video.videoId} video={video} from={placeId} width={WIDTH} height={186} />)}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 2, paddingTop: 14 },
  head: { minHeight: 48, flexDirection: 'row', alignItems: 'center', paddingLeft: GUTTER, paddingRight: GUTTER - 12 },
  more: { minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12, borderRadius: radius.md },
  list: { gap: GAP, paddingHorizontal: GUTTER },
});
