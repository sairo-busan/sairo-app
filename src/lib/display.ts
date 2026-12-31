import type { Place, PlaceDetail } from './api';

/** "부산광역시 중구 …" → "중구" */
export const districtOf = (addr1: string | null) => addr1?.split(' ')[1] ?? null;

/** "시장 · 중구" */
export const placeMeta = (place: { placeType: string | null; addr1: string | null }) => joinMeta(place.placeType, districtOf(place.addr1));

export const thumbnailOf = (place: Place) => place.firstImage ?? place.images[0] ?? null;

/** 좌표가 있는 장소만 핀이 된다. 번호는 좌표 없는 장소도 세어 줄의 번호와 같다. 경도가 mapX 다 */
export const toPins = (places: (Place | null)[]) =>
  places.flatMap((place, i) =>
    place?.mapX != null && place.mapY != null ? [{ id: place.contentId, latitude: place.mapY, longitude: place.mapX, order: i + 1 }] : [],
  );

/** 관광공사 사진 주소는 http 로 오는데 앱은 평문 통신을 막는다 */
export const secureImageUrl = (url: string) => url.replace(/^http:\/\/tong\.visitkorea/, 'https://tong.visitkorea');

export function monthDay(iso: string): string | null {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : `${date.getMonth() + 1}월 ${date.getDate()}일`;
}

export function month(iso: string): string | null {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : `${date.getMonth() + 1}월`;
}

/** "PT3M24S" → "3:24". 읽을 수 없으면 null */
export function playTime(iso: string): string | null {
  const match = iso.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
  if (!match) return null;
  const [h, m, s] = match.slice(1).map((n) => Number(n ?? 0));
  const two = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${two(m)}:${two(s)}` : `${m}:${two(s)}`;
}

/** 초단기실황에서 기온과 내리는 것. 강수가 없다는 값으로는 맑음과 흐림을 가를 수 없다. 기온이 없으면 null */
export function currentWeather(items: { category: string; obsrValue: string }[]) {
  const value = (category: string) => Number(items.find((i) => i.category === category)?.obsrValue ?? NaN);
  const temperature = value('T1H');
  const precipitation = value('PTY');
  if (Number.isNaN(temperature)) return null;
  const falling: 'rain' | 'snow' | null = [1, 2, 5, 6].includes(precipitation) ? 'rain' : [3, 7].includes(precipitation) ? 'snow' : null;
  return { temperature: Math.round(temperature), falling };
}

export const joinMeta = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' · ');

/** 공유할 웹 주소. 글(article)은 웹에 화면이 없어 아직 열리지 않는 임시 주소다 */
export const webUrl = (kind: 'place' | 'article', id: string) => `https://cultural-fit-busan.vercel.app/ko/${kind}/${encodeURIComponent(id)}`;

/** 카카오맵 웹 주소. 좌표가 있으면 길찾기, 없으면 이름과 주소로 검색한다. 이름의 쉼표는 좌표 구분과 섞이므로 지운다 */
export function directionsUrl({ nameKo, addr1, mapX, mapY }: PlaceDetail): string {
  return mapX != null && mapY != null
    ? `https://map.kakao.com/link/to/${encodeURIComponent(nameKo.replaceAll(',', ' '))},${mapY},${mapX}`
    : `https://map.kakao.com/link/search/${encodeURIComponent([nameKo, addr1].filter(Boolean).join(' '))}`;
}

/** 받침이 있으면 "을", 없으면 "를" */
export function withObjectParticle(name: string): string {
  const code = name.charCodeAt(name.length - 1) - 0xac00;
  if (code < 0 || code > 11171) return `${name}을(를)`;
  return name + (code % 28 ? '을' : '를');
}

/** RN 에는 word-break: keep-all 이 없어 한글과 붙은 글자 사이에 줄바꿈 금지 문자(U+2060)를 넣는다. 가운뎃점 뒤는 끊어도 된다 */
export const keepAll = (s: string) => s.replace(/(?<=[가-힣])(?=\S)|(?<=[^\s·])(?=[가-힣])/g, '\u2060');
