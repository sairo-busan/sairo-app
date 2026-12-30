import { createContext, use, useEffect, type ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { GestureDetector, useNativeGesture, usePanGesture, type PanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedRef, useAnimatedScrollHandler, useAnimatedStyle, useDerivedValue, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { color, radius } from '@/theme';

/** scrolled 는 시트 안의 내용을 내린 거리 */
const SheetContext = createContext<{ pan: PanGesture; scrolled: SharedValue<number>; full: boolean } | null>(null);

/** 지도 위에 반쯤 걸친 시트. 어디를 끌어도 시트가 먼저 끝까지 올라가고, 내용이 맨 위일 때 끌어 내리면 내려온다. 스크롤할 내용은 SheetScroll 에 넣는다 */
export function MapSheet({ half, max, full, onFull, head, children }: { half: number; max: number; full: boolean; onFull: (full: boolean) => void; head: ReactNode; children: ReactNode }) {
  const drag = useSharedValue(0);
  const scrolled = useSharedValue(0);
  const usedByScroll = useSharedValue(0);
  const rest = useDerivedValue(() => withTiming(full ? max : half));
  const box = useAnimatedStyle(() => ({ height: Math.min(max, Math.max(half, rest.get() - drag.get())) }));
  const pan = usePanGesture({
    activeOffsetY: [-8, 8],
    failOffsetX: [-12, 12],
    onActivate: () => usedByScroll.set(0),
    onUpdate: (e) => {
      if (full && scrolled.get() > 0) usedByScroll.set(e.translationY);
      drag.set(e.translationY - usedByScroll.get());
    },
    onFinalize: () => {
      if (Math.abs(drag.get()) > 60) scheduleOnRN(onFull, drag.get() < 0);
      drag.set(withTiming(0));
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
          <View style={styles.handle} />
        </Pressable>
        {head}
        <SheetContext value={{ pan, scrolled, full }}>{children}</SheetContext>
      </Animated.View>
    </GestureDetector>
  );
}

/** 시트가 끝까지 올라갔을 때만 스크롤된다. 시트가 내려가면 맨 위로 돌아간다 */
export function SheetScroll({ children, contentContainerStyle }: { children: ReactNode; contentContainerStyle?: StyleProp<ViewStyle> }) {
  const { pan, scrolled, full } = use(SheetContext)!;
  const ref = useAnimatedRef<Animated.ScrollView>();
  const native = useNativeGesture({ simultaneousWith: pan });
  const onScroll = useAnimatedScrollHandler((e) => scrolled.set(e.contentOffset.y));
  useEffect(() => {
    if (full) return;
    ref.current?.scrollTo({ y: 0, animated: false });
    scrolled.set(0);
  }, [full, ref, scrolled]);
  return (
    <GestureDetector gesture={native}>
      <Animated.ScrollView ref={ref} scrollEnabled={full} onScroll={onScroll} bounces={false} overScrollMode="never" contentContainerStyle={contentContainerStyle}>
        {children}
      </Animated.ScrollView>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, overflow: 'hidden', borderTopLeftRadius: radius.xl2, borderTopRightRadius: radius.xl2, backgroundColor: color.page },
  grip: { height: 28, alignItems: 'center', justifyContent: 'center' },
  handle: { width: 36, height: 4, borderRadius: radius.full, backgroundColor: color.line },
});
