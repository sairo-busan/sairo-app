import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { ChevronRight, Heart } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '@/components/Text';
import { color, GUTTER, radius, text } from '@/theme';

export default function MeTab() {
  const router = useRouter();
  const { top } = useSafeAreaInsets();
  const version = Constants.expoConfig?.version;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: color.page }} contentContainerStyle={[styles.page, { paddingTop: top + 12 }]}>
      <Text accessibilityRole="header" style={text.title1}>내 정보</Text>
      <View style={styles.section}>
        <Text accessibilityRole="header" style={text.title3}>내 활동</Text>
        <Pressable
          onPress={() => router.navigate('/liked')}
          accessibilityRole="button"
          style={({ pressed }) => [styles.activity, pressed && { backgroundColor: color.hair }]}
        >
          <Heart size={24} strokeWidth={1.7} color={color.ink} />
          <Text style={[text.bodyMedium, { flex: 1 }]}>좋아요한 영상</Text>
          <ChevronRight size={20} strokeWidth={1.7} color={color.sub} />
        </Pressable>
        <Text style={text.labelSm}>좋아요와 저장 기록은 이 기기에 보관돼요.</Text>
      </View>
      {version && (
        <View style={styles.section}>
          <Text accessibilityRole="header" style={text.title3}>앱 정보</Text>
          <View accessible style={styles.version}>
            <Text style={text.body}>앱 버전</Text>
            <Text style={[text.body, { color: color.sub }]}>{version}</Text>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { gap: 32, paddingHorizontal: GUTTER, paddingBottom: 48 },
  section: { gap: 12 },
  activity: { minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: radius.lg, backgroundColor: color.surface },
  version: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
});
