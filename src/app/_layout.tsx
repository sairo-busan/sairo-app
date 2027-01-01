import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Toast } from '@/components/Toast';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }} />
      <Toast />
    </>
  );
}
