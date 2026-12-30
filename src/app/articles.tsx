import { useState } from 'react';
import { FlatList, StyleSheet } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { ArticleCard } from '@/components/ArticleCard';
import { BackHeader } from '@/components/BackHeader';
import { CategoryChips } from '@/components/CategoryChips';
import { Skeleton } from '@/components/Skeleton';
import { LoadError, StateView } from '@/components/StateView';
import { Text } from '@/components/Text';
import { useQuery } from '@/hooks/useQuery';
import { getArticles } from '@/lib/api';
import { ALL } from '@/lib/categories';
import { GUTTER, radius, text } from '@/theme';

export default function Articles() {
  const params = useLocalSearchParams<{ category?: string; kind?: 'editor' }>();
  const [category, setCategory] = useState(params.category ?? ALL);
  const query = useQuery(
    new URLSearchParams({ ...(params.kind && { kind: params.kind }), ...(category !== ALL && { category }) }).toString(),
    getArticles,
  );

  return (
    <BackHeader>
      <Text accessibilityRole="header" style={[text.title1, styles.title]}>{params.kind === 'editor' ? '에디터 글' : '여행 글'}</Text>
      <CategoryChips value={category} onChange={setCategory} />
      {query.status === 'loading' && <Skeleton bars={[{ height: 16, width: '40%' }, { height: 358, round: radius.xl2 }, { height: 358, round: radius.xl2 }]} />}
      {(query.status === 'error' || query.status === 'notFound') && <LoadError onRetry={query.retry} />}
      {query.status === 'ok' && (
        <FlatList
          data={query.data}
          keyExtractor={(article) => article.id}
          renderItem={({ item }) => <ArticleCard article={item} />}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            query.data.length > 0 ? <Text style={text.labelSm}>{`글 ${query.data.length}개 · 최근 업데이트순`}</Text> : undefined
          }
          ListEmptyComponent={
            category === ALL ? (
              <StateView title="아직 올라온 글이 없어요" body="새 글이 올라오면 여기에서 볼 수 있어요" />
            ) : (
              <StateView title="이 주제의 글이 아직 없어요" body="다른 주제의 글을 먼저 볼 수 있어요" action={{ label: '전체 글 보기', onPress: () => setCategory(ALL) }} />
            )
          }
        />
      )}
    </BackHeader>
  );
}

const styles = StyleSheet.create({
  title: { paddingHorizontal: GUTTER, paddingTop: 16 },
  list: { flexGrow: 1, gap: 12, paddingHorizontal: GUTTER, paddingBottom: 48 },
});
