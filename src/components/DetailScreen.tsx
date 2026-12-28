import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { color, radius } from '@/theme';
import { Photo } from './Photo';

/** 상세 화면의 틀. 헤더는 고정이고 그 아래만 스크롤한다 */
export function DetailScreen({ photo, photoHeight = 0, children }: { photo?: string | null; photoHeight?: number; children: ReactNode }) {
  const router = useRouter();
  const { top, bottom } = useSafeAreaInsets();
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
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: bottom + 48 }}>
        {photo && <Photo url={photo} style={{ height: photoHeight }} />}
        {children}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { minHeight: 56, justifyContent: 'center', paddingHorizontal: 6, borderBottomWidth: 1, borderBottomColor: color.hair },
  back: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md },
});
