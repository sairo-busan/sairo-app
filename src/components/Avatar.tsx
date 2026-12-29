import { View } from 'react-native';
import { color, radius, text } from '@/theme';
import { Photo } from './Photo';
import { Text } from './Text';

/** 사진이 없으면 이름 첫 글자를 보인다 */
export function Avatar({ name, image, size }: { name: string; image?: string | null; size: number }) {
  const shape = { width: size, height: size, borderRadius: radius.full };
  if (image) return <Photo url={image} style={shape} />;
  return (
    <View
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={[shape, { alignItems: 'center', justifyContent: 'center', backgroundColor: color.ink }]}
    >
      <Text allowFontScaling={false} style={[text.bodyMedium, { color: color.page, fontWeight: '700', fontSize: size * 0.4 }]}>
        {[...name.replace(/^@/, '')][0] ?? ''}
      </Text>
    </View>
  );
}
