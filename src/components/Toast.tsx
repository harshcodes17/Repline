import { useEffect } from 'react';
import { AccessibilityInfo, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useToast } from '../lib/store';
import { C, F } from './theme';
export function Toast() {
  const { toast, hide } = useToast(), i = useSafeAreaInsets();
  useEffect(() => { if (!toast) return; AccessibilityInfo.announceForAccessibility(toast.text); const t = setTimeout(hide, toast.undo ? 6000 : 3200); return () => clearTimeout(t); }, [toast, hide]);
  if (!toast) return null;
  return <View style={{ position: 'absolute', left: 16, right: 16, top: i.top + 66, alignItems: 'center', pointerEvents: 'box-none' }}><View style={{ backgroundColor: C.ink, borderRadius: 14, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 16, minHeight: 46, pointerEvents: 'box-none' }}>
    <Text style={{ fontFamily: F.semi, fontSize: 15, color: '#111', flexShrink: 1 }}>{toast.text}</Text>
    {toast.undo ? <Pressable accessibilityRole="button" hitSlop={10} onPress={() => { toast.undo?.(); hide(); }}><Text style={{ fontFamily: F.semi, fontSize: 15, color: '#111', textDecorationLine: 'underline' }}>Undo</Text></Pressable> : null}
  </View></View>;
}
