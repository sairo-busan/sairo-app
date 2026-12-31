import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, StyleSheet, View } from 'react-native';
import { X } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { color, GUTTER, radius, text } from '@/theme';
import { Text } from './Text';

/** 아래에서 올라오는 시트의 틀. 뒤로 버튼과 바깥 터치로 닫힌다. onBack 을 주면 뒤로 버튼은 그것만 한다 */
export function Sheet({ onClose, onBack = onClose, children }: { onClose: () => void; onBack?: () => void; children: ReactNode }) {
  const { top, bottom } = useSafeAreaInsets();
  return (
    <Modal transparent statusBarTranslucent navigationBarTranslucent animationType="fade" onRequestClose={onBack}>
      <KeyboardAvoidingView behavior="padding" style={[styles.screen, { paddingTop: top + 16 }]}>
        <Pressable accessibilityLabel="닫기" accessibilityRole="button" onPress={onClose} style={[StyleSheet.absoluteFill, styles.dim]} />
        <View style={[styles.sheet, { paddingBottom: bottom + 16 }]}>
          <View style={styles.handle} />
          {children}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export function SheetTitle({ onClose, children }: { onClose: () => void; children: string }) {
  return (
    <View style={styles.head}>
      <Text accessibilityRole="header" style={[text.title3, { flex: 1 }]}>{children}</Text>
      <Pressable
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel="닫기"
        style={({ pressed }) => [styles.close, pressed && { backgroundColor: color.surface }]}
      >
        <X size={20} strokeWidth={1.7} color={color.ink} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'flex-end' },
  dim: { backgroundColor: 'rgba(0,0,0,0.45)' },
  sheet: { flexShrink: 1, borderTopLeftRadius: radius.xl2, borderTopRightRadius: radius.xl2, backgroundColor: color.page },
  head: { flexDirection: 'row', alignItems: 'center', paddingLeft: GUTTER, paddingRight: GUTTER - 14 },
  close: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md },
  handle: { alignSelf: 'center', width: 36, height: 4, marginVertical: 10, borderRadius: radius.full, backgroundColor: color.line },
});
