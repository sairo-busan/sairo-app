import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { BackHeader } from '@/components/BackHeader';
import { SearchField } from '@/components/PlaceSearch';
import { Text } from '@/components/Text';
import { color, GUTTER, text } from '@/theme';

export default function ArticleSearch() {
  const [word, setWord] = useState('');
  return (
    <BackHeader title="검색">
      <View style={styles.field}>
        <SearchField value={word} onChange={setWord} label="여행 글 검색" autoFocus />
      </View>
      {word.trim() === '' && <Text style={[text.body, styles.guide]}>장소나 주제가 나온 여행 글을 찾아보세요</Text>}
    </BackHeader>
  );
}

const styles = StyleSheet.create({
  field: { flexDirection: 'row', paddingHorizontal: GUTTER, paddingVertical: 12 },
  guide: { paddingHorizontal: GUTTER, paddingTop: 12, color: color.sub },
});
