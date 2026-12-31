import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Map } from 'lucide-react-native';
import { AuthorRow } from '@/components/AuthorRow';
import { ArticleTile } from '@/components/ArticleTile';
import { DetailScreen } from '@/components/DetailScreen';
import { Photo } from '@/components/Photo';
import { PlaceRow } from '@/components/PlaceRow';
import { openShareSheet } from '@/components/ShareSheet';
import { Skeleton } from '@/components/Skeleton';
import { LoadError, StateView } from '@/components/StateView';
import { Text } from '@/components/Text';
import { useQuery } from '@/hooks/useQuery';
import type { Article, ArticleBlock, ArticleListItem, Author } from '@/lib/api';
import { joinMeta, month, toPins, webUrl } from '@/lib/display';
import { color, GUTTER, radius, text } from '@/theme';

export default function ArticleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const query = useQuery<Article>(`/api/curations/${id}`);
  const authorId = query.status === 'ok' ? query.data.authorId : null;
  const authorQuery = useQuery<Author>(authorId ? `/api/authors/${authorId}` : null);

  if (query.status !== 'ok') {
    return (
      <DetailScreen>
        {query.status === 'loading' && <Skeleton bars={[{ height: 240 }, { height: 32, width: '80%' }, { height: 96 }, { height: 78 }]} />}
        {query.status === 'error' && <LoadError onRetry={query.retry} />}
        {query.status === 'notFound' && <StateView title="글을 찾을 수 없어요" body="글이 내려갔거나 주소가 바뀌었어요" />}
      </DetailScreen>
    );
  }

  const article = query.data;
  const topic = joinMeta(article.category, article.areaNames[0]);
  // 글쓴이 조회에 실패해도 글은 그대로 읽는다
  const author = authorQuery.status === 'ok' ? authorQuery.data : null;
  const inBody = new Set(article.blocks.flatMap((b) => (b.type === 'place' ? [b.placeId] : [])));
  const others = article.places.filter((p) => !inBody.has(p.contentId));

  return (
    <DetailScreen
      photo={article.coverImage ?? null}
      photoHeight={320}
      onShare={() => openShareSheet({ title: article.title, meta: article.author ?? '', image: article.coverImage ?? null, url: webUrl('article', article.id) })}
    >
      <View style={styles.head}>
        {topic !== '' && <Text style={text.caption}>{topic}</Text>}
        <Text accessibilityRole="header" style={text.title1}>{article.title}</Text>
        <AuthorRow name={article.author} author={author} publishedAt={article.publishedAt} />
      </View>
      {toPins(article.places).length > 0 && (
        <Pressable
          onPress={() => router.navigate({ pathname: '/article/[id]/map', params: { id } })}
          accessibilityRole="button"
          style={({ pressed }) => [styles.map, pressed && { backgroundColor: color.surface }]}
        >
          <Map size={20} strokeWidth={1.7} color={color.ink} />
          <Text style={[text.bodyMedium, { flexShrink: 1 }]}>{`장소 ${article.places.length}곳 지도에서 보기`}</Text>
        </Pressable>
      )}
      <View style={styles.body}>
        {article.blocks.map((block, i) => <Block key={i} block={block} />)}
      </View>
      {others.length > 0 && (
        <View style={styles.places}>
          <Text accessibilityRole="header" style={text.title3}>이 글의 장소</Text>
          {others.map((place) => <PlaceRow key={place.contentId} place={place} card />)}
        </View>
      )}
      {article.tags.length > 0 && (
        <View style={styles.tags}>
          {article.tags.map((tag) => (
            <View key={tag} style={styles.tag}>
              <Text style={[text.caption, { color: color.subOnSurface }]}>{`#${tag}`}</Text>
            </View>
          ))}
        </View>
      )}
      {author && <MoreArticles author={author} articles={author.articles.filter((a) => a.id !== article.id)} />}
    </DetailScreen>
  );
}

function MoreArticles({ author, articles }: { author: Author; articles: ArticleListItem[] }) {
  const router = useRouter();
  if (articles.length === 0) return null;
  return (
    <View style={{ paddingTop: 28 }}>
      <View style={styles.moreHead}>
        <Text accessibilityRole="header" style={[text.title3, { flex: 1 }]}>{`${author.name}의 다른 글`}</Text>
        <Pressable
          onPress={() => router.navigate({ pathname: '/author/[id]', params: { id: author.id } })}
          accessibilityRole="button"
          style={({ pressed }) => [styles.all, pressed && { backgroundColor: color.surface }]}
        >
          <Text style={text.labelSm}>전체</Text>
        </Pressable>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.more}>
        {articles.map((a) => (
          <ArticleTile key={a.id} article={a} meta={joinMeta(a.placeCount > 0 && `장소 ${a.placeCount}곳`, month(a.updatedAt))} />
        ))}
      </ScrollView>
    </View>
  );
}

function Block({ block }: { block: ArticleBlock }) {
  if (block.type === 'p') return <Text style={text.body}>{block.text}</Text>;
  if (block.type === 'image') {
    return (
      <View style={{ gap: 8 }}>
        <Photo url={block.url} style={styles.photo} />
        {block.caption && <Text style={text.caption}>{block.caption}</Text>}
      </View>
    );
  }
  if (block.type === 'place') {
    return block.place ? (
      <PlaceRow place={block.place} card />
    ) : (
      <Text style={[text.label, styles.gone]}>지금은 볼 수 없는 장소예요</Text>
    );
  }
  return null;
}

const styles = StyleSheet.create({
  head: { gap: 8, marginHorizontal: GUTTER, paddingTop: 20, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: color.hair },
  map: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginHorizontal: GUTTER, marginTop: 20, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, borderColor: color.line, borderRadius: radius.lg },
  body: { gap: 16, paddingHorizontal: GUTTER, paddingTop: 20 },
  photo: { height: 220, borderRadius: radius.lg },
  gone: { padding: 12, borderRadius: radius.lg, backgroundColor: color.surface, color: color.subOnSurface },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, paddingHorizontal: GUTTER, paddingTop: 20 },
  tag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.full, backgroundColor: color.surface },
  moreHead: { flexDirection: 'row', alignItems: 'center', paddingBottom: 4, paddingLeft: GUTTER, paddingRight: GUTTER - 12 },
  all: { minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md },
  more: { gap: 12, paddingHorizontal: GUTTER },
  places: { gap: 12, paddingHorizontal: GUTTER, paddingTop: 32 },
});
