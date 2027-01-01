// 큐레이션 · 장소 · 날씨 API 와 같은 모양으로 샘플을 돌려준다. 실행: npm run sample
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';

const dir = new URL('./sample/', import.meta.url);
const { places, authors, articles, videos, sections, linkCandidates, weather } = JSON.parse(readFileSync(new URL('data.json', dir)));
const port = Number(process.env.PORT ?? 4010);

createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const query = url.searchParams;
  const send = (status, body) => {
    console.log(status, req.url);
    res.writeHead(status, { 'Content-Type': 'application/json' }).end(JSON.stringify(body));
  };
  const image = (path) => path && url.origin + path;
  const byId = (id) => places.find((p) => p.id === id);
  const toPlace = (p) => ({ contentId: p.id, title: p.title, addr1: p.addr1, firstImage: image(p.image), images: [], placeType: p.placeType ?? null, mapX: p.mapX ?? null, mapY: p.mapY ?? null });
  const toItem = ({ kind, hero, blocks, placeIds, ...a }) => ({ authorId: null, ...a, coverImage: image(a.coverImage), placeCount: placeIds.length });

  if (/^\/[a-z]+\.jpg$/.test(url.pathname)) {
    try {
      const file = readFileSync(new URL('.' + url.pathname, dir));
      return res.writeHead(200, { 'Content-Type': 'image/jpeg' }).end(file);
    } catch {
      return send(404, { error: '사진 없음' });
    }
  }
  if (url.pathname === '/api/weather') {
    return send(200, { items: Object.entries(weather).map(([category, obsrValue]) => ({ category, obsrValue })) });
  }
  // 링크를 받지 않고 늘 같은 결과를 준다
  if (url.pathname === '/api/link-resolve') {
    return send(200, {
      provider: 'youtube', url: '', title: null,
      candidates: linkCandidates.map(({ name, placeId }) => {
        const p = byId(placeId);
        return { name, place: p ? { placeId: p.id, title: p.title, addr1: p.addr1, firstImage: image(p.image) ?? null } : null };
      }),
    });
  }
  if (url.pathname === '/api/curations') {
    const kind = query.get('kind') ?? 'editor';
    const category = query.get('category');
    return send(200, articles
      .filter((a) => a.kind === kind && (!category || a.category === category) && (query.get('hero') !== '1' || a.hero))
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
      .slice(0, Number(query.get('limit') ?? 20))
      .map(toItem));
  }
  const article = url.pathname.startsWith('/api/curations/') && articles.find((a) => a.id === url.pathname.slice('/api/curations/'.length));
  if (article) {
    const { placeCount, ...item } = toItem(article);
    return send(200, {
      ...item,
      body: article.blocks.filter((b) => b.type === 'p').map((b) => b.text),
      blocks: article.blocks.map((b) =>
        b.type === 'place' ? { ...b, place: byId(b.placeId) ? toPlace(byId(b.placeId)) : null }
        : b.type === 'image' ? { ...b, url: image(b.url) }
        : b,
      ),
      places: article.placeIds.map(byId).filter(Boolean).map(toPlace),
    });
  }
  // 서버에 아직 없는 API 다. 응답 모양은 화면에 맞춰 정했다
  const author = url.pathname.startsWith('/api/authors/') && authors.find((a) => a.id === url.pathname.slice('/api/authors/'.length));
  if (author) {
    const written = articles.filter((a) => a.authorId === author.id).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    return send(200, { ...author, articles: written.map(toItem) });
  }
  if (url.pathname === '/api/places/by-ids') {
    return send(200, (query.get('ids') ?? '').split(',').map(byId).filter(Boolean).map(toPlace));
  }
  const toVideo = ({ placeIds, ...v }) => ({ ...v, thumbnail: image(v.thumbnail) });
  const [minLon, minLat, maxLon, maxLat] = (query.get('bbox') ?? '').split(',').map(Number);
  const inBox = (p) => p?.mapX > minLon && p.mapX < maxLon && p.mapY > minLat && p.mapY < maxLat;
  if (url.pathname === '/api/videos') {
    const section = query.get('section');
    if (section) {
      const ids = sections[section];
      if (!ids) return send(400, { error: '모르는 section' });
      return send(200, ids.map((id) => videos.find((v) => v.videoId === id)).map((v) => ({ ...toVideo(v), placeCount: v.placeIds.length })));
    }
    const category = query.get('category');
    return send(200, videos
      .filter((v) => v.embeddable && (!category || v.category === category) && v.placeIds.some((id) => inBox(byId(id))))
      .map((v) => ({ ...toVideo(v), places: v.placeIds.map(byId).filter(Boolean).map(toPlace) })));
  }
  // 서버에 아직 없는 API 다
  if (url.pathname === '/api/places') {
    const category = query.get('category');
    const q = query.get('q');
    if (q) return send(200, places.filter((p) => p.title.includes(q) || p.addr1?.split(' ')[1]?.includes(q)).map(toPlace));
    return send(200, places.filter((p) => inBox(p) && (!category || category.split('·').includes(p.placeType) || category === p.placeType)).map(toPlace));
  }
  const video = url.pathname.startsWith('/api/videos/') && videos.find((v) => v.videoId === url.pathname.slice('/api/videos/'.length));
  if (video) return send(200, { ...toVideo(video), places: video.placeIds.map(byId).filter(Boolean).map(toPlace) });
  // 서버에 아직 없는 API 다
  const inPlace = url.pathname.match(/^\/api\/place\/([^/]+)\/articles$/);
  if (inPlace) {
    const id = decodeURIComponent(inPlace[1]);
    return send(200, articles.filter((a) => a.placeIds.includes(id)).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).map(toItem));
  }
  const filmed = url.pathname.match(/^\/api\/place\/([^/]+)\/videos$/);
  if (filmed) return send(200, videos.filter((v) => v.placeIds.includes(decodeURIComponent(filmed[1]))).map(toVideo));
  const place = url.pathname.startsWith('/api/place/') && byId(decodeURIComponent(url.pathname.slice('/api/place/'.length)));
  if (place) {
    return send(200, {
      contentId: place.id, nameKo: place.title, addr1: place.addr1, mapX: place.mapX ?? null, mapY: place.mapY ?? null,
      images: place.image ? [image(place.image)] : [], descKo: place.desc,
      placeType: place.placeType ?? null, tipsKo: { route: place.tips?.[0] ?? null, photo: place.tips?.[1] ?? null, caution: place.tips?.[2] ?? null },
    });
  }
  send(404, { error: '찾을 수 없습니다' });
}).listen(port, () => console.log(`샘플 API http://localhost:${port}`));
