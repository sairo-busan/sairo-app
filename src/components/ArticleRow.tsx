import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import type { ArticleListItem } from '@/lib/api';
import { color, radius, text } from '@/theme';
import { ArticlePhoto } from './ArticlePhoto';
import { Text } from './Text';

/** 작은 사진과 제목 두 줄짜리 글 줄 */
export function ArticleRow({ article, overline, meta }: { article: ArticleListItem; overline?: string | null; meta: string }) {
  const router = useRouter();
  return (
    <Pressable
      onPress={() => router.navigate({ pathname: '/article/[id]', params: { id: article.id } })}
      accessibilityRole="button"
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: color.surface }]}
    >
      <ArticlePhoto url={article.coverImage} style={styles.photo} />
      <View style={{ flex: 1, gap: 2 }}>
        {overline && <Text style={[text.caption, { color: color.ink, fontWeight: '700' }]}>{overline}</Text>}
        <Text style={[text.bodyMedium, { fontWeight: '700' }]}>{article.title}</Text>
        {meta !== '' && <Text style={text.labelSm}>{meta}</Text>}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 4, borderRadius: radius.md },
  photo: { width: 80, height: 80, borderRadius: radius.md },
});
