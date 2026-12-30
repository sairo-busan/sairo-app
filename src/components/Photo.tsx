import type { StyleProp, ImageStyle } from 'react-native';
import { Image } from 'expo-image';
import { secureImageUrl } from '@/lib/display';
import { color } from '@/theme';

/** 사진이 없거나 못 불러오면 회색 면이 남는다 */
export function Photo({ url, style, transition = 150, onError }: { url: string | null; style: StyleProp<ImageStyle>; transition?: number; onError?: () => void }) {
  return (
    <Image
      source={url ? secureImageUrl(url) : null}
      contentFit="cover"
      transition={transition}
      onError={onError}
      accessible={false}
      style={[{ backgroundColor: color.surface }, style]}
    />
  );
}
