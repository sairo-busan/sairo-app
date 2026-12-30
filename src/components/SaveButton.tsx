import { Pressable, StyleSheet, Text } from 'react-native';
import { Bookmark } from 'lucide-react-native';
import { setPlaceSaved, useSaved } from '@/hooks/useSaved';
import { color, radius, text } from '@/theme';

/** 저장 · 해제는 색이 아니라 채움과 테두리로 가른다 */
export function SaveButton({ id, name, labeled }: { id: string; name: string; labeled?: boolean }) {
  const saved = useSaved()?.some((p) => p.id === id) ?? false;
  return (
    <Pressable
      onPress={() => setPlaceSaved(id, name, !saved)}
      accessibilityRole="button"
      accessibilityState={{ selected: saved }}
      accessibilityLabel={saved ? `${name} 저장 해제` : `${name} 저장`}
      style={({ pressed }) => [styles.button, pressed && { backgroundColor: color.surface }]}
    >
      <Bookmark size={24} strokeWidth={1.7} color={color.ink} fill={saved ? color.ink : 'none'} />
      {labeled && <Text style={[text.caption, { color: color.ink }]}>{saved ? '저장됨' : '저장'}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center', gap: 4, borderRadius: radius.md },
});
