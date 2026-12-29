import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { CircleMinus, Plus } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StateView } from '@/components/StateView';
import { Text } from '@/components/Text';
import { TextButton } from '@/components/TextButton';
import { Thumb } from '@/components/Thumb';
import { setCourseDays, useCourses } from '@/hooks/useCourses';
import { usePlaces } from '@/hooks/usePlaces';
import type { Place } from '@/lib/api';
import { toDays, toRows, type Row } from '@/lib/courses';
import { placeMeta } from '@/lib/display';
import { color, GUTTER, radius, text } from '@/theme';

/** 「완료」를 눌러야 기기에 쓴다 */
export default function CourseEditScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { top, bottom } = useSafeAreaInsets();
  const course = useCourses().find((c) => c.id === id);
  const [rows, setRows] = useState<Row[]>(() => toRows(course?.days ?? []));
  const places = new Map(usePlaces(rows.filter((row) => row !== null)).rows.map((row) => [row.id, row.place]));
  const dayCount = rows.filter((row) => row === null).length;

  if (!course) {
    return <StateView title="코스를 찾을 수 없어요" body="이 기기에 저장된 코스가 아니에요" action={{ label: '돌아가기', onPress: () => router.back() }} />;
  }

  const finish = () => {
    if (setCourseDays(id, toDays(rows))) router.back();
  };
  return (
    <View style={{ flex: 1, paddingTop: top, backgroundColor: color.page }}>
      <View style={styles.header}>
        <TextButton label="취소" onPress={() => router.back()} />
        <Text accessibilityRole="header" style={[text.bodyMedium, styles.title]}>코스 편집</Text>
        <TextButton label="완료" onPress={finish} />
      </View>
      <ScrollView contentContainerStyle={{ paddingBottom: bottom + 48 }}>
        {rows.map((row, i) =>
          row === null ? (
            <Text key={`day${dayOf(rows, i)}`} accessibilityRole="header" style={[text.bodyMedium, styles.day]}>{`${dayOf(rows, i)}일차`}</Text>
          ) : (
            <PlaceItem key={row} place={places.get(row)} onRemove={() => setRows(rows.filter((r) => r !== row))} />
          ),
        )}
        <Pressable
          onPress={() => setRows([...rows, null])}
          accessibilityRole="button"
          style={({ pressed }) => [styles.add, pressed && { backgroundColor: color.surface }]}
        >
          <Plus size={20} strokeWidth={1.7} color={color.ink} />
          <Text style={text.bodyMedium}>{`${dayCount + 1}일차 추가`}</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const dayOf = (rows: Row[], index: number) => rows.slice(0, index + 1).filter((row) => row === null).length;

function PlaceItem({ place, onRemove }: { place?: Place | null; onRemove: () => void }) {
  const name = place ? place.title : place === null ? '지금은 볼 수 없는 장소예요' : '불러오고 있어요';
  const meta = place ? placeMeta(place) : '';
  return (
    <View style={styles.row}>
      <Pressable
        onPress={onRemove}
        accessibilityRole="button"
        accessibilityLabel={`${name} 코스에서 빼기`}
        style={({ pressed }) => [styles.icon, pressed && { backgroundColor: color.surface }]}
      >
        <CircleMinus size={24} strokeWidth={1.7} color={color.sub} />
      </Pressable>
      <Thumb place={place} style={styles.thumb} />
      <View style={{ flex: 1 }}>
        <Text style={text.bodyMedium}>{name}</Text>
        {meta !== '' && <Text style={text.labelSm}>{meta}</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { minHeight: 56, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6, borderBottomWidth: 1, borderBottomColor: color.hair },
  title: { flex: 1, textAlign: 'center', fontWeight: '700' },
  day: { paddingHorizontal: GUTTER, paddingTop: 16, paddingBottom: 4, fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 8, backgroundColor: color.page },
  icon: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md },
  thumb: { width: 48, height: 48, marginRight: 12, borderRadius: radius.md },
  add: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 48, marginTop: 8, paddingHorizontal: GUTTER },
});
