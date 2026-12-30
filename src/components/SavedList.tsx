import { FlatList, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { usePlaces } from '@/hooks/usePlaces';
import { reloadSaved, useSaved } from '@/hooks/useSaved';
import { color, GUTTER, text } from '@/theme';
import { PlaceRow } from './PlaceRow';
import { SaveButton } from './SaveButton';
import { Skeleton } from './Skeleton';
import { LoadError, StateView } from './StateView';
import { Text } from './Text';
import { useToastSpace } from './Toast';

export function SavedList() {
  const router = useRouter();
  const toastSpace = useToastSpace();
  const saved = useSaved();
  const { rows, failed, retry } = usePlaces(saved?.map((p) => p.id) ?? []);
  const loaded = rows.filter((row) => row.place !== undefined);
  const pending = rows.length > loaded.length;

  return (
    <View style={{ flex: 1 }}>
      <Text accessibilityRole="header" style={[text.title1, styles.title]}>저장</Text>
      <FlatList
        data={loaded}
        keyExtractor={(row) => row.id}
        renderItem={({ item }) => (item.place ? <PlaceRow place={item.place} /> : <MissingRow id={item.id} />)}
        contentContainerStyle={[styles.list, rows.length > 0 && { paddingBottom: toastSpace }]}
        ListEmptyComponent={
          saved === null ? <LoadError device onRetry={reloadSaved} /> : pending ? undefined : (
            <StateView
              title="아직 저장한 곳이 없어요"
              body="마음에 드는 장소의 북마크를 눌러 보세요"
              action={{ label: '여행 글 보러 가기', onPress: () => router.dismissTo('/') }}
            />
          )
        }
        ListFooterComponent={
          !pending ? undefined : failed ? <LoadError onRetry={retry} /> : <View style={styles.loading}><Skeleton bars={[{ height: 64 }, { height: 64 }]} /></View>
        }
      />
    </View>
  );
}

/** 서버에서 사라진 장소도 줄을 남겨 직접 해제할 수 있게 한다 */
function MissingRow({ id }: { id: string }) {
  return (
    <View style={styles.missing}>
      <Text style={[text.body, { flex: 1, color: color.sub }]}>지금은 볼 수 없는 장소예요</Text>
      <SaveButton id={id} name="볼 수 없는 장소" />
    </View>
  );
}

const styles = StyleSheet.create({
  title: { paddingHorizontal: GUTTER, paddingTop: 12, paddingBottom: 16 },
  list: { flexGrow: 1, gap: 12, paddingHorizontal: GUTTER - 4, paddingBottom: 48 },
  loading: { marginHorizontal: 4 - GUTTER },
  missing: { flexDirection: 'row', alignItems: 'center', minHeight: 72, paddingLeft: 4 },
});
