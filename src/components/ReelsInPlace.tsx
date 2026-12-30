import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Play } from 'lucide-react-native';
import { useQuery } from '@/hooks/useQuery';
import type { Video } from '@/lib/api';
import { playTime } from '@/lib/display';
import { color, GUTTER, radius, text } from '@/theme';
import { Photo } from './Photo';
import { Text } from './Text';

/** 장소가 나온 영상 중 앱에서 재생할 수 있는 것. 없거나 조회에 실패하면 묶음을 통째로 뺀다 */
export function ReelsInPlace({ placeId }: { placeId: string }) {
  const router = useRouter();
  const { fontScale } = useWindowDimensions();
  const query = useQuery<Video[]>(`/api/place/${placeId}/videos`);
  const videos = query.status === 'ok' ? query.data.filter((video) => video.embeddable) : [];
  if (videos.length === 0) return null;
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={[text.title3, { paddingHorizontal: GUTTER }]}>이 장소가 나온 릴스</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.list}>
        {videos.map((video) => {
          const time = playTime(video.duration);
          return (
            <Pressable
              key={video.videoId}
              onPress={() => router.navigate({ pathname: '/video/[id]', params: { id: video.videoId, from: placeId } })}
              accessibilityRole="button"
              accessibilityLabel={[video.title, video.channelTitle, time].filter(Boolean).join(', ')}
              style={({ pressed }) => [styles.card, pressed && { opacity: 0.8 }]}
            >
              <View style={styles.thumb}>
                <Photo url={video.thumbnail} style={StyleSheet.absoluteFill} />
                <View style={styles.play}>
                  <Play size={16} color={color.page} fill={color.page} />
                </View>
                {time && (
                  <View style={styles.time}>
                    <Text style={[text.caption, { color: color.page }]}>{time}</Text>
                  </View>
                )}
              </View>
              <Text numberOfLines={fontScale > 1.3 ? 3 : 2} style={text.label}>{video.title}</Text>
              <Text style={text.caption}>{video.channelTitle}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 12, paddingTop: 24 },
  list: { gap: 10, paddingHorizontal: GUTTER },
  card: { width: 124, gap: 4 },
  thumb: { height: 186, marginBottom: 4, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderRadius: radius.lg },
  play: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: radius.full, backgroundColor: 'rgba(16,19,24,0.6)' },
  time: { position: 'absolute', right: 6, bottom: 6, paddingHorizontal: 6, paddingVertical: 2, borderRadius: radius.full, backgroundColor: 'rgba(16,19,24,0.7)' },
});
