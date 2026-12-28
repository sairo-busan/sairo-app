import type { ReactNode } from 'react';
import { ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BackHeader } from './BackHeader';
import { Photo } from './Photo';

/** 상세 화면의 틀. 헤더는 고정이고 그 아래만 스크롤한다 */
export function DetailScreen({ photo, photoHeight = 0, children }: { photo?: string | null; photoHeight?: number; children: ReactNode }) {
  const { bottom } = useSafeAreaInsets();
  return (
    <BackHeader>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: bottom + 48 }}>
        {photo && <Photo url={photo} style={{ height: photoHeight }} />}
        {children}
      </ScrollView>
    </BackHeader>
  );
}
