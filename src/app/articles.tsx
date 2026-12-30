import { useRef, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, type ScrollViewInstance } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { ArticleCard } from '@/components/ArticleCard';
import { BackHeader } from '@/components/BackHeader';
import { Skeleton } from '@/components/Skeleton';
import { LoadError, StateView } from '@/components/StateView';
import { Text } from '@/components/Text';
import { useQuery } from '@/hooks/useQuery';
import { getArticles } from '@/lib/api';
import { CATEGORIES } from '@/lib/categories';
import { color, GUTTER, radius, text } from '@/theme';

const ALL = '전체';

export default function Articles() {
  const params = useLocalSearchParams<{ category?: string; kind?: 'editor' }>();
  const [category, setCategory] = useState(params.category ?? ALL);
  const query = useQuery(
    new URLSearchParams({ ...(params.kind && { kind: params.kind }), ...(category !== ALL && { category }) }).toString(),
    getArticles,
  );
  const chips = useRef<ScrollViewInstance>(null);

  return (
    <BackHeader>
      <Text accessibilityRole="header" style={[text.title1, styles.title]}>{params.kind === 'editor' ? '에디터 글' : '여행 글'}</Text>
      <ScrollView ref={chips} horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, flexShrink: 0 }} contentContainerStyle={styles.chips}>
        {[ALL, ...CATEGORIES.map((c) => c.name)].map((name) => {
          const selected = name === category;
          return (
            <Pressable
              key={name}
              onPress={() => setCategory(name)}
              // 목록 끝쪽 분류로 들어와도 고른 칩이 보이게 한다
              onLayout={name === params.category ? (e) => chips.current?.scrollTo({ x: e.nativeEvent.layout.x - GUTTER, animated: false }) : undefined}
              hitSlop={{ top: 8, bottom: 8 }}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              style={({ pressed }) => [styles.chip, pressed && { backgroundColor: color.surface }, selected && styles.chipOn]}
            >
              <Text style={[text.label, selected && { color: color.page, fontWeight: '700' }]}>{name}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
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
  chips: { gap: 8, paddingHorizontal: GUTTER, paddingVertical: 12 },
  chip: { minHeight: 32, justifyContent: 'center', paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1, borderColor: color.line, borderRadius: radius.full },
  chipOn: { borderColor: color.ink, backgroundColor: color.ink },
  list: { flexGrow: 1, gap: 12, paddingHorizontal: GUTTER, paddingBottom: 48 },
});
