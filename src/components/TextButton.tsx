import { Pressable, type TextStyle } from 'react-native';
import { color, radius, text } from '@/theme';
import { Text } from './Text';

/** 헤더에 놓는 글자 버튼 */
export function TextButton({ label, onPress, style }: { label: string; onPress: () => void; style?: TextStyle }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        { minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14, borderRadius: radius.md },
        pressed && { backgroundColor: color.surface },
      ]}
    >
      <Text style={[text.bodyMedium, style]}>{label}</Text>
    </Pressable>
  );
}
