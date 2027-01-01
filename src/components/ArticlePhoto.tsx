import { useState } from 'react';
import type { ImageStyle, StyleProp } from 'react-native';
import { Image } from 'expo-image';
import { Photo } from './Photo';

/** 글의 대표 사진. 사진이 없거나 불러오지 못하면 대체 그림을 보인다 */
export function ArticlePhoto({ url, style, emptyStyle, transition }: { url?: string | null; style: StyleProp<ImageStyle>; emptyStyle?: StyleProp<ImageStyle>; transition?: number }) {
  const [failed, setFailed] = useState<string | null>(null);
  return url && url !== failed ? (
    <Photo url={url} transition={transition} onError={() => setFailed(url)} style={style} />
  ) : (
    <Image source={require('../../assets/place-1x1.svg')} accessible={false} style={emptyStyle ?? style} />
  );
}
