import { useEffect } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSegments } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { createStore, useStore } from '@/lib/store';
import { color, GUTTER, radius, TABBAR_HEIGHT, text } from '@/theme';
import { Text } from './Text';

type ToastAction = { label: string; onPress: () => void };

const store = createStore<{ message: string; action?: ToastAction } | null>(null);

export function showToast(message: string, action?: ToastAction) {
  store.set({ message, action });
  AccessibilityInfo.announceForAccessibility(message);
}

export const hideToast = () => store.set(null);

/**
 * 스크롤 끝에 비워 둘 높이. 끝까지 내리면 마지막 카드가 토스트 위에 놓인다.
 * 글자를 키우면 줄 높이와 줄 수가 함께 늘어 배율의 제곱으로 잡는다 (100% 에서 두 줄)
 */
export function useToastSpace() {
  const { fontScale } = useWindowDimensions();
  const { bottom } = useSafeAreaInsets();
  return bottom + 40 + 40 * fontScale ** 2;
}

export function Toast() {
  const toast = useStore(store);
  const inTabs = useSegments()[0] === '(tabs)';
  const { bottom } = useSafeAreaInsets();

  useEffect(() => {
    if (!toast) return;
    let timer: ReturnType<typeof setTimeout>;
    let replaced = false;
    // TalkBack 을 켜면 기기가 더 긴 시간을 권한다
    AccessibilityInfo.getRecommendedTimeoutMillis(3000).then((ms) => {
      if (!replaced) timer = setTimeout(hideToast, ms);
    });
    return () => {
      replaced = true;
      clearTimeout(timer);
    };
  }, [toast]);

  if (!toast) return null;
  const { message, action } = toast;
  return (
    <View style={[styles.box, { bottom: bottom + 8 + (inTabs ? TABBAR_HEIGHT : 0) }]}>
      <Text style={[text.label, styles.message]}>{message}</Text>
      {action && (
        <Pressable
          onPress={() => {
            hideToast();
            action.onPress();
          }}
          accessibilityRole="button"
          style={({ pressed }) => [styles.action, pressed && { backgroundColor: color.press }]}
        >
          <Text style={[text.label, { color: color.page, fontWeight: '700' }]}>{action.label}</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    position: 'absolute',
    left: GUTTER,
    right: GUTTER,
    minHeight: 48,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    paddingLeft: 16,
    paddingRight: 8,
    borderRadius: radius.lg,
    backgroundColor: color.ink,
  },
  message: { flexGrow: 1, flexShrink: 1, flexBasis: 160, paddingVertical: 12, color: color.page },
  action: { minHeight: 48, marginLeft: 'auto', paddingHorizontal: 8, justifyContent: 'center', borderRadius: radius.md },
});
