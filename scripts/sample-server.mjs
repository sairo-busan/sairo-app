// 큐레이션 · 장소 API 와 같은 모양으로 샘플 글 한 편을 돌려준다. 실행: npm run sample
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';

const dir = new URL('./sample/', import.meta.url);
const { places, article } = JSON.parse(readFileSync(new URL('data.json', dir)));
const port = Number(process.env.PORT ?? 4010);

createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const send = (status, body) => {
    console.log(status, req.url);
    res.writeHead(status, { 'Content-Type': 'application/json' }).end(JSON.stringify(body));
  };
  const image = (path) => path && url.origin + path;
  const toPlace = (p) => ({ contentId: p.id, title: p.title, addr1: p.addr1, firstImage: image(p.image), images: [] });
  const byId = (id) => places.find((p) => p.id === id);
  const { blocks, placeIds, ...meta } = { ...article, coverImage: image(article.coverImage) };

  if (/^\/[a-z]+\.jpg$/.test(url.pathname)) {
    try {
      return res.writeHead(200, { 'Content-Type': 'image/jpeg' }).end(readFileSync(new URL('.' + url.pathname, dir)));
    } catch {
      return send(404, { error: '사진 없음' });
    }
  }
  if (url.pathname === '/api/curations') return send(200, [{ ...meta, authorId: null, placeCount: placeIds.length }]);
  if (url.pathname === `/api/curations/${article.id}`) {
    return send(200, {
      ...meta,
      authorId: null,
      body: blocks.filter((b) => b.type === 'p').map((b) => b.text),
      blocks: blocks.map((b) =>
        b.type === 'place' ? { ...b, place: byId(b.placeId) ? toPlace(byId(b.placeId)) : null }
        : b.type === 'image' ? { ...b, url: image(b.url) }
        : b,
      ),
      places: placeIds.map(byId).filter(Boolean).map(toPlace),
    });
  }
  if (url.pathname === '/api/places/by-ids') {
    return send(200, (url.searchParams.get('ids') ?? '').split(',').map(byId).filter(Boolean).map(toPlace));
  }
  const place = url.pathname.startsWith('/api/place/') && byId(decodeURIComponent(url.pathname.slice('/api/place/'.length)));
  if (place) {
    return send(200, {
      contentId: place.id, nameKo: place.title, addr1: place.addr1, images: place.image ? [image(place.image)] : [], descKo: place.desc,
    });
  }
  send(404, { error: '찾을 수 없습니다' });
}).listen(port, () => console.log(`샘플 API http://localhost:${port}`));
