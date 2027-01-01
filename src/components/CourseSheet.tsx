import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { Plus, X } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { addToCourse, createCourse, reloadCourses, useCourses } from '@/hooks/useCourses';
import { usePlaces } from '@/hooks/usePlaces';
import { courseSummary, type Course } from '@/lib/courses';
import { thumbnailOf } from '@/lib/display';
import { createStore, useStore } from '@/lib/store';
import { color, GUTTER, radius, text } from '@/theme';
import { LoadError } from './StateView';
import { hideToast } from './Toast';
import { Text } from './Text';
import { Thumb } from './Thumb';

const store = createStore<{ placeId?: string; creating: boolean } | null>(null);

/** 담을 장소가 없으면 새 코스 이름부터 묻는다 */
export function openCourseSheet(placeId?: string) {
  hideToast();
  store.set({ placeId, creating: !placeId });
}

const close = () => store.set(null);

/** 어느 화면에서든 openCourseSheet 로 연다 */
export function CourseSheet() {
  const sheet = useStore(store);
  const { top, bottom } = useSafeAreaInsets();
  if (!sheet) return null;
  const { placeId, creating } = sheet;
  return (
    <Modal transparent statusBarTranslucent navigationBarTranslucent animationType="fade" onRequestClose={placeId && creating ? () => store.set({ placeId, creating: false }) : close}>
      <KeyboardAvoidingView behavior="padding" style={[styles.screen, { paddingTop: top + 16 }]}>
        <Pressable accessibilityLabel="닫기" accessibilityRole="button" onPress={close} style={[StyleSheet.absoluteFill, styles.dim]} />
        <View style={[styles.sheet, { paddingBottom: bottom + 16 }]}>
          <View style={styles.handle} />
          {placeId && !creating ? <CourseList placeId={placeId} /> : <NewCourse placeId={placeId} />}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function CourseList({ placeId }: { placeId: string }) {
  const courses = useCourses();
  const { rows } = usePlaces(courses?.flatMap((course) => course.days.flat()) ?? []);
  const places = new Map(rows.map((row) => [row.id, row.place]));
  const coverOf = (course: Course) => course.days.flat().map((id) => places.get(id)).find((place) => place && thumbnailOf(place));
  return (
    <>
      <Title>어느 코스에 담을까요?</Title>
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

function Title({ children }: { children: string }) {
  return (
    <View style={styles.head}>
      <Text accessibilityRole="header" style={[text.title3, { flex: 1 }]}>{children}</Text>
      <Pressable
        onPress={close}
        accessibilityRole="button"
        accessibilityLabel="닫기"
        style={({ pressed }) => [styles.close, pressed && { backgroundColor: color.surface }]}
      >
        <X size={20} strokeWidth={1.7} color={color.ink} />
      </Pressable>
    </View>
  );
}

function NewCourse({ placeId }: { placeId?: string }) {
  const [name, setName] = useState('');
  const [empty, setEmpty] = useState(false);
  const submit = () => {
    if (!name.trim()) return setEmpty(true);
    close();
    createCourse(name, placeId);
  };
  return (
    <ScrollView style={{ flexGrow: 0 }} keyboardShouldPersistTaps="handled">
      <Title>새 코스 만들기</Title>
      <View style={styles.form}>
        <TextInput
          autoFocus
          value={name}
          onChangeText={(value) => {
            setName(value);
            setEmpty(false);
          }}
          onSubmitEditing={submit}
          submitBehavior="submit"
          returnKeyType="done"
          maxLength={40}
          placeholder="코스 이름"
          placeholderTextColor={color.sub}
          accessibilityLabel="코스 이름"
          style={styles.input}
        />
        {empty && (
          <Text accessibilityLiveRegion="polite" style={[text.labelSm, { color: color.badge }]}>코스 이름을 적어 주세요</Text>
        )}
        <Pressable
          onPress={submit}
          accessibilityRole="button"
          style={({ pressed }) => [styles.submit, pressed && { backgroundColor: color.press }]}
        >
          <Text style={[text.bodyMedium, { color: color.page }]}>{placeId ? '만들고 담기' : '만들기'}</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'flex-end' },
  dim: { backgroundColor: 'rgba(0,0,0,0.45)' },
  sheet: { flexShrink: 1, borderTopLeftRadius: radius.xl2, borderTopRightRadius: radius.xl2, backgroundColor: color.page },
  handle: { alignSelf: 'center', width: 36, height: 4, marginVertical: 10, borderRadius: radius.full, backgroundColor: color.line },
  head: { flexDirection: 'row', alignItems: 'center', paddingLeft: GUTTER, paddingRight: GUTTER - 14 },
  close: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: GUTTER, paddingVertical: 10 },
  thumb: { width: 48, height: 48, borderRadius: radius.md },
  plus: { alignItems: 'center', justifyContent: 'center', backgroundColor: color.surface },
  form: { gap: 12, paddingHorizontal: GUTTER },
  input: { ...text.body, lineHeight: undefined, minHeight: 48, paddingHorizontal: 14, borderWidth: 1, borderColor: color.ink, borderRadius: radius.lg },
  submit: { minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radius.lg, backgroundColor: color.ink },
});
