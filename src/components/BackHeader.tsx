import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { color, radius } from '@/theme';

/** 고정된 뒤로 헤더와 그 아래 화면. overlay 면 화면 위에 겹쳐 그려, 모양이 바뀌어도 화면이 밀리지 않는다 */
export function BackHeader({ children, overlay, right }: { children: ReactNode; right?: ReactNode; overlay?: 'circle' | 'bar' }) {
  const router = useRouter();
  const { top } = useSafeAreaInsets();
  const circle = overlay === 'circle';
  return (
    <View style={{ flex: 1, paddingTop: top, backgroundColor: color.page }}>
      <View pointerEvents="box-none" style={[styles.header, !circle && styles.bar, overlay && [styles.overlay, { top }]]}>
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
          accessibilityRole="button"
          accessibilityLabel="뒤로"
          style={({ pressed }) => [styles.back, pressed && !circle && { backgroundColor: color.surface }]}
        >
          {({ pressed }) => (
            <View style={circle && [styles.circle, pressed && { backgroundColor: color.surface }]}>
              <ChevronLeft size={20} strokeWidth={1.7} color={color.ink} />
            </View>
          )}
        </Pressable>
        {right}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { minHeight: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 6 },
  bar: { borderBottomWidth: 1, borderBottomColor: color.hair, backgroundColor: color.page },
  overlay: { position: 'absolute', left: 0, right: 0, zIndex: 1 },
  back: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md },
  circle: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: radius.full, backgroundColor: color.page },
});
