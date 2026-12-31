import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronRight, Map } from 'lucide-react-native';
import type { Place } from '@/lib/api';
import { placeMeta, toPins } from '@/lib/display';
import { color, radius, text } from '@/theme';
import { SaveButton } from './SaveButton';
import { Text } from './Text';
import { Thumb } from './Thumb';

/**
 * 누르면 장소 상세, 북마크는 저장만 한다. 글 안에서는 지도 버튼이 있는 테두리 카드로, 코스에서는 order 를 받아 순번과 함께 그린다.
 * 영상에서 onBack 을 받으면 보고 있던 장소라 새로 열지 않고 돌아간다
 */
export function PlaceRow({ place, card, order, inVideo, onBack }: { place: Place; card?: boolean; order?: number; inVideo?: boolean; onBack?: () => void }) {
  const router = useRouter();
  const meta = onBack ? '보고 있던 장소' : placeMeta(place);
  return (
    <View style={[styles.row, card && styles.card]}>
      <Pressable
        onPress={onBack ?? (() => router.navigate({ pathname: '/place/[id]', params: { id: place.contentId } }))}
        accessibilityRole="button"
        accessibilityLabel={[order && `${order}번`, place.title, meta].filter(Boolean).join(', ')}
        style={({ pressed }) => [styles.link, pressed && { backgroundColor: color.surface }]}
      >
        {order && <Order value={order} />}
        <Thumb place={place} style={card || order || inVideo ? styles.thumbSmall : styles.thumb} />
        <View style={{ flex: 1 }}>
          <View style={styles.name}>
            <Text style={[text.bodyMedium, { flexShrink: 1 }]}>{place.title}</Text>
            {inVideo && <ChevronRight size={16} strokeWidth={1.7} color={color.sub} />}
          </View>
          {meta !== '' && <Text style={text.labelSm}>{meta}</Text>}
        </View>
      </Pressable>
      {card && toPins([place]).length > 0 && (
        <Pressable
          onPress={() => router.navigate({ pathname: '/place/[id]/map', params: { id: place.contentId } })}
          accessibilityRole="button"
          accessibilityLabel={`${place.title} 지도에서 보기`}
          style={({ pressed }) => [styles.map, pressed && { backgroundColor: color.surface }]}
        >
          <Map size={24} strokeWidth={1.7} color={color.ink} />
        </Pressable>
      )}
      <SaveButton id={place.contentId} name={place.title} />
    </View>
  );
}

/** 서버에서 사라진 장소. 저장 목록에서는 줄을 남겨 직접 해제할 수 있게 한다 */
export function MissingRow({ id, order }: { id: string; order?: number }) {
  return (
    <View style={styles.missing}>
      {order && <Order value={order} />}
      <Text style={[text.body, { flex: 1, color: color.sub }]}>지금은 볼 수 없는 장소예요</Text>
      {!order && <SaveButton id={id} name="볼 수 없는 장소" />}
    </View>
  );
}

function Order({ value }: { value: number }) {
  return (
    <View style={styles.order}>
      <Text style={[text.labelSm, { color: color.page, fontWeight: '700' }]}>{String(value)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  map: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md },
  card: { padding: 8, borderWidth: 1, borderColor: color.line, borderRadius: radius.lg },
  link: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 4, borderRadius: radius.md },
  name: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  order: { minWidth: 26, minHeight: 26, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4, borderRadius: radius.full, backgroundColor: color.ink },
  missing: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 72, paddingLeft: 4 },
  thumb: { width: 64, height: 64, borderRadius: radius.md },
  thumbSmall: { width: 52, height: 52, borderRadius: radius.md },
});
