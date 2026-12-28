import { BackHeader } from '@/components/BackHeader';
import { SavedList } from '@/components/SavedList';

/** 토스트의 「저장한 곳 보기」로 연다. 보던 상세 위에 겹쳐 열려 뒤로 가면 그 자리로 돌아간다 */
export default function SavedPlaces() {
  return (
    <BackHeader>
      <SavedList />
    </BackHeader>
  );
}
