import { useLocalSearchParams } from 'expo-router';
import { BackHeader } from '@/components/BackHeader';
import { PlacesMap } from '@/components/PlacesMap';
import { Skeleton } from '@/components/Skeleton';
import { LoadError, StateView } from '@/components/StateView';
import { useQuery } from '@/hooks/useQuery';
import type { Article } from '@/lib/api';

export default function ArticleMapScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useQuery<Article>(`/api/curations/${id}`);
  if (query.status !== 'ok') {
    return (
      <BackHeader>
        {query.status === 'loading' && <Skeleton bars={[{ height: 320 }, { height: 52 }, { height: 52 }]} />}
        {query.status === 'error' && <LoadError onRetry={query.retry} />}
        {query.status === 'notFound' && <StateView title="글을 찾을 수 없어요" body="글이 내려갔거나 주소가 바뀌었어요" />}
      </BackHeader>
    );
  }
  const { title, places } = query.data;
  return <PlacesMap title={title} groups={[{ heading: `이 글에 나온 장소 ${places.length}곳`, rows: places.map((place) => ({ id: place.contentId, place })) }]} />;
}
