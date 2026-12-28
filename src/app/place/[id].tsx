import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { DetailScreen } from '@/components/DetailScreen';
import { SaveButton } from '@/components/SaveButton';
import { Skeleton } from '@/components/Skeleton';
import { LoadError, StateView } from '@/components/StateView';
import { Text } from '@/components/Text';
import { useQuery } from '@/hooks/useQuery';
import type { PlaceDetail } from '@/lib/api';
import { color, GUTTER, text } from '@/theme';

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
    <DetailScreen photo={place.images[0]} photoHeight={240}>
      <View style={styles.head}>
        <View style={{ flex: 1, gap: 4 }}>
          <Text accessibilityRole="header" style={text.title1}>{place.nameKo}</Text>
          {place.addr1 && <Text style={[text.body, { color: color.sub }]}>{place.addr1}</Text>}
        </View>
        <SaveButton id={place.contentId} name={place.nameKo} labeled />
      </View>
      {place.descKo && <Text style={[text.body, styles.desc]}>{place.descKo}</Text>}
    </DetailScreen>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingHorizontal: GUTTER, paddingTop: 20 },
  desc: { paddingHorizontal: GUTTER, paddingTop: 16 },
});
