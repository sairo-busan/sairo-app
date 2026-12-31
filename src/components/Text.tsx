import { Text as RNText, type TextProps } from 'react-native';
import { keepAll } from '@/lib/display';

/** 한국어를 단어 중간에서 끊지 않는 글자. 줄바꿈용 문자가 읽히지 않게 원문을 라벨로 둔다 */
export function Text({ children, ...props }: Omit<TextProps, 'children'> & { children: string | null | undefined }) {
  if (!children) return null;
  return <RNText accessibilityLabel={children} {...props}>{keepAll(children)}</RNText>;
}
