import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Pressable, ScrollView, StyleSheet, View, type LayoutRectangle, type ScrollViewInstance } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { GestureDetector, GestureHandlerRootView, usePanGesture } from 'react-native-gesture-handler';
import { CircleMinus, Equal, Plus } from 'lucide-react-native';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LoadError, StateView } from '@/components/StateView';
import { Text } from '@/components/Text';
import { TextButton } from '@/components/TextButton';
import { Thumb } from '@/components/Thumb';
import { reloadCourses, setCourseDays, useCourses } from '@/hooks/useCourses';
import { usePlaces } from '@/hooks/usePlaces';
import type { Place } from '@/lib/api';
import { moveRow, toDays, toRows, type Course, type Row } from '@/lib/courses';
import { placeMeta } from '@/lib/display';
import { color, GUTTER, radius, text } from '@/theme';

export default function CourseEditScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const courses = useCourses();
  const course = courses?.find((c) => c.id === id);
  if (!courses) return <LoadError device onRetry={reloadCourses} />;
  if (!course) {
    return <StateView title="코스를 찾을 수 없어요" body="이 기기에 저장된 코스가 아니에요" action={{ label: '돌아가기', onPress: () => router.back() }} />;
  }
  return <Editor course={course} />;
}

/** 「완료」를 눌러야 기기에 쓴다 */
function Editor({ course }: { course: Course }) {
  const router = useRouter();
  const { top, bottom } = useSafeAreaInsets();
  const [rows, setRows] = useState<Row[]>(() => toRows(course.days));
  const places = new Map(usePlaces(rows.filter((row) => row !== null)).rows.map((row) => [row.id, row.place]));
  const drag = useRowDrag(rows, setRows);
  const dayCount = rows.filter((row) => row === null).length;

  /** 끌기를 못 쓰는 화면낭독기 사용자를 위해 한 칸씩 옮긴다 */
  const step = (from: number, by: number) => {
    const to = Math.max(1, Math.min(from + by, rows.length - 1));
    const next = moveRow(rows, from, to);
    setRows(next);
    const day = dayOf(next, to);
    AccessibilityInfo.announceForAccessibility(`${day}일차 ${to - next.lastIndexOf(null, to)}번째`);
  };
  const finish = () => {
    if (setCourseDays(course.id, toDays(rows))) router.back();
  };
  return (
    <GestureHandlerRootView style={{ flex: 1, paddingTop: top, backgroundColor: color.page }}>
      <View style={styles.header}>
        <TextButton label="취소" onPress={() => router.back()} style={{ color: color.sub }} />
        <Text accessibilityRole="header" style={[text.bodyMedium, styles.title]}>코스 편집</Text>
        <TextButton label="완료" onPress={finish} style={{ fontWeight: '700' }} />
      </View>
      <ScrollView {...drag.scrollProps} contentContainerStyle={{ paddingBottom: bottom + 48 }}>
        {rows.map((row, i) => (
          <DragRow key={keyOf(rows, i)} index={i} drag={drag} onLayout={(layout) => drag.setLayout(keyOf(rows, i), layout)}>
            {row === null ? (
              <Text accessibilityRole="header" style={[text.bodyMedium, styles.day]}>{`${dayOf(rows, i)}일차`}</Text>
            ) : (
              <PlaceItem place={places.get(row)} index={i} drag={drag} onStep={(by) => step(i, by)} onRemove={() => setRows(rows.filter((r) => r !== row))} />
            )}
          </DragRow>
        ))}
        <Pressable
          onPress={() => setRows([...rows, null])}
          accessibilityRole="button"
          style={({ pressed }) => [styles.add, pressed && { backgroundColor: color.surface }]}
        >
          <Plus size={20} strokeWidth={1.7} color={color.ink} />
          <Text style={text.bodyMedium}>{`${dayCount + 1}일차 추가`}</Text>
        </Pressable>
      </ScrollView>
    </GestureHandlerRootView>
  );
}

const dayOf = (rows: Row[], index: number) => rows.slice(0, index + 1).filter((row) => row === null).length;

const keyOf = (rows: Row[], index: number) => rows[index] ?? `day${dayOf(rows, index)}`;

const EDGE = 96;
const SCROLL_STEP = 8;

type Drag = ReturnType<typeof useRowDrag>;

/**
 * 끄는 동안에는 줄을 transform 으로만 옮기고, 놓을 때 한 번 순서를 바꾼다.
 * 손가락이 화면 위아래 끝에 있으면 목록을 스크롤하고 그만큼 끄는 줄도 함께 옮긴다
 */
function useRowDrag(rows: Row[], setRows: (rows: Row[]) => void) {
  const offset = useSharedValue(0);
  const [active, setActive] = useState<{ from: number; to: number; height: number } | null>(null);
  const scroll = useRef<ScrollViewInstance>(null);
  const layouts = useRef(new Map<string, LayoutRectangle>());
  const view = useRef({ scrollY: 0, contentHeight: 0, height: 0, pageY: 0 });
  const finger = useRef({ from: 0, to: 0, translation: 0, startScroll: 0, pageY: 0 });
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);

  useEffect(() => () => clearInterval(timer.current), []);

  const update = () => {
    const f = finger.current;
    const moved = f.translation + view.current.scrollY - f.startScroll;
    offset.set(moved);
    const centers = rows.map((_, i) => {
      const layout = layouts.current.get(keyOf(rows, i));
      return layout ? layout.y + layout.height / 2 : 0;
    });
    const center = centers[f.from] + moved;
    const to = Math.max(1, centers.filter((c, i) => i !== f.from && c < center).length);
    if (to === f.to) return;
    f.to = to;
    setActive((a) => a && { ...a, to });
  };

  const autoScroll = () => {
    const v = view.current;
    const y = finger.current.pageY - v.pageY;
    const step = y < EDGE ? -SCROLL_STEP : y > v.height - EDGE ? SCROLL_STEP : 0;
    const next = Math.max(0, Math.min(v.scrollY + step, v.contentHeight - v.height));
    if (step === 0 || next === v.scrollY) return;
    v.scrollY = next;
    scroll.current?.scrollTo({ y: next, animated: false });
    update();
  };

  return {
    offset,
    active,
    setLayout: (key: string, layout: LayoutRectangle) => void layouts.current.set(key, layout),
    start(from: number, pageY: number) {
      clearInterval(timer.current);
      finger.current = { from, to: from, translation: 0, startScroll: view.current.scrollY, pageY };
      offset.set(0);
      setActive({ from, to: from, height: layouts.current.get(keyOf(rows, from))?.height ?? 0 });
      timer.current = setInterval(() => autoScroll(), 16);
    },
    move(translation: number, pageY: number) {
      finger.current.translation = translation;
      finger.current.pageY = pageY;
      update();
    },
    end(canceled: boolean) {
      clearInterval(timer.current);
      const { from, to } = finger.current;
      if (!canceled && from !== to) setRows(moveRow(rows, from, to));
      offset.set(0);
      setActive(null);
    },
    scrollProps: {
      ref: scroll,
      scrollEventThrottle: 16,
      onScroll: (e: { nativeEvent: { contentOffset: { y: number } } }) => {
        if (!active) view.current.scrollY = e.nativeEvent.contentOffset.y;
      },
      onContentSizeChange: (_: number, height: number) => void (view.current.contentHeight = height),
      onLayout: (e: { nativeEvent: { layout: LayoutRectangle } }) => {
        view.current.height = e.nativeEvent.layout.height;
        scroll.current?.measureInWindow((_x: number, y: number) => void (view.current.pageY = y));
      },
    },
  };
}

/** 끄는 동안 줄의 구조가 바뀌면 손짓이 끊긴다. 늘 같은 뷰에 스타일만 바꾼다 */
function DragRow({ index, drag, onLayout, children }: { index: number; drag: Drag; onLayout: (layout: LayoutRectangle) => void; children: ReactNode }) {
  const { active, offset } = drag;
  const lifted = active?.from === index;
  let shift = 0;
  if (active && index > active.from && index <= active.to) shift = -active.height;
  if (active && index < active.from && index >= active.to) shift = active.height;
  const moved = useAnimatedStyle(() => ({ transform: [{ translateY: lifted ? offset.get() : shift }] }));
  return (
    <Animated.View onLayout={(e) => onLayout(e.nativeEvent.layout)} style={[moved, lifted && styles.lifted]}>
      {children}
    </Animated.View>
  );
}

function PlaceItem({ place, index, drag, onStep, onRemove }: { place?: Place | null; index: number; drag: Drag; onStep: (by: 1 | -1) => void; onRemove: () => void }) {
  const pan = usePanGesture({
    runOnJS: true,
    minDistance: 0,
    onActivate: (e) => drag.start(index, e.absoluteY),
    onUpdate: (e) => drag.move(e.translationY, e.absoluteY),
    onDeactivate: (e) => drag.end(e.canceled),
  });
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
      <GestureDetector gesture={pan}>
        <View
          accessible
          accessibilityLabel={`${name} 순서 바꾸기`}
          accessibilityActions={[{ name: 'up', label: '위로' }, { name: 'down', label: '아래로' }]}
          onAccessibilityAction={(e) => onStep(e.nativeEvent.actionName === 'up' ? -1 : 1)}
          style={styles.icon}
        >
          <Equal size={24} strokeWidth={1.7} color={color.sub} />
        </View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { minHeight: 56, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6, borderBottomWidth: 1, borderBottomColor: color.hair },
  title: { flex: 1, textAlign: 'center', fontWeight: '700' },
  day: { paddingHorizontal: GUTTER, paddingTop: 16, paddingBottom: 4, fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 8, backgroundColor: color.page },
  lifted: { zIndex: 1, elevation: 6, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, backgroundColor: color.page },
  icon: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md },
  thumb: { width: 48, height: 48, marginRight: 12, borderRadius: radius.md },
  add: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 48, marginTop: 8, paddingHorizontal: GUTTER },
});
