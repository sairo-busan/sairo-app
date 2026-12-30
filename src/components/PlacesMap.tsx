import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Place } from '@/lib/api';
import { toPins } from '@/lib/display';
import { color, GUTTER, radius, text } from '@/theme';
import { KakaoMap } from './KakaoMap';
import { MissingRow, PlaceRow } from './PlaceRow';
import { Text } from './Text';

/** place 가 null 이면 서버에 없는 장소다 */
export type MapGroup = { chip?: string; heading: string; rows: { id: string; place: Place | null }[] };

/** 위에는 번호 핀, 아래에는 같은 번호의 장소 줄. plain 이면 번호를 뺀다. groups 가 둘 이상이면 칩으로 하나씩 고른다 */
export function PlacesMap({ title, groups, route, plain }: { title: string; groups: MapGroup[]; route?: boolean; plain?: boolean }) {
  const router = useRouter();
  const { top, bottom } = useSafeAreaInsets();
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState(false);
  const onFail = useCallback(() => setFailed(true), []);
  const [overHeight, setOverHeight] = useState(0);
  const group = groups[index];
  const pins = toPins(group.rows.map((row) => row.place));
  return (
    <View style={{ flex: 1, backgroundColor: color.page }}>
      <View style={{ flex: 1 }}>
        {failed ? (
          <View style={styles.failed}>
            <Text style={[text.body, { color: color.sub }]}>지도를 불러오지 못했어요</Text>
          </View>
        ) : (
          <KakaoMap pins={plain ? pins.map((pin) => ({ ...pin, order: undefined })) : pins} route={route} covered={{ top: top + 8 + overHeight, bottom: radius.xl2 }} onFail={onFail} style={{ flex: 1 }} />
        )}
        <View pointerEvents="box-none" onLayout={(e) => setOverHeight(e.nativeEvent.layout.height)} style={[styles.over, { top: top + 8 }]}>
          <View style={styles.head}>
            <Pressable
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
              accessibilityRole="button"
              accessibilityLabel="뒤로"
              style={({ pressed }) => [styles.back, pressed && { backgroundColor: color.surface }]}
            >
              <ChevronLeft size={20} strokeWidth={1.7} color={color.ink} />
            </Pressable>
            <View style={styles.title}>
              <Text accessibilityRole="header" numberOfLines={2} style={[text.bodyMedium, { fontWeight: '700' }]}>{title}</Text>
            </View>
          </View>
          {groups.length > 1 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 16 }}>
              {groups.map(({ chip }, i) => (
                <Pressable
                  key={i}
                  onPress={() => setIndex(i)}
                  hitSlop={{ top: 6, bottom: 6 }}
                  accessibilityRole="button"
                  accessibilityState={{ selected: i === index }}
                  style={[styles.chip, i === index && { borderColor: color.ink, backgroundColor: color.ink }]}
                >
                  <Text style={[text.label, i === index && { color: color.page, fontWeight: '700' }]}>{chip}</Text>
                </Pressable>
              ))}
            </ScrollView>
          )}
        </View>
      </View>
      <View style={styles.sheet}>
        <ScrollView key={index} contentContainerStyle={{ gap: 6, padding: GUTTER - 4, paddingBottom: bottom + 16 }}>
          <Text accessibilityRole="header" style={[text.bodyMedium, styles.heading]}>{group.heading}</Text>
          {group.rows.map(({ id, place }, i) => {
            const order = plain ? undefined : i + 1;
            return place ? <PlaceRow key={id} place={place} order={order} /> : <MissingRow key={id} id={id} order={order} />;
          })}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  failed: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: color.surface },
  over: { position: 'absolute', left: 0, right: 0, gap: 12 },
  head: { flexDirection: 'row', gap: 12, paddingHorizontal: 16 },
  back: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: color.line, borderRadius: radius.full, backgroundColor: color.page },
  title: { flexShrink: 1, minHeight: 48, justifyContent: 'center', paddingHorizontal: 16, paddingVertical: 8, borderWidth: 1, borderColor: color.line, borderRadius: 24, backgroundColor: color.page },
  chip: { minHeight: 36, justifyContent: 'center', paddingHorizontal: 14, paddingVertical: 6, borderWidth: 1, borderColor: color.line, borderRadius: radius.full, backgroundColor: color.page },
  sheet: { maxHeight: '45%', marginTop: -radius.xl2, borderTopLeftRadius: radius.xl2, borderTopRightRadius: radius.xl2, backgroundColor: color.page },
  heading: { paddingHorizontal: 4, paddingBottom: 4, fontWeight: '700' },
});
