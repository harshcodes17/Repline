import { Barlow_400Regular } from '@expo-google-fonts/barlow/400Regular';
import { Barlow_600SemiBold } from '@expo-google-fonts/barlow/600SemiBold';
import { BarlowCondensed_700Bold } from '@expo-google-fonts/barlow-condensed/700Bold';
import { useFonts } from 'expo-font';
import { DarkTheme, SplashScreen, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { C } from '../components/theme';
import { Toast } from '../components/Toast';
import { useStore } from '../lib/store';

SplashScreen.preventAutoHideAsync();
const theme = { ...DarkTheme, colors: { ...DarkTheme.colors, background: C.bg, card: C.bg, primary: C.y, text: C.ink, border: C.line } };
export default function Layout() {
  const [fonts, error] = useFonts({ Barlow_400Regular, Barlow_600SemiBold, BarlowCondensed_700Bold }), ready = useStore((s) => s.ready), load = useStore((s) => s.load), ok = ready && (fonts || !!error);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (ok) SplashScreen.hideAsync(); }, [ok]);
  if (!ok) return <View style={{ flex: 1, backgroundColor: C.bg }} />;
  return <SafeAreaProvider><ThemeProvider value={theme}><StatusBar style="light" /><Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg } }} /><Toast /></ThemeProvider></SafeAreaProvider>;
}
