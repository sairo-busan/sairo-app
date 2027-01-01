import { FlatList, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Heart } from 'lucide-react-native';
import { BackHeader } from '@/components/BackHeader';
import { LikeButton } from '@/components/LikeButton';
import { LoadError, StateView } from '@/components/StateView';
import { Text } from '@/components/Text';
import { VideoCard } from '@/components/VideoCard';
import { reloadLiked, useLikedVideos } from '@/hooks/useLiked';
import { useQuery } from '@/hooks/useQuery';
import type { VideoDetail } from '@/lib/api';
import { color, GUTTER, radius, text } from '@/theme';

const GAP = 12;

export default function LikedVideos() {
  const liked = useLikedVideos();
  const width = (useWindowDimensions().width - GUTTER * 2 - GAP) / 2;
  return (
    <BackHeader>
      <Text accessibilityRole="header" style={[text.title1, styles.title]}>좋아요한 영상</Text>
      <FlatList
        data={liked ?? []}
        numColumns={2}
        keyExtractor={(video) => video.id}
        renderItem={({ item }) => <LikedVideo id={item.id} width={width} />}
        columnWrapperStyle={{ gap: GAP }}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          liked === null ? (
            <LoadError device onRetry={reloadLiked} />
          ) : (
            <StateView Icon={Heart} title="아직 좋아요한 영상이 없어요" body="영상에서 하트를 누르면 여기에 모여요" />
          )
        }
      />
    </BackHeader>
  );
}

function LikedVideo({ id, width }: { id: string; width: number }) {
  const query = useQuery<VideoDetail>(`/api/videos/${id}`);
  if (query.status === 'ok') return <VideoCard video={query.data} width={width} height={width} />;
  if (query.status === 'loading') return <View accessible accessibilityLabel="불러오고 있어요" style={[styles.box, { width, minHeight: width }]} />;
  return (
    <View style={[styles.box, { width, minHeight: width }]}>
      <Text style={[text.label, styles.message]}>{query.status === 'notFound' ? '지금은 볼 수 없는 영상이에요' : '불러오지 못했어요'}</Text>
      {query.status === 'notFound' ? (
        <LikeButton id={id} />
      ) : (
        <Pressable onPress={query.retry} accessibilityRole="button" style={({ pressed }) => [styles.retry, pressed && { backgroundColor: color.hair }]}>
          <Text style={[text.label, { fontWeight: '700' }]}>다시 시도</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  title: { paddingHorizontal: GUTTER, paddingTop: 16, paddingBottom: 16 },
  list: { flexGrow: 1, rowGap: 22, paddingHorizontal: GUTTER, paddingBottom: 48 },
  box: { alignItems: 'center', justifyContent: 'center', gap: 4, padding: 12, borderRadius: radius.lg, backgroundColor: color.surface },
  message: { textAlign: 'center', color: color.subOnSurface },
  retry: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 14, borderRadius: radius.md },
});
