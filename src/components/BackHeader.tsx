import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { color, radius } from '@/theme';

/** 고정된 뒤로 헤더와 그 아래 화면 */
export function BackHeader({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { top } = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, paddingTop: top, backgroundColor: color.page }}>
      <View style={styles.header}>
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
          accessibilityRole="button"
          accessibilityLabel="뒤로"
          style={({ pressed }) => [styles.back, pressed && { backgroundColor: color.surface }]}
        >
          <ChevronLeft size={20} strokeWidth={1.7} color={color.ink} />
        </Pressable>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { minHeight: 56, justifyContent: 'center', paddingHorizontal: 6, borderBottomWidth: 1, borderBottomColor: color.hair },
  back: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md },
});
