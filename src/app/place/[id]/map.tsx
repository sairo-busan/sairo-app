import { useLocalSearchParams } from 'expo-router';
import { BackHeader } from '@/components/BackHeader';
import { MapScreen } from '@/components/MapScreen';
import { Skeleton } from '@/components/Skeleton';
import { LoadError, StateView } from '@/components/StateView';
import { usePlaces } from '@/hooks/usePlaces';

/** 이 장소를 고른 채로 여는 지도 */
export default function PlaceMapScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { rows: [{ place }], failed, retry } = usePlaces([id]);
  if (place) return <MapScreen start={place} />;
  return (
    <BackHeader>
      {place === null && <StateView title="장소를 찾을 수 없어요" body="장소 정보가 아직 준비되지 않았어요" />}
      {place === undefined && (failed ? <LoadError onRetry={retry} /> : <Skeleton bars={[{ height: 320 }, { height: 52 }]} />)}
    </BackHeader>
  );
}
