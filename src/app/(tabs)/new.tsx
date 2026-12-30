import { Redirect } from 'expo-router';

/** 하단 ＋ 의 자리. 버튼이 시트만 열어 이 화면으로는 오지 않는다 */
export default function NewTab() {
  return <Redirect href="/" />;
}
