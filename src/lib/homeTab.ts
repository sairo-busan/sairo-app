import { router } from 'expo-router';
import { createStore } from './store';

export const HOME_TABS = ['사이로 Pick', '트렌드', '내 장소', '사이로톡'] as const;
export type HomeTab = (typeof HOME_TABS)[number];

export const homeTab = createStore<HomeTab>('사이로 Pick');

/** 다른 화면에서 여행 글로 보낼 때. 홈에서 다른 탭을 보고 있었어도 글이 보인다 */
export function openPick() {
  homeTab.set('사이로 Pick');
  router.dismissTo('/');
}
