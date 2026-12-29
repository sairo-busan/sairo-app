import type { ReactNode } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { ListPlus, Navigation, type LucideIcon } from 'lucide-react-native';
import { openCourseSheet } from '@/components/CourseSheet';
import { DetailScreen } from '@/components/DetailScreen';
import { SaveButton } from '@/components/SaveButton';
import { Skeleton } from '@/components/Skeleton';
import { LoadError, StateView } from '@/components/StateView';
import { Text } from '@/components/Text';
import { showToast } from '@/components/Toast';
import { useQuery } from '@/hooks/useQuery';
import type { PlaceDetail } from '@/lib/api';
import { directionsUrl, placeMeta } from '@/lib/display';
import { color, GUTTER, radius, text } from '@/theme';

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
  const meta = placeMeta(place);
  const tips = [place.tipsKo.route, place.tipsKo.photo, place.tipsKo.caution].filter((tip) => tip !== null);
  return (
    <DetailScreen photo={place.images[0] ?? null} photoHeight={240}>
      <View style={styles.head}>
        <Text accessibilityRole="header" style={text.title1}>{place.nameKo}</Text>
        {meta !== '' && <Text style={text.labelSm}>{meta}</Text>}
        {place.descKo && <Text style={text.body}>{place.descKo}</Text>}
      </View>
      <View style={styles.actions}>
        <View style={{ flex: 1 }}>
          <SaveButton id={place.contentId} name={place.nameKo} labeled />
        </View>
        <Action Icon={ListPlus} label="코스에 담기" onPress={() => openCourseSheet(place.contentId)} />
        <Action Icon={Navigation} label="길찾기" onPress={() => openDirections(place)} />
      </View>
      {tips.length > 0 && (
        <Section title="알아두면 좋아요">
          <View style={{ gap: 4 }}>
            {tips.map((tip) => (
              <View key={tip} style={styles.tip}>
                <Text accessible={false} style={text.body}>·</Text>
                <Text style={[text.body, { flex: 1 }]}>{tip}</Text>
              </View>
            ))}
          </View>
        </Section>
      )}
      {place.addr1 && (
        <Section title="위치">
          <Text style={text.body}>{place.addr1}</Text>
        </Section>
      )}
    </DetailScreen>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={text.title3}>{title}</Text>
      {children}
    </View>
  );
}

function openDirections(place: PlaceDetail) {
  Linking.openURL(directionsUrl(place)).catch(() => showToast('지도를 열지 못했어요'));
}

function Action({ Icon, label, onPress }: { Icon: LucideIcon; label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.action, pressed && { backgroundColor: color.surface }]}
    >
      <Icon size={24} strokeWidth={1.7} color={color.ink} />
      <Text style={[text.caption, styles.actionLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  head: { gap: 4, paddingHorizontal: GUTTER, paddingTop: 20 },
  tip: { flexDirection: 'row', gap: 6 },
  section: { gap: 12, paddingHorizontal: GUTTER, paddingTop: 24 },
  actions: { flexDirection: 'row', paddingHorizontal: 8, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: color.hair },
  action: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center', gap: 4, borderRadius: radius.md },
  actionLabel: { textAlign: 'center', color: color.ink },
});
