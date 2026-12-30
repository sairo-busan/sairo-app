import { createContext, use, useEffect, type ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { ChevronDown } from 'lucide-react-native';
import { GestureDetector, useNativeGesture, usePanGesture, type PanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedReaction, useAnimatedRef, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN, scheduleOnUI } from 'react-native-worklets';
import { menuAway } from '@/lib/tabBar';
import { color, radius } from '@/theme';

/** scrolled 는 시트 안의 내용을 내린 거리 */
const SheetContext = createContext<{ pan: PanGesture; scrolled: SharedValue<number>; full: boolean; under: number } | null>(null);

/**
 * 지도 위에 반쯤 걸친 시트. 어디를 끌어도 시트가 먼저 끝까지 올라가고, 내용이 맨 위일 때 끌어 내리면 내려온다. 스크롤할 내용은 SheetScroll 에 넣는다. cover 는 화면 전체를 덮는 창의 위쪽 안전 영역이다.
 * menu 는 창 아래쪽에 겹친 하단 메뉴의 높이다. 화면 전체를 덮는 창은 올라가는 만큼 메뉴를 밀어내고, 아니면 내용이 메뉴 위에서 끝난다
 */
export function MapSheet({ half, max, cover, menu, full, onFull, head, children }: { half: number; max: number; cover?: number; menu: number; full: boolean; onFull: (full: boolean) => void; head: ReactNode; children: ReactNode }) {
  const drag = useSharedValue(0);
  const scrolled = useSharedValue(0);
  const usedByScroll = useSharedValue(0);
  const fromTop = useSharedValue(true);
  const goal = full ? max : half;
  const heading = useSharedValue(goal);
  const rest = useSharedValue(goal);
  useEffect(() => {
    scheduleOnUI(() => {
      if (heading.get() === goal) return;
      heading.set(goal);
      rest.set(withTiming(goal));
    });
  }, [goal, heading, rest]);
  const box = useAnimatedStyle(() => {
    const height = Math.min(max, Math.max(half, rest.get() - drag.get()));
    if (cover === undefined) return { height, paddingTop: 0, borderTopLeftRadius: radius.xl2, borderTopRightRadius: radius.xl2 };
    const corner = Math.min(radius.xl2, max - height);
    return { height, paddingTop: Math.max(0, height - max + cover + 10), borderTopLeftRadius: corner, borderTopRightRadius: corner };
  });
  useAnimatedReaction(
    () => (cover === undefined ? -1 : (Math.min(max, Math.max(half, rest.get() - drag.get())) - half) / (max - half)),
    (away, before) => {
      if (menu === 0) return;
      if (away >= 0) menuAway.set(away);
      else if (away !== before) menuAway.set(withTiming(0));
    },
  );
  // 창이 손을 따라 내려오는 동안에는 내용이 조금 밀려도 창이 계속 따라간다
  const follow = (y: number) => {
    'worklet';
    if (full && scrolled.get() > 0 && drag.get() <= 0) usedByScroll.set(y);
    drag.set(y - usedByScroll.get());
  };
  const pan = usePanGesture({
    activeOffsetY: [-8, 8],
    failOffsetX: [-12, 12],
    onBegin: () => fromTop.set(scrolled.get() <= 0),
    onActivate: () => usedByScroll.set(0),
    onUpdate: (e) => follow(e.translationY),
    // 짧게 튕기면 마지막 이동은 onUpdate 없이 여기로만 오고, 거리나 속도 한쪽이 0일 수 있다
    onDeactivate: (e) => {
      follow(e.translationY);
      const flick = fromTop.get() && Math.abs(e.velocityY) > 500;
      const moved = !e.canceled && (flick || Math.abs(drag.get()) > 60);
      const up = moved ? (flick ? e.velocityY : drag.get()) < 0 : full;
      // 손을 뗀 자리에서 바로 이어 간다
      rest.set(Math.min(max, Math.max(half, rest.get() - drag.get())));
      drag.set(0);
      heading.set(up ? max : half);
      rest.set(withTiming(up ? max : half));
      if (moved) scheduleOnRN(onFull, up);
    },
  });
  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[styles.sheet, box]}>
        <Pressable
          onPress={() => onFull(!full)}
          accessibilityRole="button"
          accessibilityLabel={full ? '시트 내리기' : '시트 올리기'}
          hitSlop={{ top: 10, bottom: 10 }}
          style={styles.grip}
        >
          {full && cover !== undefined ? <ChevronDown size={24} strokeWidth={1.7} color={color.ink} style={styles.down} /> : <View style={styles.handle} />}
        </Pressable>
        {head}
        <SheetContext value={{ pan, scrolled, full, under: cover === undefined ? menu : 0 }}>{children}</SheetContext>
      </Animated.View>
    </GestureDetector>
  );
}

/**
 * 시트 안의 작은 지도를 감싼다. 안드로이드의 지도는 창 뒤에 그려져 스크롤 밖으로 나가도 잘리지 않고 큰 지도 자리에 비친다.
 * 다 넘어가면 화면 밖으로 치운다. bottom 은 내용 맨 위에서 지도 아래쪽 끝까지의 거리다. 시트 밖에서는 그대로 그린다
 */
export function MapInSheet({ bottom, children }: { bottom: number; children: ReactNode }) {
  const scrolled = use(SheetContext)?.scrolled;
  const away = useAnimatedStyle(() => ({ transform: [{ translateX: scrolled && scrolled.get() > bottom ? 10_000 : 0 }] }));
  return <Animated.View style={[{ flex: 1 }, away]}>{children}</Animated.View>;
}

/** 시트가 끝까지 올라갔을 때만 스크롤된다. 시트가 내려가면 맨 위로 돌아간다 */
export function SheetScroll({ children, contentContainerStyle }: { children: ReactNode; contentContainerStyle?: StyleProp<ViewStyle> }) {
  const { pan, scrolled, full, under } = use(SheetContext)!;
  const ref = useAnimatedRef<Animated.ScrollView>();
  const native = useNativeGesture({ simultaneousWith: pan });
  const onScroll = useAnimatedScrollHandler((e) => scrolled.set(e.contentOffset.y));
  useEffect(() => {
    if (full) return;
    ref.current?.scrollTo({ y: 0, animated: false });
    scrolled.set(0);
  }, [full, ref, scrolled]);
  useEffect(() => () => scrolled.set(0), [scrolled]);
  return (
    <GestureDetector gesture={native}>
      <Animated.ScrollView ref={ref} scrollEnabled={full} onScroll={onScroll} bounces={false} overScrollMode="never" style={{ marginBottom: under }} contentContainerStyle={contentContainerStyle}>
        {children}
      </Animated.ScrollView>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, overflow: 'hidden', backgroundColor: color.page },
  grip: { height: 28, alignItems: 'center', justifyContent: 'center' },
  down: { position: 'absolute', top: 2, left: 16 },
  handle: { width: 36, height: 4, borderRadius: radius.full, backgroundColor: color.line },
});
