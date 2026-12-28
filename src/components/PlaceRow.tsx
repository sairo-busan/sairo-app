import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import type { Place } from '@/lib/api';
import { districtOf, thumbnailOf } from '@/lib/display';
import { color, radius, text } from '@/theme';
import { Photo } from './Photo';
import { SaveButton } from './SaveButton';
import { Text } from './Text';

/** 누르면 장소 상세, 북마크는 저장만 한다. 글 안에서는 테두리 카드로 그린다 */
export function PlaceRow({ place, card }: { place: Place; card?: boolean }) {
  const router = useRouter();
  const district = districtOf(place.addr1);
  const thumbnail = thumbnailOf(place);
  const thumbStyle = card ? styles.thumbCard : styles.thumb;
  return (
    <View style={[styles.row, card && styles.card]}>
      <Pressable
        onPress={() => router.push({ pathname: '/place/[id]', params: { id: place.contentId } })}
        accessibilityRole="button"
        accessibilityLabel={[place.title, district].filter(Boolean).join(', ')}
        style={({ pressed }) => [styles.link, pressed && { backgroundColor: color.surface }]}
      >
        {thumbnail ? (
          <Photo url={thumbnail} style={thumbStyle} />
        ) : (
          <Image source={require('../../assets/place-1x1.svg')} accessible={false} style={thumbStyle} />
        )}
        <View style={{ flex: 1 }}>
          <Text style={text.bodyMedium}>{place.title}</Text>
          {district && <Text style={text.labelSm}>{district}</Text>}
        </View>
      </Pressable>
      <SaveButton id={place.contentId} name={place.title} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  card: { padding: 8, borderWidth: 1, borderColor: color.line, borderRadius: radius.lg },
  link: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 4, borderRadius: radius.md },
  thumb: { width: 64, height: 64, borderRadius: radius.md },
  thumbCard: { width: 52, height: 52, borderRadius: radius.md },
});
