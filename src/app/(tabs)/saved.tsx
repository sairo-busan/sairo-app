import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CourseGrid } from '@/components/CourseGrid';
import { SavedList } from '@/components/SavedList';
import { Text } from '@/components/Text';
import { color, GUTTER, text } from '@/theme';

const TABS = ['장소', '코스'] as const;

export default function SavedTab() {
  const { top } = useSafeAreaInsets();
  const [tab, setTab] = useState<(typeof TABS)[number]>('장소');
  return (
    <View style={{ flex: 1, paddingTop: top, backgroundColor: color.page }}>
      <Text accessibilityRole="header" style={[text.title1, styles.title]}>저장</Text>
      <View accessibilityRole="tablist" style={styles.tabs}>
        {TABS.map((name) => (
          <Pressable
            key={name}
            onPress={() => setTab(name)}
            accessibilityRole="tab"
            accessibilityState={{ selected: tab === name }}
            style={[styles.tab, tab === name && { borderBottomColor: color.ink }]}
          >
            <Text style={[text.bodyMedium, tab === name ? { fontWeight: '700' } : { color: color.sub }]}>{name}</Text>
          </Pressable>
        ))}
      </View>
      {tab === '장소' ? <SavedList /> : <CourseGrid />}
    </View>
  );
}

const styles = StyleSheet.create({
  title: { paddingHorizontal: GUTTER, paddingTop: 12, paddingBottom: 10 },
  tabs: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: color.hair },
  tab: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
});
