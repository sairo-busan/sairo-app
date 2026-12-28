import assert from 'node:assert/strict';
import { test } from 'node:test';
import { keepAll } from './display.ts';

test('한국어 단어 안에서만 줄바꿈을 막고 띄어쓰기와 영문은 그대로 둔다', () => {
  const J = '\u2060';
  assert.equal(keepAll('해 지는'), `해 지${J}는`);
  assert.equal(keepAll('낙조2길 77'), `낙${J}조${J}2${J}길 77`);
  assert.equal(keepAll('SAIRO Pick'), 'SAIRO Pick');
});
