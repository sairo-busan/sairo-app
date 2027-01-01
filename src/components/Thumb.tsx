import type { ImageStyle, StyleProp } from 'react-native';
import { Image } from 'expo-image';
import type { Place } from '@/lib/api';
import { thumbnailOf } from '@/lib/display';
import { Photo } from './Photo';

/** 장소 사진. 사진이 없는 장소는 대체 그림을 보인다 */
export function Thumb({ place, style }: { place?: Place | null; style: StyleProp<ImageStyle> }) {
  const url = place && thumbnailOf(place);
  return url ? (
    <Photo url={url} style={style} />
  ) : (
    <Image source={require('../../assets/place-1x1.svg')} accessible={false} style={style} />
  );
}
