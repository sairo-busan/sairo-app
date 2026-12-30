import { useLocalSearchParams } from 'expo-router';
import { DetailScreen } from '@/components/DetailScreen';
import { PlaceBody } from '@/components/PlaceBody';
import { Skeleton } from '@/components/Skeleton';
import { LoadError, StateView } from '@/components/StateView';
import { useQuery } from '@/hooks/useQuery';
import type { PlaceDetail } from '@/lib/api';

export default function PlaceScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useQuery<PlaceDetail>(`/api/place/${id}`);

  if (query.status !== 'ok') {
    return (
      <DetailScreen>
        {query.status === 'loading' && <Skeleton bars={[{ height: 240 }, { height: 38, width: '60%' }, { height: 24, width: '80%' }]} />}
        {query.status === 'error' && <LoadError onRetry={query.retry} />}
        {query.status === 'notFound' && <StateView title="장소를 찾을 수 없어요" body="장소 정보가 아직 준비되지 않았어요" />}
      </DetailScreen>
    );
  }

  const place = query.data;
  return (
    <DetailScreen photo={place.images[0] ?? null} photoHeight={240}>
      <PlaceBody place={place} />
    </DetailScreen>
  );
}
