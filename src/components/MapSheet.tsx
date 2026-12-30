import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useDerivedValue, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { color, radius } from '@/theme';

/** 지도 위에 반쯤 걸친 시트. 머리를 끌거나 누르면 끝까지 올라가고 내려온다 */
export function MapSheet({ half, max, full, onFull, head, children }: { half: number; max: number; full: boolean; onFull: (full: boolean) => void; head: ReactNode; children: ReactNode }) {
  const drag = useSharedValue(0);
  const rest = useDerivedValue(() => withTiming(full ? max : half));
  const box = useAnimatedStyle(() => ({ height: Math.min(max, Math.max(half, rest.get() - drag.get())) }));
  const pan = usePanGesture({
    activeOffsetY: [-8, 8],
    onUpdate: (e) => drag.set(e.translationY),
    onFinalize: () => {
      if (Math.abs(drag.get()) > 60) scheduleOnRN(onFull, drag.get() < 0);
      drag.set(withTiming(0));
    },
  });
  return (
    <Animated.View style={[styles.sheet, box]}>
      <GestureDetector gesture={pan}>
        <View>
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
        </View>
      </GestureDetector>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, overflow: 'hidden', borderTopLeftRadius: radius.xl2, borderTopRightRadius: radius.xl2, backgroundColor: color.page },
  grip: { height: 28, alignItems: 'center', justifyContent: 'center' },
  handle: { width: 36, height: 4, borderRadius: radius.full, backgroundColor: color.line },
});
