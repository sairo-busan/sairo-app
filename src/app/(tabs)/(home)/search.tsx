import { useRef, useState } from 'react';
import { FlatList, StyleSheet, View, type TextInputInstance } from 'react-native';
import { Search } from 'lucide-react-native';
import { ArticleRow } from '@/components/ArticleRow';
import { BackHeader } from '@/components/BackHeader';
import { SearchField } from '@/components/PlaceSearch';
import { Skeleton } from '@/components/Skeleton';
import { StateView } from '@/components/StateView';
import { Text } from '@/components/Text';
import { useQuery } from '@/hooks/useQuery';
import { getArticles } from '@/lib/api';
import { joinMeta } from '@/lib/display';
import { searchArticles } from '@/lib/search';
import { color, GUTTER, text } from '@/theme';

export default function ArticleSearch() {
  const input = useRef<TextInputInstance>(null);
  const [typed, setTyped] = useState('');
  const word = typed.trim();
  // ponytail: 최근 글을 종류마다 50개까지 받아 앱에서 견준다. 글이 더 많아지면 서버 검색으로 바꾼다
  const query = useQuery(word === '' ? null : '', getArticles);
  const found = query.status === 'ok' ? searchArticles(query.data, word) : [];

  function editWord() {
    // 키보드만 내려간 채 초점이 남아 있으면 focus 만으로는 키보드가 다시 뜨지 않는다
    input.current?.blur();
    input.current?.focus();
  }

  return (
    <BackHeader title="검색">
      <View style={styles.field}>
        <SearchField ref={input} value={typed} onChange={setTyped} label="여행 글 검색" autoFocus />
      </View>
      {word === '' ? (
        <Text style={[text.body, styles.guide]}>장소나 주제가 나온 여행 글을 찾아보세요</Text>
      ) : query.status === 'loading' ? (
        <Skeleton bars={[{ height: 24, width: '30%' }, { height: 80 }, { height: 80 }]} />
      ) : (
        <FlatList
          key={word}
          data={found}
          keyExtractor={(article) => article.id}
          renderItem={({ item }) => (
            <ArticleRow article={item} overline={item.category} meta={joinMeta(item.author, item.placeCount > 0 && `장소 ${item.placeCount}곳`)} />
          )}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            found.length > 0 ? <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={[text.bodyMedium, { fontWeight: '700' }]}>{`여행 글 ${found.length}개`}</Text> : undefined
          }
          ListEmptyComponent={
            query.status === 'ok' ? (
              <StateView Icon={Search} title="검색 결과가 없어요" body="더 짧은 검색어나 다른 단어로 찾아보세요" action={{ label: '검색어 바꾸기', onPress: editWord }} />
            ) : (
              <StateView title="검색 결과를 불러오지 못했어요" body="인터넷 연결을 확인해 주세요" action={{ label: '다시 시도', onPress: query.retry }} />
            )
          }
        />
      )}
    </BackHeader>
  );
}

const styles = StyleSheet.create({
  field: { flexDirection: 'row', paddingHorizontal: GUTTER, paddingVertical: 12 },
  guide: { paddingHorizontal: GUTTER, paddingTop: 12, color: color.sub },
  list: { flexGrow: 1, gap: 12, paddingHorizontal: GUTTER, paddingTop: 12, paddingBottom: 48 },
});
