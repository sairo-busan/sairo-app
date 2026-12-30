import { useCallback, useState, type ReactNode } from 'react';
import { Alert, Linking, Pressable, StyleSheet, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { useRouter } from 'expo-router';
import { Copy, ListPlus, Navigation, Share, type LucideIcon } from 'lucide-react-native';
import { openCourseSheet } from './CourseSheet';
import { KakaoMap } from './KakaoMap';
import { MapInSheet } from './MapSheet';
import { ReelsInPlace } from './ReelsInPlace';
import { SaveButton } from './SaveButton';
import { openShareSheet } from './ShareSheet';
import { Text } from './Text';
import { showToast } from './Toast';
import { useQuery } from '@/hooks/useQuery';
import type { ArticleListItem, PlaceDetail } from '@/lib/api';
import { directionsUrl, placeMeta, webUrl } from '@/lib/display';
import { color, GUTTER, radius, text } from '@/theme';

/** 장소 상세의 사진 아래 본문. 장소 화면과 지도 탭의 시트가 함께 쓴다 */
export function PlaceBody({ place }: { place: PlaceDetail }) {
  const meta = placeMeta(place);
  const [placeTop, setPlaceTop] = useState(0);
  const tips = [place.tipsKo.route, place.tipsKo.photo, place.tipsKo.caution].filter((tip) => tip !== null);
  return (
    <>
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
        <Section title="위치" onTop={setPlaceTop}>
          <SmallMap place={place} sectionTop={placeTop} />
          <Address value={place.addr1} />
        </Section>
      )}
      <ArticlesInPlace placeId={place.contentId} />
    </>
  );
}

/** 좌표가 없거나 지도를 못 그리면 자리를 만들지 않는다 */
function SmallMap({ place: { contentId, mapX, mapY }, sectionTop }: { place: PlaceDetail; sectionTop: number }) {
  const [failed, setFailed] = useState(false);
  const [bottom, setBottom] = useState(0);
  const onFail = useCallback(() => setFailed(true), []);
  if (failed || mapX == null || mapY == null) return null;
  return (
    <View onLayout={(e) => setBottom(e.nativeEvent.layout.y + e.nativeEvent.layout.height)} pointerEvents="none" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={styles.smallMap}>
      <MapInSheet bottom={sectionTop + bottom}>
        <KakaoMap still pins={[{ id: contentId, latitude: mapY, longitude: mapX }]} onFail={onFail} style={{ flex: 1 }} />
      </MapInSheet>
    </View>
  );
}

function Address({ value }: { value: string }) {
  const copy = () => {
    Clipboard.setStringAsync(value).then(
      () => showToast('주소를 복사했어요'),
      () => showToast('주소를 복사하지 못했어요'),
    );
  };
  return (
    <View style={styles.address}>
      <Text style={[text.body, styles.addressText]}>{value}</Text>
      <Pressable
        onPress={copy}
        accessibilityRole="button"
        accessibilityLabel="주소 복사"
        style={({ pressed }) => [styles.copy, pressed && { backgroundColor: color.surface }]}
      >
        <Copy size={20} strokeWidth={1.7} color={color.ink} />
      </Pressable>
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

function Section({ title, onTop, children }: { title: string; onTop?: (y: number) => void; children: ReactNode }) {
  return (
    <View onLayout={onTop && ((e) => onTop(e.nativeEvent.layout.y))} style={styles.section}>
      <Text accessibilityRole="header" style={text.title3}>{title}</Text>
      {children}
    </View>
  );
}

function openDirections(place: PlaceDetail) {
  const open = () => Linking.openURL(directionsUrl(place)).catch(() => showToast('카카오맵을 열지 못했어요'));
  Alert.alert(
    '카카오맵으로 이동할까요?',
    [place.nameKo, '길찾기를 앱 밖에서 열어요.'].filter(Boolean).join(' '),
    [{ text: '취소', style: 'cancel' }, { text: '이동', onPress: open }],
    { cancelable: true },
  );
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
  smallMap: { height: 120, overflow: 'hidden', borderRadius: radius.lg, backgroundColor: color.surface },
  address: { flexDirection: 'row', alignItems: 'center', marginTop: -12 },
  addressText: { flexShrink: 1, paddingVertical: 12 },
  copy: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md },
  tip: { flexDirection: 'row', gap: 6 },
  article: { minHeight: 48, paddingVertical: 8, borderRadius: radius.md },
  more: { minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md },
  section: { gap: 12, paddingHorizontal: GUTTER, paddingTop: 24 },
  actions: { flexDirection: 'row', paddingHorizontal: 8, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: color.hair },
  action: { flex: 1, alignSelf: 'flex-start', minHeight: 48, alignItems: 'center', justifyContent: 'center', gap: 4, borderRadius: radius.md },
  actionLabel: { textAlign: 'center', color: color.ink },
});
