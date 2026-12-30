import { Pressable, StyleSheet } from 'react-native';
import { Map } from 'lucide-react-native';
import { color, radius, text } from '@/theme';
import { Text } from './Text';

/** 목록 위에 떠 있는 「지도 보기」. 자리는 부르는 쪽이 정한다 */
export function MapButton({ onPress }: { onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [styles.button, pressed && { backgroundColor: color.press }]}>
      <Map size={18} strokeWidth={1.7} color={color.page} />
      <Text style={[text.label, { color: color.page, fontWeight: '700' }]}>지도 보기</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 18, borderRadius: radius.full, backgroundColor: color.ink },
});
