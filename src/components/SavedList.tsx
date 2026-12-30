import { FlatList, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Bookmark } from 'lucide-react-native';
import { usePlaces } from '@/hooks/usePlaces';
import { reloadSaved, useSaved } from '@/hooks/useSaved';
import { toPins } from '@/lib/display';
import { openPick } from '@/lib/homeTab';
import { GUTTER } from '@/theme';
import { MapButton } from './MapButton';
import { MissingRow, PlaceRow } from './PlaceRow';
import { Skeleton } from './Skeleton';
import { LoadError, StateView } from './StateView';
import { useToastSpace } from './Toast';

export function SavedList() {
  const router = useRouter();
  const toastSpace = useToastSpace();
  const saved = useSaved();
  const { rows, failed, retry } = usePlaces(saved?.map((p) => p.id) ?? []);
  const loaded = rows.filter((row) => row.place !== undefined);
  const pending = rows.length > loaded.length;
  const hasMap = toPins(loaded.map((row) => row.place ?? null)).length > 0;

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={loaded}
        keyExtractor={(row) => row.id}
        renderItem={({ item }) => (item.place ? <PlaceRow place={item.place} /> : <MissingRow id={item.id} />)}
        contentContainerStyle={[styles.list, rows.length > 0 && { paddingBottom: Math.max(toastSpace, 80) }]}
        ListEmptyComponent={
          saved === null ? <LoadError device onRetry={reloadSaved} /> : pending ? undefined : (
            <StateView
              Icon={Bookmark}
              title="아직 저장한 곳이 없어요"
              body="마음에 드는 장소의 북마크를 눌러 보세요"
              action={{ label: '여행 글 보러 가기', onPress: openPick }}
            />
          )
        }
        ListFooterComponent={
          !pending ? undefined : failed ? <LoadError onRetry={retry} /> : <View style={styles.loading}><Skeleton bars={[{ height: 64 }, { height: 64 }]} /></View>
        }
      />
      {hasMap && (
        <View pointerEvents="box-none" style={styles.map}>
          <MapButton onPress={() => router.navigate('/saved-map')} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { flexGrow: 1, gap: 12, paddingTop: 16, paddingHorizontal: GUTTER - 4, paddingBottom: 48 },
  map: { position: 'absolute', left: 0, right: 0, bottom: 16, alignItems: 'center' },
  loading: { marginHorizontal: 4 - GUTTER },
});
