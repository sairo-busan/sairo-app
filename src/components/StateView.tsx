import { Pressable, StyleSheet, View } from 'react-native';
import { color, GUTTER, radius, text } from '@/theme';
import { Text } from './Text';

/** 빈 화면 · 오류. 문구와 버튼으로 둘을 가른다 */
export function StateView({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: { label: string; onPress: () => void };
}) {
  return (
    <View style={styles.box}>
      <Text accessibilityRole="header" style={[text.title3, styles.center]}>{title}</Text>
      <Text style={[text.body, styles.center, { color: color.sub }]}>{body}</Text>
      {action && (
        <Pressable
          onPress={action.onPress}
          accessibilityRole="button"
          style={({ pressed }) => [styles.button, pressed && { backgroundColor: color.press }]}
        >
          <Text style={[text.bodyMedium, { color: color.page }]}>{action.label}</Text>
        </Pressable>
      )}
    </View>
  );
}

export function LoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <StateView
      title="불러오지 못했어요"
      body="인터넷 연결을 확인해 주세요"
      action={{ label: '다시 시도', onPress: onRetry }}
    />
  );
}

const styles = StyleSheet.create({
  box: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 48, paddingHorizontal: GUTTER },
  center: { textAlign: 'center' },
  button: {
    minHeight: 48,
    marginTop: 16,
    paddingHorizontal: 20,
    paddingVertical: 12,
    justifyContent: 'center',
    borderRadius: radius.lg,
    backgroundColor: color.ink,
  },
});
