import { Platform } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { showToast } from '@/components/Toast';

/** 안드로이드 13 부터는 복사하면 시스템이 토스트 자리에 알림을 띄운다 */
const systemTells = Platform.OS === 'android' && Platform.Version >= 33;

/** what 은 조사를 붙인 이름이다. "주소를" */
export function copyText(value: string, what: string) {
  Clipboard.setStringAsync(value).then(
    () => {
      if (!systemTells) showToast(`${what} 복사했어요`);
    },
    () => showToast(`${what} 복사하지 못했어요`),
  );
}
