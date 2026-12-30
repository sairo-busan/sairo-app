import assert from 'node:assert/strict';
import { test } from 'node:test';
import { currentWeather, directionsUrl, keepAll, playTime, toPins } from './display.ts';

test('한국어 단어 안에서만 줄바꿈을 막고 띄어쓰기와 영문은 그대로 둔다', () => {
  const J = '\u2060';
  assert.equal(keepAll('해 지는'), `해 지${J}는`);
  assert.equal(keepAll('낙조2길 77'), `낙${J}조${J}2${J}길 77`);
  assert.equal(keepAll('SAIRO Pick'), 'SAIRO Pick');
  assert.equal(keepAll('문화·역사'), `문${J}화${J}·역${J}사`);
});

test('기온이 있을 때만 날씨를 보이고, 비와 눈을 가른다', () => {
  const items = (T1H: string, PTY: string) => [{ category: 'T1H', obsrValue: T1H }, { category: 'PTY', obsrValue: PTY }];
  assert.deepEqual(currentWeather(items('18.4', '0')), { temperature: 18, falling: null });
  assert.equal(currentWeather(items('3', '1'))?.falling, 'rain');
  assert.equal(currentWeather(items('-1', '3'))?.falling, 'snow');
  assert.equal(currentWeather([]), null);
});

test('길찾기는 좌표가 있으면 위도, 경도 순으로 넘기고 없으면 검색한다', () => {
  const place = { contentId: '1', nameKo: '가,나', addr1: '중구', mapX: 129.1, mapY: 35.2, images: [], descKo: null, placeType: null, tipsKo: { route: null, photo: null, caution: null } };
  assert.equal(directionsUrl(place), `https://map.kakao.com/link/to/${encodeURIComponent('가 나')},35.2,129.1`);
  assert.equal(directionsUrl({ ...place, mapX: null }), `https://map.kakao.com/link/search/${encodeURIComponent('가,나 중구')}`);
});

test('영상 길이를 분:초로 쓰고, 한 시간이 넘으면 시간도 쓴다', () => {
  assert.deepEqual(['PT48S', 'PT10M5S', 'PT1H2M', 'P1D'].map(playTime), ['0:48', '10:05', '1:02:00', null]);
});

test('좌표 없는 장소는 핀이 없고, 남은 핀은 줄의 번호를 지킨다', () => {
  const place = (contentId: string, mapX: number | null) => ({ contentId, title: '', addr1: null, firstImage: null, images: [], placeType: null, mapX, mapY: 35.1 });
  assert.deepEqual(toPins([place('a', 129), place('b', null), null, place('c', 129.1)]), [
    { id: 'a', latitude: 35.1, longitude: 129, order: 1 },
    { id: 'c', latitude: 35.1, longitude: 129.1, order: 4 },
  ]);
});
