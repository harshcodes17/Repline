import { useIsFocused } from 'expo-router';
import { memo, useEffect, useMemo, useState } from 'react';
import { AccessibilityInfo, Image, View, type DimensionValue } from 'react-native';
import Svg, { Circle, G, Path, Polyline, Rect } from 'react-native-svg';
import type { Exercise } from '../lib/exercises';
import { athlete, viewBox, type Shape } from '../lib/figure';
import { photoUri } from '../lib/files';

const draw = (s: Shape, i: number): React.ReactElement =>
  s.k === 'line' ? <Polyline key={i} points={s.p.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(' ')} fill="none" stroke={s.c} strokeWidth={s.w} strokeLinecap="round" strokeLinejoin="round" />
  : s.k === 'circle' ? <Circle key={i} cx={s.x} cy={s.y} r={s.r} fill={s.fill} stroke={s.stroke} strokeWidth={s.sw} />
  : s.k === 'path' ? <Path key={i} d={s.d} fill={s.fill} stroke={s.stroke} strokeWidth={s.sw} strokeLinejoin="round" />
  : s.k === 'rect' ? <Rect key={i} x={s.x} y={s.y} width={s.w} height={s.h} rx={s.rx} fill={s.fill} stroke={s.stroke} strokeWidth={2} />
  : <G key={i} transform={s.tf}>{s.items.map(draw)}</G>;

const Still = memo(function Still({ pose, size, p = 0.75 }: { pose: string; size: number; p?: number }) {
  const shapes = useMemo(() => athlete(pose, p), [pose, p]);
  return <Svg width={size} height={size} viewBox={viewBox(pose)}>{shapes.map(draw)}</Svg>;
});
function Moving({ pose, size }: { pose: string; size: number }) {
  const focused = useIsFocused(), [p, setP] = useState(0.5), [still, setStill] = useState(false);
  useEffect(() => { AccessibilityInfo.isReduceMotionEnabled().then(setStill); const l = AccessibilityInfo.addEventListener('reduceMotionChanged', setStill); return () => l.remove(); }, []);
  useEffect(() => {
    if (!focused || still) return;
    let id = 0, last = 0;
    const f = (t: number) => { if (t - last > 32) { last = t; setP(0.5 - 0.5 * Math.cos(t / 620)); } id = requestAnimationFrame(f); };
    id = requestAnimationFrame(f);
    return () => cancelAnimationFrame(id);
  }, [focused, still]);
  return <Svg width={size} height={size} viewBox={viewBox(pose)}>{athlete(pose, p).map(draw)}</Svg>;
}
/** The user's photo if there is one, otherwise the Repline athlete. */
export function Figure({ x, size, live, radius = 13 }: { x: Pick<Exercise, 'pose' | 'photo'>; size: number; live?: boolean; radius?: number }) {
  if (x.photo) return <Image source={{ uri: photoUri(x.photo) }} style={{ width: size, height: size as DimensionValue, borderRadius: radius }} accessibilityIgnoresInvertColors />;
  return <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">{live ? <Moving pose={x.pose} size={size} /> : <Still pose={x.pose} size={size} />}</View>;
}
