import assert from 'node:assert/strict';
import { test } from 'node:test';
import { currentWeather, keepAll } from './display.ts';

test('한국어 단어 안에서만 줄바꿈을 막고 띄어쓰기와 영문은 그대로 둔다', () => {
  const J = '\u2060';
  assert.equal(keepAll('해 지는'), `해 지${J}는`);
  assert.equal(keepAll('낙조2길 77'), `낙${J}조${J}2${J}길 77`);
  assert.equal(keepAll('SAIRO Pick'), 'SAIRO Pick');
  assert.equal(keepAll('문화·역사'), `문${J}화${J}·역${J}사`);
});

test('기온이 있을 때만 날씨를 보이고, 비와 눈을 가른다', () => {
  const items = (T1H: string, PTY: string) => [{ category: 'T1H', obsrValue: T1H }, { category: 'PTY', obsrValue: PTY }];
  assert.deepEqual(currentWeather(items('18.4', '0')), { temperature: 18, sky: 'clear' });
  assert.equal(currentWeather(items('3', '1'))?.sky, 'rain');
  assert.equal(currentWeather(items('-1', '3'))?.sky, 'snow');
  assert.equal(currentWeather([]), null);
});
