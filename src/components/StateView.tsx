import { Pressable, StyleSheet, View } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { color, GUTTER, radius, text } from '@/theme';
import { Text } from './Text';

/** 빈 화면 · 오류. 문구와 버튼으로 둘을 가른다 */
export function StateView({
  Icon,
  title,
  body,
  action,
}: {
  Icon?: LucideIcon;
  title: string;
  body?: string;
  action?: { label: string; onPress: () => void };
}) {
  return (
    <View style={styles.box}>
      {Icon && <Icon size={36} strokeWidth={1.5} color={color.sub} />}
      <Text accessibilityRole="header" style={[text.title3, styles.center]}>{title}</Text>
      {body && <Text style={[text.body, styles.center, { color: color.sub }]}>{body}</Text>}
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

/** device 면 서버가 아니라 기기의 저장 기록을 읽지 못한 것이다 */
export function LoadError({ onRetry, device }: { onRetry: () => void; device?: boolean }) {
  return (
    <StateView
      title="불러오지 못했어요"
      body={device ? '기기에 저장된 기록을 읽지 못했어요' : '인터넷 연결을 확인해 주세요'}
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
