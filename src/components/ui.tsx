import { useEffect, useState, type ReactNode } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type StyleProp, type TextInputProps, type TextStyle, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import type { Exercise } from '../lib/exercises';
import { fmtDay, setLabel, type PR } from '../lib/logic';
import { useFind } from '../lib/store';
import { Figure } from './Athlete';
import { C, F } from './theme';

const ICON = { home: 'M3 11l9-8 9 8v10h-6v-6H9v6H3z', plan: 'M4 5h16v16H4zM4 10h16M8 2v5M16 2v5', lib: 'M2 12h3M19 12h3M5 7v10M8 5v14M16 5v14M19 7v10M8 12h8', prog: 'M4 20V11M10 20V4M16 20v-7M22 20H2', me: 'M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zM3.5 21c1-5 4-6.5 8.5-6.5s7.5 1.5 8.5 6.5', x: 'M6 6l12 12M18 6L6 18', up: 'M6 14l6-6 6 6', down: 'M6 10l6 6 6-6', left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7', ok: 'M5 13l5 5 9-11', plus: 'M12 5v14M5 12h14', cam: 'M3 8h4l2-3h6l2 3h4v12H3zM12 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z' };
export type IconName = keyof typeof ICON;
export const Icon = ({ n, c = C.ink, s = 24 }: { n: IconName; c?: string; s?: number }) => <Svg width={s} height={s} viewBox="0 0 24 24"><Path d={ICON[n]} fill="none" stroke={c} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg>;

type TP = { children: ReactNode; style?: StyleProp<TextStyle>; lines?: number };
export const H1 = ({ children, style }: TP) => <Text accessibilityRole="header" style={[st.h1, style]}>{children}</Text>;
export const H2 = ({ children, style }: TP) => <Text accessibilityRole="header" style={[st.h2, style]}>{children}</Text>;
export const B = ({ children, style, lines }: TP) => <Text numberOfLines={lines} style={[st.b, style]}>{children}</Text>;
export const P = ({ children, style, lines }: TP) => <Text numberOfLines={lines} style={[st.p, style]}>{children}</Text>;
export const Dim = ({ children, style, lines }: TP) => <Text numberOfLines={lines} style={[st.dim, style]}>{children}</Text>;
export const Row = ({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) => <View style={[st.row, style]}>{children}</View>;
export const Card = ({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) => <View style={[st.card, style]}>{children}</View>;

/** tab: the tab bar already covers the bottom inset. */
export function Screen({ children, tab, footer }: { children: ReactNode; tab?: boolean; footer?: ReactNode }) {
  const i = useSafeAreaInsets();
  return <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: i.top }}>
    <ScrollView automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 18, paddingBottom: tab || footer ? 28 : i.bottom + 28, maxWidth: 620, width: '100%', alignSelf: 'center' }}>{children}</ScrollView>
    {footer ? <View style={{ paddingHorizontal: 18, paddingTop: 10, paddingBottom: i.bottom + 12, maxWidth: 620, width: '100%', alignSelf: 'center' }}>{footer}</View> : null}
  </View>;
}
export function Btn({ children, onPress, kind = 'main', style, disabled }: { children: string; onPress: () => void; kind?: 'main' | 'alt' | 'red'; style?: StyleProp<ViewStyle>; disabled?: boolean }) {
  const bg = { main: C.y, alt: C.up, red: C.red }[kind], fg = { main: C.on, alt: C.ink, red: C.redInk }[kind];
  return <Pressable accessibilityRole="button" disabled={disabled} accessibilityState={{ disabled }} onPress={onPress} style={({ pressed }) => [st.btn, { backgroundColor: bg, opacity: disabled ? 0.4 : pressed ? 0.8 : 1 }, style]}><Text style={[st.btnT, { color: fg }]}>{children}</Text></Pressable>;
}
export const IconBtn = ({ n, label, onPress, disabled, plain }: { n: IconName; label: string; onPress: () => void; disabled?: boolean; plain?: boolean }) =>
  <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={disabled} accessibilityState={{ disabled }} onPress={onPress} style={({ pressed }) => [st.ic, plain && { backgroundColor: 'transparent', width: 40 }, { opacity: disabled ? 0.3 : pressed ? 0.7 : 1 }]}><Icon n={n} c={plain ? C.dim : C.ink} /></Pressable>;
export const Pill = ({ children, on, onPress, label }: { children: ReactNode; on?: boolean; onPress?: () => void; label?: string }) => {
  const t = <Text style={{ fontFamily: F.semi, fontSize: 14, color: on ? C.on : C.ink }}>{children}</Text>, s = [st.pill, on && { backgroundColor: C.y }];
  return onPress ? <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: !!on }} onPress={onPress} style={[s, { minHeight: 44, paddingHorizontal: 16 }]}>{t}</Pressable> : <View style={s}>{t}</View>;
};
export const Chips = <T extends string>({ items, value, onChange, labels }: { items: readonly T[]; value: T | null; onChange: (v: T) => void; labels?: Partial<Record<T, string>> }) =>
  <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={{ marginHorizontal: -18, flexGrow: 0 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 18, paddingVertical: 5 }}>{items.map((i) => <Pill key={i} on={i === value} onPress={() => onChange(i)}>{labels?.[i] ?? i}</Pill>)}</ScrollView>;
export const Field = ({ label, ...p }: TextInputProps & { label: string }) => <View style={{ marginTop: 14 }}><Dim style={{ marginBottom: 6 }}>{label}</Dim><TextInput accessibilityLabel={label} placeholderTextColor={C.dim} {...p} style={[st.input, p.style]} /></View>;

/** Number input that lets people type freely, including decimals with a comma, and saves each valid value. */
export function NumField({ value, onChange, label, min = 0, max = 9999, decimal, style }: { value: number; onChange: (n: number) => void; label: string; min?: number; max?: number; decimal?: boolean; style?: StyleProp<TextStyle> }) {
  const [t, setT] = useState(String(value)), [focus, setFocus] = useState(false);
  useEffect(() => { if (!focus) setT(String(value)); }, [value, focus]);
  return <TextInput accessibilityLabel={label} value={t} selectTextOnFocus keyboardType={decimal ? 'decimal-pad' : 'number-pad'} onFocus={() => setFocus(true)} onBlur={() => { setFocus(false); setT(String(value)); }}
    onChangeText={(v) => { setT(v); const n = parseFloat(v.replace(',', '.')); if (Number.isFinite(n)) onChange(Math.min(max, Math.max(min, decimal ? Math.round(n * 100) / 100 : Math.round(n)))); }} style={style} />;
}
export const Badge = ({ children }: { children: string }) => <View style={st.badge}><Text style={{ fontFamily: F.semi, fontSize: 13, color: C.on }}>{children}</Text></View>;
export const ExRow = ({ x, sub, right, onPress }: { x: Exercise; sub: string; right?: string; onPress: () => void }) =>
  <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [st.ex, pressed && { opacity: 0.8 }]}><View style={st.thumb}><Figure x={x} size={64} /></View><View style={{ flex: 1 }}><B>{x.name}</B><Dim>{sub}</Dim></View>{right ? <Badge>{right}</Badge> : null}</Pressable>;
export const Stage = ({ x, size = 210 }: { x: Pick<Exercise, 'pose' | 'photo'>; size?: number }) => <View style={[st.stage, { height: size + 8 }]}><Figure x={x} size={size} live radius={18} /></View>;
export const HBars = ({ data }: { data: readonly (readonly [string, number])[] }) => {
  const mx = Math.max(1, ...data.map((d) => d[1]));
  return <>{data.map(([k, v]) => <Row key={k} style={{ marginTop: 10 }}><P style={{ width: 92 }}>{k}</P><View style={{ flex: 1, height: 10, borderRadius: 9, backgroundColor: C.up, overflow: 'hidden' }}><View style={{ width: `${(v / mx) * 100}%`, height: 10, borderRadius: 9, backgroundColor: C.y }} /></View><B style={{ width: 34, textAlign: 'right' }}>{v}</B></Row>)}</>;
};
export const Stats = ({ items, bg = C.card }: { items: { big: string; unit?: string; small: string }[]; bg?: string }) => <Row style={{ marginTop: 14, alignItems: 'stretch' }}>{items.map((i) => <View key={i.small} style={{ flex: 1, backgroundColor: bg, borderRadius: 18, padding: 12 }}><Text adjustsFontSizeToFit numberOfLines={1} style={{ fontFamily: F.head, fontSize: 30, color: C.ink }}>{i.big}{i.unit ? <Text style={{ fontSize: 17 }}> {i.unit}</Text> : null}</Text><Dim style={{ fontSize: 13 }}>{i.small}</Dim></View>)}</Row>;
export function PRList({ list, empty, onPress }: { list: PR[]; empty: string; onPress?: (id: string) => void }) {
  const find = useFind();
  return list.length ? <>{list.map((p) => <Pressable key={p.sessionId + p.id} accessibilityRole="button" disabled={!onPress} onPress={() => onPress?.(p.id)} style={[st.row, { paddingVertical: 7 }]}><View style={{ flex: 1 }}><B>{find(p.id).name}</B><Dim>{fmtDay(p.ts)}, was {setLabel(find(p.id), p.prev)}</Dim></View><Badge>{setLabel(find(p.id), p.set)}</Badge></Pressable>)}</> : <Dim style={{ marginTop: 6 }}>{empty}</Dim>;
}
/** Native alert on phones, browser dialog in the web preview. */
export function ask(title: string, body: string, yes: string, onYes: () => void, danger = true) {
  if (Platform.OS === 'web') { if (window.confirm(`${title}\n\n${body}`)) onYes(); return; }
  Alert.alert(title, body, [{ text: 'Cancel', style: 'cancel' }, { text: yes, style: danger ? 'destructive' : 'default', onPress: onYes }]);
}
export const st = StyleSheet.create({
  h1: { fontFamily: F.head, fontSize: 34, lineHeight: 37, color: C.ink }, h2: { fontFamily: F.head, fontSize: 24, lineHeight: 27, color: C.ink },
  b: { fontFamily: F.semi, fontSize: 16, lineHeight: 21, color: C.ink }, p: { fontFamily: F.body, fontSize: 16, lineHeight: 23, color: C.ink }, dim: { fontFamily: F.body, fontSize: 14, lineHeight: 20, color: C.dim },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 }, card: { backgroundColor: C.card, borderRadius: 20, padding: 16, marginTop: 14 },
  btn: { minHeight: 54, borderRadius: 18, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14, paddingVertical: 12 }, btnT: { fontFamily: F.head, fontSize: 22, textAlign: 'center' },
  ic: { width: 44, height: 44, borderRadius: 13, backgroundColor: C.up, alignItems: 'center', justifyContent: 'center' },
  pill: { minHeight: 32, borderRadius: 99, paddingHorizontal: 14, backgroundColor: C.up, justifyContent: 'center' },
  input: { backgroundColor: C.up, borderColor: C.line, borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, minHeight: 48, color: C.ink, fontFamily: F.body, fontSize: 16 },
  badge: { backgroundColor: C.y, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
  ex: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.card, borderRadius: 18, padding: 8, paddingRight: 12, marginBottom: 10 }, thumb: { width: 64, height: 64, borderRadius: 13, backgroundColor: C.up, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  stage: { backgroundColor: '#29292a', borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginTop: 12, overflow: 'hidden' },
});
