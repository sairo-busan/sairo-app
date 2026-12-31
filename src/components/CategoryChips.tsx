import { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, type ScrollViewInstance } from 'react-native';
import { ALL, CATEGORIES } from '@/lib/categories';
import { color, GUTTER, radius, text } from '@/theme';
import { Text } from './Text';

export function CategoryChips({ value, onChange }: { value: string; onChange: (name: string) => void }) {
  const chips = useRef<ScrollViewInstance>(null);
  const [first] = useState(value);
  return (
    <ScrollView ref={chips} horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, flexShrink: 0 }} contentContainerStyle={styles.chips}>
      {[ALL, ...CATEGORIES.map((c) => c.name)].map((name) => {
        const selected = name === value;
        return (
          <Pressable
            key={name}
            onPress={() => onChange(name)}
            // 목록 끝쪽 분류로 들어와도 고른 칩이 보이게 한다
            onLayout={name === first ? (e) => chips.current?.scrollTo({ x: e.nativeEvent.layout.x - GUTTER, animated: false }) : undefined}
            hitSlop={{ top: 8, bottom: 8 }}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            style={({ pressed }) => [styles.chip, pressed && { backgroundColor: color.surface }, selected && styles.chipOn]}
          >
            <Text style={[text.label, selected && { color: color.page, fontWeight: '700' }]}>{name}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  chips: { gap: 8, paddingHorizontal: GUTTER, paddingVertical: 12 },
  chip: { minHeight: 32, justifyContent: 'center', paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1, borderColor: color.line, borderRadius: radius.full, backgroundColor: color.page },
  chipOn: { borderColor: color.ink, backgroundColor: color.ink },
});
