import type { ComponentType, ReactNode } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, type StyleProp, type ViewStyle } from 'react-native';
import type { Video } from '@/lib/api';
import { GUTTER } from '@/theme';
import { VideoCard } from './VideoCard';

const GAP = 12;

/** 영상 2열 목록. from 과 whereOf 는 VideoCard 의 from, where 와 같다. 지도 시트 안에서는 Scroll 에 SheetScroll 을 준다 */
export function VideoGrid<T extends Video>({ videos, from, whereOf, Scroll = ScrollView }: { Scroll?: ComponentType<{ contentContainerStyle: StyleProp<ViewStyle>; children: ReactNode }>; videos: T[]; from?: string; whereOf?: (video: T) => string | undefined }) {
  const width = (useWindowDimensions().width - GUTTER * 2 - GAP) / 2;
  return (
    <Scroll contentContainerStyle={styles.grid}>
      {videos.map((video) => <VideoCard key={video.videoId} video={video} from={from} where={whereOf?.(video)} width={width} height={width} />)}
    </Scroll>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', columnGap: GAP, rowGap: 22, paddingHorizontal: GUTTER, paddingBottom: 88 },
});
