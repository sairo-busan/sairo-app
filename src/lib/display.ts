import type { Place } from './api';

/** "부산광역시 중구 …" → "중구" */
export const districtOf = (addr1: string | null) => addr1?.split(' ')[1] ?? null;

export const thumbnailOf = (place: Place) => place.firstImage ?? place.images[0] ?? null;

/** 관광공사 사진 주소는 http 로 오는데 앱은 평문 통신을 막는다 */
export const secureImageUrl = (url: string) => url.replace(/^http:\/\/tong\.visitkorea/, 'https://tong.visitkorea');

export function monthDay(iso: string): string | null {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : `${date.getMonth() + 1}월 ${date.getDate()}일`;
}

export const joinMeta = (...parts: (string | null | undefined)[]) => parts.filter(Boolean).join(' · ');

/** 받침이 있으면 "을", 없으면 "를" */
export function withObjectParticle(name: string): string {
  const code = name.charCodeAt(name.length - 1) - 0xac00;
  if (code < 0 || code > 11171) return `${name}을(를)`;
  return name + (code % 28 ? '을' : '를');
}

/** RN 에는 word-break: keep-all 이 없어 한글과 붙은 글자 사이에 줄바꿈 금지 문자(U+2060)를 넣는다 */
export const keepAll = (s: string) => s.replace(/(?<=[가-힣])(?=\S)|(?<=\S)(?=[가-힣])/g, '\u2060');
