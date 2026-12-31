import { BackHeader } from '@/components/BackHeader';
import { PlacesMap } from '@/components/PlacesMap';
import { Skeleton } from '@/components/Skeleton';
import { LoadError, StateView } from '@/components/StateView';
import { usePlaces } from '@/hooks/usePlaces';
import { reloadSaved, useSaved } from '@/hooks/useSaved';

export default function SavedMapScreen() {
  const saved = useSaved();
  const { rows, failed, retry } = usePlaces(saved?.map((p) => p.id) ?? []);
  const pending = rows.some((row) => row.place === undefined);
  if (pending || rows.length === 0) {
    return (
      <BackHeader>
        {!saved && <LoadError device onRetry={reloadSaved} />}
        {saved && !pending && <StateView title="아직 저장한 곳이 없어요" body="마음에 드는 장소의 북마크를 눌러 보세요" />}
        {pending && (failed ? <LoadError onRetry={retry} /> : <Skeleton bars={[{ height: 320 }, { height: 52 }, { height: 52 }]} />)}
      </BackHeader>
    );
  }
  return <PlacesMap title="저장한 곳" plain groups={[{ heading: `장소 ${rows.length}곳`, rows: rows.map(({ id, place }) => ({ id, place: place ?? null })) }]} />;
}
