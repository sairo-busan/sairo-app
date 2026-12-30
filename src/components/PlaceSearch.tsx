import { useEffect, useState, type Ref } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View, type TextInputInstance } from 'react-native';
import { Search, X } from 'lucide-react-native';
import { useQuery } from '@/hooks/useQuery';
import type { Place } from '@/lib/api';
import { placeMeta } from '@/lib/display';
import { color, GUTTER, radius, text } from '@/theme';
import { LoadError, StateView } from './StateView';
import { Text } from './Text';
import { Thumb } from './Thumb';

export function SearchField({ value, onChange, label = '사이로 장소 · 동네 검색', autoFocus, ref }: { value: string; onChange: (value: string) => void; label?: string; autoFocus?: boolean; ref?: Ref<TextInputInstance> }) {
  return (
    <View style={styles.field}>
      <Search size={18} strokeWidth={1.7} color={color.sub} />
      <TextInput
        ref={ref}
        autoFocus={autoFocus}
        value={value}
        onChangeText={onChange}
        placeholder={label}
        placeholderTextColor={color.sub}
        accessibilityLabel={label}
        returnKeyType="search"
        style={[text.body, styles.input]}
      />
      {value !== '' && (
        <Pressable
          onPress={() => onChange('')}
          accessibilityRole="button"
          accessibilityLabel="검색어 지우기"
          style={({ pressed }) => [styles.clear, pressed && { backgroundColor: color.surface }]}
        >
          <X size={18} strokeWidth={1.7} color={color.ink} />
        </Pressable>
      )}
    </View>
  );
}

const WAIT_MS = 250;

/** 입력을 잠깐 멈추면 찾는다 */
export function SearchResults({ word, onPick }: { word: string; onPick: (place: Place) => void }) {
  const [settled, setSettled] = useState(word);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(word), WAIT_MS);
    return () => clearTimeout(timer);
  }, [word]);
  const query = useQuery<Place[]>(`/api/places?${new URLSearchParams({ q: settled })}`);
  return (
    <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={styles.results}>
      {(query.status === 'error' || query.status === 'notFound') && <LoadError onRetry={query.retry} />}
      {query.status === 'ok' && query.data.length === 0 && <StateView title="찾는 장소가 없어요" />}
      {query.status === 'ok' && query.data.map((place) => {
        const meta = placeMeta(place);
        return (
          <Pressable
            key={place.contentId}
            onPress={() => onPick(place)}
            accessibilityRole="button"
            accessibilityLabel={[place.title, meta].filter(Boolean).join(', ')}
            style={({ pressed }) => [styles.row, pressed && { backgroundColor: color.surface }]}
          >
            <Thumb place={place} style={styles.thumb} />
            <View style={{ flex: 1 }}>
              <Text style={text.bodyMedium}>{place.title}</Text>
              {meta !== '' && <Text style={text.labelSm}>{meta}</Text>}
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  field: { flex: 1, minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 14, borderWidth: 1, borderColor: color.line, borderRadius: radius.lg, backgroundColor: color.page },
  input: { flex: 1, minHeight: 48, paddingVertical: 0, lineHeight: undefined },
  clear: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radius.lg },
  results: { flexGrow: 1, gap: 6, paddingHorizontal: GUTTER - 4, paddingBottom: 48 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 4, borderRadius: radius.md },
  thumb: { width: 52, height: 52, borderRadius: radius.md },
});
