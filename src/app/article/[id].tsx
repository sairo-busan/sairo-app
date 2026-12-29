import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { AuthorRow } from '@/components/AuthorRow';
import { DetailScreen } from '@/components/DetailScreen';
import { Photo } from '@/components/Photo';
import { PlaceRow } from '@/components/PlaceRow';
import { Skeleton } from '@/components/Skeleton';
import { LoadError, StateView } from '@/components/StateView';
import { Text } from '@/components/Text';
import { useQuery } from '@/hooks/useQuery';
import type { Article, ArticleBlock, Author } from '@/lib/api';
import { joinMeta } from '@/lib/display';
import { color, GUTTER, radius, text } from '@/theme';

export default function ArticleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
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
    <DetailScreen photo={article.coverImage} photoHeight={320}>
      <View style={styles.head}>
        {topic !== '' && <Text style={text.caption}>{topic}</Text>}
        <Text accessibilityRole="header" style={text.title1}>{article.title}</Text>
        <AuthorRow name={article.author} author={author} publishedAt={article.publishedAt} />
      </View>
      <View style={styles.body}>
        {article.blocks.map((block, i) => <Block key={i} block={block} />)}
      </View>
      {others.length > 0 && (
        <View style={styles.places}>
          <Text accessibilityRole="header" style={text.title3}>이 글의 장소</Text>
          {others.map((place) => <PlaceRow key={place.contentId} place={place} card />)}
        </View>
      )}
    </DetailScreen>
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
  body: { gap: 16, paddingHorizontal: GUTTER, paddingTop: 20 },
  photo: { height: 220, borderRadius: radius.lg },
  gone: { padding: 12, borderRadius: radius.lg, backgroundColor: color.surface, color: color.subOnSurface },
  places: { gap: 12, paddingHorizontal: GUTTER, paddingTop: 32 },
});
