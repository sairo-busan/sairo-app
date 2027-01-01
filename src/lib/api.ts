/** 서버 응답 중 화면이 쓰는 칸만 적는다 */

/** GET /api/places/by-ids 의 한 줄. 글 상세의 장소도 같은 모양이다 */
export type Place = {
  contentId: string;
  title: string;
  addr1: string | null;
  firstImage: string | null;
  images: string[];
  placeType: string | null;
  mapX: number | null;
  mapY: number | null;
};

/** GET /api/curations */
export type ArticleListItem = {
  id: string;
  title: string;
  summary: string;
  coverImage?: string | null;
  category: string | null;
  author: string | null;
  authorId: string | null;
  publishedAt: string;
  updatedAt: string;
  placeCount: number;
  tags: string[];
  areaNames: string[];
};

export type ArticleBlock =
  | { type: 'p'; text: string }
  | { type: 'image'; url: string; caption: string | null }
  | { type: 'place'; placeId: string; place: Place | null };

/** GET /api/curations/[id] */
export type Article = Omit<ArticleListItem, 'placeCount'> & {
  blocks: ArticleBlock[];
  places: Place[];
};

/** GET /api/videos/[id]. duration 은 ISO 8601 (`PT3M24S`) */
export type Video = {
  videoId: string;
  title: string;
  channelTitle: string;
  thumbnail: string | null;
  duration: string;
  isShort: boolean;
  embeddable: boolean;
  /** GET /api/videos?section= 에만 있다 */
  placeCount?: number;
};

export type VideoDetail = Video & { places: Place[] };

/** GET /api/videos?bbox=. places 는 샘플 서버에만 있다 */
export type RegionVideo = Video & { places: Place[] };

/** query 는 bbox 와 category. 범위나 이름(q)으로 장소를 찾는 GET /api/places 는 샘플 서버에만 있다 */
export async function getRegion(query: string, signal: AbortSignal): Promise<{ videos: RegionVideo[]; places: Place[] }> {
  const [videos, places] = await Promise.all([getJson<RegionVideo[]>(`/api/videos?${query}`, signal), getJson<Place[]>(`/api/places?${query}`, signal)]);
  return { videos, places };
}

/** 링크에서 찾은 장소 하나. place 는 앱에 같은 장소가 있을 때만 있다 */
export type LinkCandidate = {
  name: string;
  place: { placeId: string; title: string; addr1: string | null; firstImage: string | null } | null;
};

/** GET /api/link-resolve. 지금은 샘플 서버의 정해진 결과만 받는다 */
export type LinkResult = { candidates: LinkCandidate[] };

/** GET /api/authors/[id]. 샘플 서버에만 있다. articles 는 고친 날 순이다 */
export type Author = {
  id: string;
  name: string;
  image: string | null;
  activity: string | null;
  bio: string | null;
  articles: ArticleListItem[];
};

/** GET /api/place/[id] */
export type PlaceDetail = {
  contentId: string;
  nameKo: string;
  addr1: string | null;
  mapX: number | null;
  mapY: number | null;
  images: string[];
  descKo: string | null;
  placeType: string | null;
  tipsKo: { route: string | null; photo: string | null; caution: string | null };
};

export class NotFoundError extends Error {}

const TIMEOUT_MS = 10_000;

export async function getJson<T>(path: string, signal: AbortSignal): Promise<T> {
  const base = process.env.EXPO_PUBLIC_API_BASE?.replace(/\/$/, '');
  if (!base) throw new Error('EXPO_PUBLIC_API_BASE 가 비어 있다');

  const controller = new AbortController();
  const abort = () => controller.abort();
  const timer = setTimeout(abort, TIMEOUT_MS);
  signal.addEventListener('abort', abort);
  try {
    const res = await fetch(base + path, { signal: controller.signal });
    if (res.status === 404) throw new NotFoundError(path);
    if (!res.ok) throw new Error(`${path} ${res.status}`);
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort', abort);
  }
}

/** 서버는 에디터 글과 사용자 글을 따로 준다. 함께 보이는 목록은 둘을 합쳐 고친 날 순으로 놓는다 */
export async function getArticles(query: string, signal: AbortSignal): Promise<ArticleListItem[]> {
  const kinds = new URLSearchParams(query).has('kind') ? [''] : ['&kind=editor', '&kind=user'];
  const lists = await Promise.all(kinds.map((kind) => getJson<ArticleListItem[]>(`/api/curations?limit=50&${query}${kind}`, signal)));
  return lists.flat().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export type HomeArticles = { heroes: ArticleListItem[]; editors: ArticleListItem[]; count: number; newCategories: (string | null)[] };

const NEW_FOR_MS = 7 * 24 * 60 * 60 * 1000;

export async function getHomeArticles(_: string, signal: AbortSignal): Promise<HomeArticles> {
  const [heroes, editors, all] = await Promise.all(['hero=1', 'kind=editor', ''].map((query) => getArticles(query, signal)));
  const isNew = (a: ArticleListItem) => Date.now() - Date.parse(a.publishedAt) < NEW_FOR_MS;
  return { heroes, editors, count: all.length, newCategories: all.filter(isNew).map((a) => a.category) };
}

/** GET /api/weather. 기상청 초단기실황을 그대로 준다. T1H 는 기온, PTY 는 강수 형태(0 이면 없음) */
export type Weather = { items: { category: string; obsrValue: string }[] };

/** 서버가 한 번에 받는 ID 는 300개까지다. 넘는 몫은 조용히 버리므로 나눠 부른다 */
const IDS_PER_REQUEST = 100;

export async function getPlacesByIds(ids: string[], signal: AbortSignal): Promise<Place[]> {
  const chunks: string[][] = [];
  for (let i = 0; i < ids.length; i += IDS_PER_REQUEST) chunks.push(ids.slice(i, i + IDS_PER_REQUEST));
  const lists = await Promise.all(
    chunks.map((chunk) => getJson<Place[]>(`/api/places/by-ids?ids=${chunk.join(',')}`, signal)),
  );
  return lists.flat();
}
