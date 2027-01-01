import type { ComponentType, ReactNode } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View, type StyleProp, type ViewStyle } from 'react-native';
import type { Video } from '@/lib/api';
import { GUTTER } from '@/theme';
import { VideoCard, VideoCardSkeleton } from './VideoCard';

const GAP = 12;

const useCardWidth = () => (useWindowDimensions().width - GUTTER * 2 - GAP) / 2;

/** 영상 2열 목록. from 과 whereOf 는 VideoCard 의 from, where 와 같다. 지도 시트 안에서는 Scroll 에 SheetScroll 을 준다 */
export function VideoGrid<T extends Video>({ videos, from, whereOf, Scroll = ScrollView }: { Scroll?: ComponentType<{ contentContainerStyle: StyleProp<ViewStyle>; children: ReactNode }>; videos: T[]; from?: string; whereOf?: (video: T) => string | undefined }) {
  const width = useCardWidth();
  return (
    <Scroll contentContainerStyle={styles.grid}>
      {videos.map((video) => <VideoCard key={video.videoId} video={video} from={from} where={whereOf?.(video)} width={width} height={width} />)}
    </Scroll>
  );
}

export function VideoGridSkeleton({ where }: { where?: boolean }) {
  const width = useCardWidth();
  return (
    <View accessible accessibilityLabel="불러오고 있어요" style={styles.grid}>
      {[0, 1, 2, 3, 4, 5].map((i) => <VideoCardSkeleton key={i} where={where} width={width} height={width} />)}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', columnGap: GAP, rowGap: 22, paddingHorizontal: GUTTER, paddingBottom: 88 },
});
