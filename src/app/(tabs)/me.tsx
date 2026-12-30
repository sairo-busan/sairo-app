import { ScrollView, StyleSheet, View } from 'react-native';
import Constants from 'expo-constants';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '@/components/Text';
import { color, GUTTER, text } from '@/theme';

export default function MeTab() {
  const { top } = useSafeAreaInsets();
  const version = Constants.expoConfig?.version;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: color.page }} contentContainerStyle={[styles.page, { paddingTop: top + 12 }]}>
      <Text accessibilityRole="header" style={text.title1}>내 정보</Text>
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
  version: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
});
