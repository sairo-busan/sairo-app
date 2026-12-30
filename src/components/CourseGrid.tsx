import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Plus } from 'lucide-react-native';
import { reloadCourses, useCourses } from '@/hooks/useCourses';
import { usePlaces } from '@/hooks/usePlaces';
import type { Place } from '@/lib/api';
import { courseSummary } from '@/lib/courses';
import { thumbnailOf } from '@/lib/display';
import { color, GUTTER, radius, text } from '@/theme';
import { openCourseSheet } from './CourseSheet';
import { LoadError } from './StateView';
import { Text } from './Text';
import { Thumb } from './Thumb';
import { useToastSpace } from './Toast';

/** 저장 탭의 코스. 코스가 없으면 「새 코스 만들기」 칸만 남는다 */
export function CourseGrid() {
  const router = useRouter();
  const toastSpace = useToastSpace();
  const courses = useCourses();
  const { rows } = usePlaces(courses?.flatMap((course) => course.days.flat()) ?? []);
  const places = new Map(rows.map((row) => [row.id, row.place]));
  if (!courses) return <LoadError device onRetry={reloadCourses} />;
  return (
    <ScrollView contentContainerStyle={[styles.grid, { paddingBottom: toastSpace }]}>
      {courses.map((course) => (
        <Folder
          key={course.id}
          name={course.name}
          summary={courseSummary(course)}
          onPress={() => router.navigate({ pathname: '/course/[id]', params: { id: course.id } })}
        >
          <Photos places={course.days.flat().flatMap((id) => places.get(id) ?? [])} />
        </Folder>
      ))}
      <Folder name="새 코스 만들기" onPress={() => openCourseSheet()}>
        <Plus size={26} strokeWidth={1.7} color={color.ink} />
      </Folder>
    </ScrollView>
  );
}

function Folder({ name, summary, onPress, children }: { name: string; summary?: string; onPress: () => void; children: ReactNode }) {
  const size = (useWindowDimensions().width - GUTTER * 2 - GAP) / 2;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [{ width: size }, pressed && { opacity: 0.8 }]}>
      <View style={[styles.cover, { height: size }]}>{children}</View>
      <Text style={[text.bodyMedium, { fontWeight: '700' }]}>{name}</Text>
      {summary && <Text style={text.labelSm}>{summary}</Text>}
    </Pressable>
  );
}

/** 사진이 있는 장소를 앞에서부터 세 장까지 묶는다 */
function Photos({ places }: { places: Place[] }) {
  const [first, second, third] = places.filter(thumbnailOf);
  return (
    <>
      <Thumb place={first} style={{ flex: third ? 2 : 1, height: '100%' }} />
      {second && (
        <View style={{ flex: 1, height: '100%', gap: 2 }}>
          <Thumb place={second} style={{ flex: 1 }} />
          {third && <Thumb place={third} style={{ flex: 1 }} />}
        </View>
      )}
    </>
  );
}

const GAP = 12;

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', columnGap: GAP, rowGap: 22, padding: GUTTER },
  cover: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    marginBottom: 8,
    overflow: 'hidden',
    borderRadius: radius.lg,
    backgroundColor: color.surface,
  },
});
