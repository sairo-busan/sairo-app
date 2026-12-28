import { View, type DimensionValue } from 'react-native';
import { color, GUTTER, radius } from '@/theme';

type Bar = { height: number; width?: DimensionValue; round?: number };

/** 채워질 요소와 같은 크기의 회색 면을 위에서부터 쌓는다 */
export function Skeleton({ bars }: { bars: Bar[] }) {
  return (
    <View accessible accessibilityLabel="불러오고 있어요" style={{ gap: 16, paddingHorizontal: GUTTER }}>
      {bars.map(({ height, width = '100%', round = radius.md }, i) => (
        <View key={i} style={{ height, width, borderRadius: round, backgroundColor: color.surface }} />
      ))}
    </View>
  );
}
