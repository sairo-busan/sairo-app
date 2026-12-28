import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { color, radius } from '@/theme';
import { Photo } from './Photo';

/** 상세 화면의 틀. 사진이 없으면 뒤로 버튼 자리만 비운다 */
export function DetailScreen({ photo, photoHeight = 0, children }: { photo?: string | null; photoHeight?: number; children: ReactNode }) {
  const router = useRouter();
  const { top, bottom } = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, paddingTop: top, backgroundColor: color.page }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: bottom + 48 }}>
        {photo ? <Photo url={photo} style={{ height: photoHeight }} /> : <View style={{ height: 56 }} />}
        {children}
      </ScrollView>
      <Pressable
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        accessibilityRole="button"
        accessibilityLabel="뒤로"
        style={[styles.back, { top: top + 4 }]}
      >
        <View style={styles.circle}>
          <ChevronLeft size={20} strokeWidth={1.7} color={color.ink} />
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  back: { position: 'absolute', left: 10, width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  circle: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: radius.full, borderWidth: 1, borderColor: color.hair, backgroundColor: color.page },
});
