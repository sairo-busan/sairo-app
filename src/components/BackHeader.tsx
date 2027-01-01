import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft, Share, type LucideIcon } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { color, radius, text } from '@/theme';
import { Text } from './Text';

/** 고정된 뒤로 헤더와 그 아래 화면. overlay 면 화면 위에 겹쳐 그려, 모양이 바뀌어도 화면이 밀리지 않는다 */
export function BackHeader({ children, title, overlay, right, onShare }: { children: ReactNode; title?: string; right?: ReactNode; onShare?: () => void; overlay?: 'circle' | 'bar' }) {
  const router = useRouter();
  const { top } = useSafeAreaInsets();
  const circle = overlay === 'circle';
  return (
    <View style={{ flex: 1, paddingTop: top, backgroundColor: color.page }}>
      <View pointerEvents="box-none" style={[styles.header, !circle && styles.bar, overlay && [styles.overlay, { top }]]}>
        <HeaderButton Icon={ChevronLeft} label="뒤로" circle={circle} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
        {title && <Text accessibilityRole="header" style={[text.title3, { flex: 1 }]}>{title}</Text>}
        {right}
        {onShare && <HeaderButton Icon={Share} label="공유" circle={circle} onPress={onShare} />}
      </View>
      {children}
    </View>
  );
}

function HeaderButton({ Icon, label, circle, onPress }: { Icon: LucideIcon; label: string; circle: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.button, pressed && !circle && { backgroundColor: color.surface }]}
    >
      {({ pressed }) => (
        <View style={circle && [styles.circle, pressed && { backgroundColor: color.surface }]}>
          <Icon size={20} strokeWidth={1.7} color={color.ink} />
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: { minHeight: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 6 },
  bar: { borderBottomWidth: 1, borderBottomColor: color.hair, backgroundColor: color.page },
  overlay: { position: 'absolute', left: 0, right: 0, zIndex: 1 },
  button: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md },
  circle: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: radius.full, backgroundColor: color.page },
});
