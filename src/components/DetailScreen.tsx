import { useState, type ReactNode } from 'react';
import { ScrollView } from 'react-native';
import { BackHeader } from './BackHeader';
import { Photo } from './Photo';
import { useToastSpace } from './Toast';

const HEADER_HEIGHT = 56;

/** 상세 화면의 틀. photo 가 null 이면 사진 자리를 회색으로 두고, 없으면 사진 자리를 만들지 않는다. 사진 위에서는 원형 뒤로 버튼만 뜨고, 사진을 지나면 본문을 가리지 않게 흰 헤더로 바뀐다 */
export function DetailScreen({ photo, photoHeight = 0, children }: { photo?: string | null; photoHeight?: number; children: ReactNode }) {
  const toastSpace = useToastSpace();
  const [pastPhoto, setPastPhoto] = useState(false);
  return (
    <BackHeader overlay={photo !== undefined ? (pastPhoto ? 'bar' : 'circle') : undefined}>
      <ScrollView
        onScroll={(e) => setPastPhoto(e.nativeEvent.contentOffset.y > photoHeight - HEADER_HEIGHT)}
        scrollEventThrottle={16}
        contentContainerStyle={{ flexGrow: 1, paddingBottom: toastSpace }}
      >
        {photo !== undefined && <Photo url={photo} style={{ height: photoHeight }} />}
        {children}
      </ScrollView>
    </BackHeader>
  );
}
