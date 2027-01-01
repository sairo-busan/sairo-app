import { useRef } from 'react';
import { Pressable, ScrollView, StyleSheet, View, type ScrollViewInstance } from 'react-native';
import { HOME_TABS, homeTab, type HomeTab } from '@/lib/homeTab';
import { color, GUTTER, text } from '@/theme';
import { Text } from './Text';

/** 글자를 키워 한 줄에 다 들어가지 않으면 이 줄만 가로로 움직인다 */
export function HomeTabs({ value }: { value: HomeTab }) {
  const bar = useRef<ScrollViewInstance>(null);
  const lefts = useRef<Partial<Record<HomeTab, number>>>({});
  return (
    <View style={styles.line}>
      <ScrollView ref={bar} horizontal showsHorizontalScrollIndicator={false} accessibilityRole="tablist" contentContainerStyle={styles.tabs}>
        {HOME_TABS.map((name) => {
          const selected = name === value;
          return (
            <Pressable
              key={name}
              onLayout={(e) => { lefts.current[name] = e.nativeEvent.layout.x; }}
              onPress={() => {
                homeTab.set(name);
                bar.current?.scrollTo({ x: (lefts.current[name] ?? 0) - GUTTER });
              }}
              hitSlop={{ left: 8, right: 8 }}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              style={[styles.tab, selected && { borderBottomColor: color.ink }]}
            >
              <Text style={[text.label, selected ? { fontWeight: '700' } : { color: color.sub }]}>{name}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  line: { borderBottomWidth: 1, borderBottomColor: color.hair },
  tabs: { flexGrow: 1, justifyContent: 'space-between', gap: 20, paddingHorizontal: GUTTER },
  tab: { minHeight: 48, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
});
