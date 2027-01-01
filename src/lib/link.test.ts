import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isLink } from './link.ts';

test('https 로 시작하는 주소만 링크로 본다', () => {
  for (const ok of ['https://youtu.be/abc', 'https://www.youtube.com/shorts/x?si=1', 'https://naver.me']) assert.equal(isLink(ok), true, ok);
  for (const no of ['', '부산 맛집', 'youtube.com/x', 'http://youtu.be/abc', 'https://youtube', 'https://a.b/c d', 'javascript:alert(1)']) assert.equal(isLink(no), false, no);
});
