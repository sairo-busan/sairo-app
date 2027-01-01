import { makeMutable } from 'react-native-reanimated';
import { createStore } from './store';

/** 지도 탭의 장소 창이 하단 메뉴를 밀어낸 정도. 0 이면 제자리, 1 이면 화면 밖이다 */
export const menuAway = makeMutable(0);

/** 장소 창이 끝까지 올라가 메뉴가 화면 밖에 있다. 화면낭독기가 숨은 메뉴를 읽지 않게 한다 */
export const menuHidden = createStore(false);
