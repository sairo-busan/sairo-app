import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import type { Author } from '@/lib/api';
import { joinMeta, monthDay } from '@/lib/display';
import { color, radius, text } from '@/theme';
import { Avatar } from './Avatar';
import { Text } from './Text';

/** 글쓴이 정보를 받았을 때만 눌러서 프로필을 연다 */
export function AuthorRow({ name, author, publishedAt }: { name: string | null; author: Author | null; publishedAt: string }) {
  const router = useRouter();
  const date = monthDay(publishedAt);
  if (!name) return date && <Text style={text.caption}>{date}</Text>;
  const meta = author ? joinMeta(author.activity, `글 ${author.articles.length}개`) : '';
  return (
    <Pressable
      disabled={!author}
      onPress={() => author && router.navigate({ pathname: '/author/[id]', params: { id: author.id } })}
      accessibilityRole={author ? 'button' : undefined}
      accessibilityLabel={[name, meta, date].filter(Boolean).join(', ')}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: color.surface }]}
    >
      <Avatar name={name} image={author?.image} size={36} />
      <View style={{ flex: 1 }}>
        <Text style={[text.label, { fontWeight: '700' }]}>{name}</Text>
        {meta !== '' && <Text style={text.caption}>{meta}</Text>}
      </View>
      {date && <Text style={text.caption}>{date}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48, marginTop: 4, borderRadius: radius.md },
});
