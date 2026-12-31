import { Image, type ImageSourcePropType } from 'react-native';

/** 분류 이름별 핀 그림. 앞은 보통, 뒤는 고른 핀이다 */
const PINS: Record<string, [ImageSourcePropType, ImageSourcePropType]> = {
  시장: [require('../../assets/pins/market.png'), require('../../assets/pins/market-on.png')],
  카페: [require('../../assets/pins/cafe.png'), require('../../assets/pins/cafe-on.png')],
  맛집: [require('../../assets/pins/food.png'), require('../../assets/pins/food-on.png')],
  바다: [require('../../assets/pins/sea.png'), require('../../assets/pins/sea-on.png')],
  쇼핑: [require('../../assets/pins/shopping.png'), require('../../assets/pins/shopping-on.png')],
  '문화·역사': [require('../../assets/pins/culture.png'), require('../../assets/pins/culture-on.png')],
  야장: [require('../../assets/pins/bar.png'), require('../../assets/pins/bar-on.png')],
  '온천·목욕': [require('../../assets/pins/bath.png'), require('../../assets/pins/bath-on.png')],
  '전망·야경': [require('../../assets/pins/view.png'), require('../../assets/pins/view-on.png')],
  기타: [require('../../assets/pins/place.png'), require('../../assets/pins/place-on.png')],
};

const uri = (source: ImageSourcePropType) => Image.resolveAssetSource(source)!.uri;

export const PIN_IMAGES = Object.entries(PINS).map(([name, [off, on]]) => ({ name, off: uri(off), on: uri(on) }));
export const ME_IMAGE = uri(require('../../assets/pins/me.png'));

/** 장소의 placeType 은 「전망」처럼 분류 이름의 일부일 수 있다 */
export const pinOf = (placeType: string | null) =>
  Object.keys(PINS).find((name) => placeType && (name === placeType || name.split('·').includes(placeType))) ?? '기타';
