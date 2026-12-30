import { StyleSheet } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { BackHeader } from '@/components/BackHeader';
import { Skeleton } from '@/components/Skeleton';
import { LoadError, StateView } from '@/components/StateView';
import { Text } from '@/components/Text';
import { VideoGrid } from '@/components/VideoGrid';
import { usePlaceVideos } from '@/hooks/usePlaceVideos';
import { GUTTER, text } from '@/theme';

export default function PlaceReelsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { status, videos, retry } = usePlaceVideos(id);
  return (
    <BackHeader>
      <Text accessibilityRole="header" style={[text.title1, styles.title]}>이 장소가 나온 릴스</Text>
      {status === 'loading' && <Skeleton bars={[{ height: 150 }, { height: 20, width: '60%' }]} />}
      {status === 'error' && <LoadError onRetry={retry} />}
      {(status === 'notFound' || (status === 'ok' && videos.length === 0)) && <StateView title="영상을 찾을 수 없어요" />}
      {videos.length > 0 && <VideoGrid videos={videos} from={id} />}
    </BackHeader>
  );
}

const styles = StyleSheet.create({ title: { paddingHorizontal: GUTTER, paddingTop: 16, paddingBottom: 16 } });
