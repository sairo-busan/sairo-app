import type { TextStyle } from 'react-native';

/** cultural-fit-busan docs/design/DESIGN.md v3 토큰 */
export const color = {
  ink: '#101318',
  press: '#343942',
  sub: '#6b7078',
  subOnSurface: '#3a3e45',
  surface: '#f2f3f5',
  line: '#d8d9dc',
  hair: '#e3e5e8',
  page: '#ffffff',
  badge: '#b3402f',
};

export const radius = { md: 8, lg: 12, xl2: 20, full: 9999 };
export const GUTTER = 20;
export const TABBAR_HEIGHT = 64;

const type = (fontSize: number, lineHeight: number, fontWeight: TextStyle['fontWeight']): TextStyle => ({
  fontFamily: 'Pretendard',
  fontSize,
  lineHeight,
  fontWeight,
  color: color.ink,
});

export const text = {
  title1: type(28, 38, '700'),
  title2: type(22, 30, '700'),
  title3: type(20, 28, '700'),
  body: type(16, 24, '400'),
  bodyMedium: type(16, 24, '500'),
  label: type(14, 20, '500'),
  labelSm: { ...type(13, 18, '400'), color: color.sub },
  caption: { ...type(12, 16, '400'), color: color.sub },
};
