import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Play } from 'lucide-react-native';
import type { Video } from '@/lib/api';
import { joinMeta, playTime } from '@/lib/display';
import { color, radius, text } from '@/theme';
import { Photo } from './Photo';
import { Text } from './Text';

/** from 은 이 카드가 놓인 장소, where 는 영상에 나온 장소 이름이다 */
export function VideoCard({ video, from, where, width, height }: { video: Video; from?: string; where?: string; width: number; height: number }) {
  const router = useRouter();
  const { fontScale } = useWindowDimensions();
  const time = playTime(video.duration);
  const meta = joinMeta(video.channelTitle, !!video.placeCount && `장소 ${video.placeCount}곳`);
  return (
    <Pressable
      onPress={() => router.navigate({ pathname: '/video/[id]', params: { id: video.videoId, from } })}
      accessibilityRole="button"
      accessibilityLabel={[where, video.title, meta, time].filter(Boolean).join(', ')}
      style={({ pressed }) => [{ width, gap: 4 }, pressed && { opacity: 0.8 }]}
    >
      <View style={[styles.thumb, { height }]}>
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
      {where && <Text style={[text.caption, { color: color.ink, fontWeight: '700' }]}>{where}</Text>}
      <Text numberOfLines={fontScale > 1.3 ? 3 : 2} style={text.label}>{video.title}</Text>
      <Text style={text.caption}>{meta}</Text>
    </Pressable>
  );
}

/** 불러오는 동안 VideoCard 자리에 두는 회색 면. 글자 크기를 키워도 줄 높이가 같게 빈 글자로 자리를 잡는다. where 는 장소 이름 줄을 둘지 여부다 */
export function VideoCardSkeleton({ where, width, height }: { where?: boolean; width: number; height: number }) {
  const big = useWindowDimensions().fontScale > 1.3;
  return (
    <View style={{ width, gap: 4 }}>
      <View style={[styles.blank, styles.thumb, { height }]} />
      {where && <Text style={[text.caption, styles.blank, { width: big ? '100%' : '60%' }]}>{big ? ' \n ' : ' '}</Text>}
      <Text style={[text.label, styles.blank]}>{big ? ' \n \n ' : ' \n '}</Text>
      <Text style={[text.caption, styles.blank, { width: '40%' }]}>{' '}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  blank: { borderRadius: radius.md, backgroundColor: color.surface },
  thumb: { marginBottom: 4, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderRadius: radius.lg },
  play: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: radius.full, backgroundColor: 'rgba(16,19,24,0.6)' },
  time: { position: 'absolute', right: 6, bottom: 6, paddingHorizontal: 6, paddingVertical: 2, borderRadius: radius.full, backgroundColor: 'rgba(16,19,24,0.7)' },
});
