import { useEffect } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter, useSegments } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { createStore, useStore } from '@/lib/store';
import { color, GUTTER, radius, TABBAR_HEIGHT, text } from '@/theme';

const store = createStore<{ message: string; linkToSaved: boolean } | null>(null);

export function showToast(message: string, { linkToSaved = false } = {}) {
  store.set({ message, linkToSaved });
  AccessibilityInfo.announceForAccessibility(message);
}

export function Toast() {
  const router = useRouter();
  const toast = useStore(store);
  const inTabs = useSegments()[0] === '(tabs)';
  const { bottom } = useSafeAreaInsets();

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => store.set(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  if (!toast) return null;
  return (
    <View style={[styles.box, { bottom: bottom + 8 + (inTabs ? TABBAR_HEIGHT : 0) }]}>
      <Text style={[text.label, styles.message]}>{toast.message}</Text>
      {toast.linkToSaved && (
        <Pressable
          onPress={() => {
            store.set(null);
            router.dismissTo('/saved');
          }}
          accessibilityRole="button"
          style={({ pressed }) => [styles.action, pressed && { backgroundColor: color.press }]}
        >
          <Text style={[text.label, { color: color.page, fontWeight: '700' }]}>저장한 곳 보기</Text>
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
