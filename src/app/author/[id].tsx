import { FlatList, StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { ArticleRow } from '@/components/ArticleRow';
import { Avatar } from '@/components/Avatar';
import { BackHeader } from '@/components/BackHeader';
import { Skeleton } from '@/components/Skeleton';
import { LoadError, StateView } from '@/components/StateView';
import { Text } from '@/components/Text';
import { useQuery } from '@/hooks/useQuery';
import type { Author } from '@/lib/api';
import { joinMeta, month } from '@/lib/display';
import { color, GUTTER, text } from '@/theme';

export default function AuthorScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useQuery<Author>(`/api/authors/${id}`);
  return (
    <BackHeader>
      {query.status === 'loading' && <Skeleton bars={[{ height: 64, width: '60%' }, { height: 24 }, { height: 84 }, { height: 84 }]} />}
      {query.status === 'error' && <LoadError onRetry={query.retry} />}
      {query.status === 'notFound' && <StateView title="글쓴이를 찾을 수 없어요" body="프로필이 아직 준비되지 않았어요" />}
      {query.status === 'ok' && (
        <FlatList
          data={query.data.articles}
          keyExtractor={(article) => article.id}
          renderItem={({ item }) => (
            <View style={styles.article}>
              <ArticleRow article={item} meta={joinMeta(item.placeCount > 0 && `장소 ${item.placeCount}곳`, month(item.updatedAt))} />
            </View>
          )}
          ListHeaderComponent={<Profile author={query.data} />}
          contentContainerStyle={{ paddingBottom: 48 }}
        />
      )}
    </BackHeader>
  );
}

function Profile({ author }: { author: Author }) {
  return (
    <>
      <View style={styles.profile}>
        <View style={styles.name}>
          <Avatar name={author.name} image={author.image} size={64} />
          <View style={{ flex: 1, gap: 4 }}>
            <Text accessibilityRole="header" style={text.title3}>{author.name}</Text>
            {author.activity && <Text style={text.labelSm}>{author.activity}</Text>}
          </View>
        </View>
        {author.bio && <Text style={text.body}>{author.bio}</Text>}
      </View>
      <View style={styles.divider} />
      <View style={styles.count}>
        <Text accessibilityRole="header" style={[text.bodyMedium, { fontWeight: '700' }]}>{`쓴 글 ${author.articles.length}개`}</Text>
        <Text style={text.caption}>최근 업데이트순</Text>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  profile: { gap: 16, paddingHorizontal: GUTTER, paddingVertical: 20 },
  name: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  divider: { height: 8, backgroundColor: color.surface },
  count: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 4, paddingHorizontal: GUTTER, paddingTop: 20, paddingBottom: 8 },
  article: { paddingHorizontal: GUTTER, paddingVertical: 4 },
});
