import { useEffect } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSegments } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { createStore, useStore } from '@/lib/store';
import { color, GUTTER, radius, TABBAR_HEIGHT, text } from '@/theme';

type ToastAction = { label: string; onPress: () => void };

const store = createStore<{ message: string; action?: ToastAction } | null>(null);

export function showToast(message: string, action?: ToastAction) {
  store.set({ message, action });
  AccessibilityInfo.announceForAccessibility(message);
}

export const hideToast = () => store.set(null);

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
