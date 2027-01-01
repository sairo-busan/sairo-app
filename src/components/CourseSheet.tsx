import { useState } from 'react';
import { Keyboard, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { Plus } from 'lucide-react-native';
import { addToCourse, createCourse, reloadCourses, useCourses } from '@/hooks/useCourses';
import { usePlaces } from '@/hooks/usePlaces';
import { courseSummary, type Course } from '@/lib/courses';
import { thumbnailOf } from '@/lib/display';
import { createStore, useStore } from '@/lib/store';
import { color, GUTTER, radius, text } from '@/theme';
import { Sheet, SheetTitle } from './Sheet';
import { LoadError } from './StateView';
import { hideToast } from './Toast';
import { Text } from './Text';
import { Thumb } from './Thumb';

const store = createStore<{ placeId?: string; creating: boolean } | null>(null);

/** 담을 장소가 없으면 새 코스 이름부터 묻는다 */
export function openCourseSheet(placeId?: string) {
  hideToast();
  // 뒤 화면의 입력칸이 초점을 쥐고 있으면 시트에 글자가 들어가지 않는다
  Keyboard.dismiss();
  store.set({ placeId, creating: !placeId });
}

const close = () => store.set(null);

/** 어느 화면에서든 openCourseSheet 로 연다 */
export function CourseSheet() {
  const sheet = useStore(store);
  if (!sheet) return null;
  const { placeId, creating } = sheet;
  return (
    <Sheet onClose={close} onBack={placeId && creating ? () => store.set({ placeId, creating: false }) : close}>
      {placeId && !creating ? <CourseList placeId={placeId} /> : <NewCourse placeId={placeId} />}
    </Sheet>
  );
}

function CourseList({ placeId }: { placeId: string }) {
  const courses = useCourses();
  const { rows } = usePlaces(courses?.flatMap((course) => course.days.flat()) ?? []);
  const places = new Map(rows.map((row) => [row.id, row.place]));
  const coverOf = (course: Course) => course.days.flat().map((id) => places.get(id)).find((place) => place && thumbnailOf(place));
  return (
    <>
      <SheetTitle onClose={close}>어느 코스에 담을까요?</SheetTitle>
      {!courses && <LoadError device onRetry={reloadCourses} />}
      {courses && <ScrollView style={{ flexGrow: 0 }}>
        {courses.map((course) => (
          <Pressable
            key={course.id}
            onPress={() => {
              close();
              addToCourse(course, placeId);
            }}
            accessibilityRole="button"
            style={({ pressed }) => [styles.row, pressed && { backgroundColor: color.surface }]}
          >
            <Thumb place={coverOf(course)} style={styles.thumb} />
            <View style={{ flex: 1 }}>
              <Text style={text.bodyMedium}>{course.name}</Text>
              <Text style={text.labelSm}>{courseSummary(course)}</Text>
            </View>
          </Pressable>
        ))}
        <Pressable
          onPress={() => store.set({ placeId, creating: true })}
          accessibilityRole="button"
          style={({ pressed }) => [styles.row, pressed && { backgroundColor: color.surface }]}
        >
          <View style={[styles.thumb, styles.plus]}>
            <Plus size={20} strokeWidth={1.7} color={color.ink} />
          </View>
          <Text style={[text.bodyMedium, { flex: 1 }]}>새 코스 만들기</Text>
        </Pressable>
      </ScrollView>}
    </>
  );
}

function NewCourse({ placeId }: { placeId?: string }) {
  const [name, setName] = useState('');
  const [failed, setFailed] = useState(false);
  const blank = !name.trim();
  const submit = () => {
    // 닫히기 전에 한 번 더 눌러도 코스를 또 만들지 않는다
    if (blank || !store.get()) return;
    if (createCourse(name, placeId)) close();
    else setFailed(true);
  };
  return (
    <ScrollView style={{ flexGrow: 0 }} keyboardShouldPersistTaps="handled">
      <SheetTitle onClose={close}>새 코스 만들기</SheetTitle>
      <View style={styles.form}>
        <Text style={text.label}>코스 이름</Text>
        <TextInput
          autoFocus
          value={name}
          onChangeText={(value) => {
            setName(value);
            setFailed(false);
          }}
          onSubmitEditing={submit}
          submitBehavior="submit"
          returnKeyType="done"
          maxLength={40}
          placeholder="예: 주말 부산 여행"
          placeholderTextColor={color.sub}
          accessibilityLabel="코스 이름"
          style={styles.input}
        />
        {failed && (
          <Text accessibilityLiveRegion="polite" style={[text.labelSm, { color: color.badge }]}>기기에 저장하지 못했어요. 다시 눌러 주세요</Text>
        )}
        <Pressable
          onPress={submit}
          disabled={blank}
          accessibilityRole="button"
          style={({ pressed }) => [styles.submit, pressed && { backgroundColor: color.press }, blank && { backgroundColor: color.hair }]}
        >
          <Text style={[text.bodyMedium, { color: blank ? color.subOnSurface : color.page }]}>{placeId ? '만들고 담기' : '코스 만들기'}</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: GUTTER, paddingVertical: 10 },
  thumb: { width: 48, height: 48, borderRadius: radius.md },
  plus: { alignItems: 'center', justifyContent: 'center', backgroundColor: color.surface },
  form: { gap: 12, paddingHorizontal: GUTTER },
  input: { ...text.body, lineHeight: undefined, minHeight: 48, paddingHorizontal: 14, borderWidth: 1, borderColor: color.ink, borderRadius: radius.lg },
  submit: { minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radius.lg, backgroundColor: color.ink },
});
