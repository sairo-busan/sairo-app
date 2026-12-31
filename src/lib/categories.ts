import { Bath, Beer, Coffee, Landmark, ShoppingBag, Store, Telescope, Utensils, Waves } from 'lucide-react-native';

export const ALL = '전체';

/** 이름은 글의 category 값과 같아야 한다 */
export const CATEGORIES = [
  { name: '시장', Icon: Store },
  { name: '카페', Icon: Coffee },
  { name: '맛집', Icon: Utensils },
  { name: '바다', Icon: Waves },
  { name: '쇼핑', Icon: ShoppingBag },
  { name: '문화·역사', Icon: Landmark },
  { name: '야장', Icon: Beer },
  { name: '온천·목욕', Icon: Bath },
  { name: '전망·야경', Icon: Telescope },
];
