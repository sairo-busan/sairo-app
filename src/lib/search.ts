import type { ArticleListItem } from './api';

const hasAll = (target: string, words: string[]) => words.every((word) => target.toLowerCase().includes(word));

/** 단어가 모두 나온 글만 남긴다. 제목에 다 나온 글이 먼저고, 그 안에서는 받은 순서를 지킨다 */
export function searchArticles<T extends Pick<ArticleListItem, 'title' | 'summary' | 'category'>>(articles: T[], query: string): T[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const inTitle = articles.filter((a) => hasAll(a.title, words));
  const elsewhere = articles.filter((a) => !inTitle.includes(a) && hasAll([a.title, a.summary, a.category].join(' '), words));
  return [...inTitle, ...elsewhere];
}
