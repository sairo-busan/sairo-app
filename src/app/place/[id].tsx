import { useCallback, useState, type ReactNode } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ListPlus, Navigation, Share, type LucideIcon } from 'lucide-react-native';
import { openCourseSheet } from '@/components/CourseSheet';
import { KakaoMap } from '@/components/KakaoMap';
import { DetailScreen } from '@/components/DetailScreen';
import { ReelsInPlace } from '@/components/ReelsInPlace';
import { SaveButton } from '@/components/SaveButton';
import { openShareSheet } from '@/components/ShareSheet';
import { Skeleton } from '@/components/Skeleton';
import { LoadError, StateView } from '@/components/StateView';
import { Text } from '@/components/Text';
import { showToast } from '@/components/Toast';
import { useQuery } from '@/hooks/useQuery';
import type { ArticleListItem, PlaceDetail } from '@/lib/api';
import { directionsUrl, placeMeta, webUrl } from '@/lib/display';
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
        <Action
          Icon={Share}
          label="공유"
          onPress={() => openShareSheet({ title: place.nameKo, meta, image: place.images[0] ?? null, url: webUrl('place', place.contentId) })}
        />
      </View>
      <ReelsInPlace placeId={place.contentId} />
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
          <SmallMap place={place} />
          <Text style={text.body}>{place.addr1}</Text>
        </Section>
      )}
      <ArticlesInPlace placeId={place.contentId} />
    </DetailScreen>
  );
}

/** 좌표가 없거나 지도를 못 그리면 자리를 만들지 않는다 */
function SmallMap({ place: { contentId, mapX, mapY } }: { place: PlaceDetail }) {
  const [failed, setFailed] = useState(false);
  const onFail = useCallback(() => setFailed(true), []);
  if (failed || mapX == null || mapY == null) return null;
  return (
    <View pointerEvents="none" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={styles.smallMap}>
      <KakaoMap still pins={[{ id: contentId, latitude: mapY, longitude: mapX }]} onFail={onFail} style={{ flex: 1 }} />
    </View>
  );
}

const FIRST = 3;

/** 조회에 실패하면 묶음을 통째로 뺀다 */
function ArticlesInPlace({ placeId }: { placeId: string }) {
  const router = useRouter();
  const query = useQuery<ArticleListItem[]>(`/api/place/${placeId}/articles`);
  const [all, setAll] = useState(false);
  if (query.status !== 'ok' || query.data.length === 0) return null;
  return (
    <Section title="이 장소가 나온 글">
      <View>
        {(all ? query.data : query.data.slice(0, FIRST)).map((article) => (
          <Pressable
            key={article.id}
            onPress={() => router.navigate({ pathname: '/article/[id]', params: { id: article.id } })}
            accessibilityRole="button"
            style={({ pressed }) => [styles.article, pressed && { backgroundColor: color.surface }]}
          >
            <Text style={text.bodyMedium}>{article.title}</Text>
            <Text style={text.labelSm}>{`장소 ${article.placeCount}곳`}</Text>
          </Pressable>
        ))}
        {!all && query.data.length > FIRST && (
          <Pressable onPress={() => setAll(true)} accessibilityRole="button" style={({ pressed }) => [styles.more, pressed && { backgroundColor: color.surface }]}>
            <Text style={[text.label, { color: color.sub }]}>더보기</Text>
          </Pressable>
        )}
      </View>
    </Section>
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
  smallMap: { height: 120, overflow: 'hidden', borderRadius: radius.lg },
  tip: { flexDirection: 'row', gap: 6 },
  article: { minHeight: 48, paddingVertical: 8, borderRadius: radius.md },
  more: { minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md },
  section: { gap: 12, paddingHorizontal: GUTTER, paddingTop: 24 },
  actions: { flexDirection: 'row', paddingHorizontal: 8, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: color.hair },
  action: { flex: 1, alignSelf: 'flex-start', minHeight: 48, alignItems: 'center', justifyContent: 'center', gap: 4, borderRadius: radius.md },
  actionLabel: { textAlign: 'center', color: color.ink },
});
