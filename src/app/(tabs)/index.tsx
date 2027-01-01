import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArticleCard } from '@/components/ArticleCard';
import { Skeleton } from '@/components/Skeleton';
import { LoadError, StateView } from '@/components/StateView';
import { useQuery } from '@/hooks/useQuery';
import type { ArticleListItem } from '@/lib/api';
import { color, GUTTER, radius, text } from '@/theme';

export default function Home() {
  const { top } = useSafeAreaInsets();
  const query = useQuery<ArticleListItem[]>('/api/curations');
  return (
    <View style={{ flex: 1, paddingTop: top, backgroundColor: color.page }}>
      <View style={styles.header}>
        <Text style={styles.logo}>SAIRO</Text>
        <Text accessibilityRole="header" style={text.title1}>사이로 Pick</Text>
      </View>
      {query.status === 'loading' && (
        <Skeleton bars={[{ height: 358, round: radius.xl2 }, { height: 358, round: radius.xl2 }]} />
      )}
      {(query.status === 'error' || query.status === 'notFound') && <LoadError onRetry={query.retry} />}
      {query.status === 'ok' && (
        <FlatList
          data={query.data}
          keyExtractor={(article) => article.id}
          renderItem={({ item }) => <ArticleCard article={item} />}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<StateView title="아직 올라온 글이 없어요" body="새 글이 올라오면 여기에서 볼 수 있어요" />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: GUTTER, paddingTop: 12, paddingBottom: 16, gap: 12 },
  logo: { ...text.title3, letterSpacing: 1 },
  list: { flexGrow: 1, gap: 16, paddingHorizontal: GUTTER, paddingBottom: 48 },
});
