/** Repline athlete. Each move is two poses; joints are solved so hands and feet stay on the bar or floor.
 * h hip, t torso lean in degrees, hd hand, ft foot, tp toe, ft2/tp2 far side.
 * q gear, s fixed equipment lines, o cable origin, f front view, v view box, e elbow side, pl leg press plate, q2 ankle roller. */
type V = number[];
type Pose = { h: V; t?: number; hd: V; ft: V; tp?: V; ft2?: V; tp2?: V };
type Move = { a: Pose; b: Pose; q?: string; s?: V[]; o?: V; f?: number; v?: V; e?: number; pl?: number; q2?: number };
export type Shape =
  | { k: 'line'; p: V[]; w: number; c: string } | { k: 'circle'; x: number; y: number; r: number; fill: string; stroke?: string; sw?: number }
  | { k: 'path'; d: string; fill: string; stroke?: string; sw?: number } | { k: 'rect'; x: number; y: number; w: number; h: number; rx: number; fill: string; stroke?: string }
  | { k: 'group'; tf: string; items: Shape[] };
const ST: Pose = {h:[100,111],t:0,hd:[104,113],ft:[100,176]};
const P = (o: Partial<Pose>, b: Pose = ST): Pose => ({ ...b, ...o });
const PU: Pose = {h:[85.6,148.3],t:69,hd:[128,178],ft:[24,172],tp:[27,181]};
export const POSES: Record<string, Move> = {
squat:{q:'bar',e:1,a:P({t:5,hd:[95,62]}),b:P({h:[78,148],t:38,hd:[97,106]})},
bwsquat:{a:P({hd:[146,72]}),b:P({h:[78,148],t:36,hd:[150,108]})},
deadlift:{q:'bar',a:P({h:[78,136],t:55,hd:[115,158],ft:[104,176]}),b:P({h:[102,111],hd:[106,113],ft:[104,176]})},
rdl:{q:'bar',a:P({h:[102,111],hd:[106,113],ft:[102,176]}),b:P({h:[80,118],t:75,hd:[118,150],ft:[102,176]})},
bench:{q:'bar',s:[[46,143,126,143],[60,143,60,180],[114,143,114,180]],a:P({h:[112,132],t:-90,hd:[74,122],ft:[140,176]}),b:P({h:[112,132],t:-90,hd:[68,84],ft:[140,176]})},
incline:{q:'db',s:[[112,152,64,111],[104,152,128,152],[106,152,106,180]],a:P({h:[108,140],t:-50,hd:[88,100],ft:[142,176]}),b:P({h:[108,140],t:-50,hd:[84,64],ft:[142,176]})},
chest:{q:'grip',s:[[66,150,100,150],[64,150,60,84],[84,150,84,180]],a:P({h:[82,140],t:-5,hd:[92,100],ft:[116,176]}),b:P({h:[82,140],t:-5,hd:[125,97],ft:[116,176]})},
ohp:{q:'bar',a:P({hd:[112,60]}),b:P({hd:[103,17]})},
row:{q:'bar',a:P({h:[80,118],t:65,hd:[120,146],ft:[94,176]}),b:P({h:[80,118],t:65,hd:[104,116],ft:[94,176]})},
curl:{q:'db',a:P({}),b:P({hd:[115,71]})},
pushdown:{q:'cable',o:[130,10],a:P({hd:[122,76]}),b:P({hd:[110,112]})},
ohext:{q:'db',a:P({hd:[82,52]}),b:P({hd:[101,17]})},
pulldown:{q:'cable',o:[98,0],s:[[72,148,112,148],[92,148,92,180]],a:P({h:[90,138],t:-8,hd:[93,46],ft:[122,176]}),b:P({h:[90,138],t:-12,hd:[99,88],ft:[122,176]})},
seatrow:{q:'cable',o:[190,122],s:[[50,162,96,162],[60,162,60,180],[140,134,140,180]],a:P({h:[72,152],t:4,hd:[121,114],ft:[133,154],tp:[136,142]}),b:P({h:[72,152],t:-6,hd:[86,126],ft:[133,154],tp:[136,142]})},
facepull:{q:'cable',o:[192,56],a:P({hd:[146,62]}),b:P({hd:[117,54]})},
lateral:{f:1,q:'db',a:{h:[100,111],hd:[122,112],ft:[110,176]},b:{h:[100,111],hd:[163,66],ft:[110,176]}},
legpress:{s:[[74,162,34,124],[74,162,90,162],[66,162,66,180]],pl:1,a:P({h:[72,150],t:-45,hd:[78,158],ft:[102,128],tp:[95,117]}),b:P({h:[72,150],t:-45,hd:[78,158],ft:[124,114],tp:[117,103]})},
legext:{q2:1,s:[[62,141,106,141],[62,141,58,86],[84,141,84,180]],a:P({h:[80,130],t:-5,hd:[82,138],ft:[109,163]}),b:P({h:[80,130],t:-5,hd:[82,138],ft:[145,127],tp:[149,115]})},
legcurl:{q2:1,s:[[62,143,160,143],[76,143,76,180],[148,143,148,180]],a:P({h:[96,132],t:90,hd:[158,162],ft:[32,132],tp:[22,138]}),b:P({h:[96,132],t:90,hd:[158,162],ft:[66,100],tp:[56,94]})},
calf:{s:[[98,182,126,182]],q:'db',a:P({tp:[113,179]}),b:P({h:[102,100],hd:[106,102],ft:[102,165],tp:[113,179]})},
lunge:{q:'db',a:P({h:[98,116],hd:[101,118],ft:[124,176],ft2:[70,174]}),b:P({h:[97,142],hd:[100,144],ft:[124,176],ft2:[66,170],tp2:[72,180]})},
thrust:{q:'bar',s:[[34,138,70,138],[42,138,42,180],[62,138,62,180]],a:P({h:[93,157.6],t:-50,hd:[95,148],ft:[140,176]}),b:P({h:[104,128],t:-90,hd:[104,118],ft:[140,176]})},
pushup:{a:PU,b:P({h:[89.6,164.7],t:83.6},PU)},
diamond:{a:P({hd:[134,178]},PU),b:P({h:[89.6,163],t:83,hd:[134,178]},PU)},
pike:{a:{h:[80,118],t:125,hd:[138,178],ft:[48,172],tp:[54,181]},b:{h:[84,122],t:140,hd:[138,178],ft:[48,172],tp:[54,181]}},
plank:{a:{h:[80.8,159.4],t:79,hd:[148,178],ft:[16,172],tp:[18,181]},b:{h:[80.8,157.6],t:78,hd:[148,178],ft:[16,172],tp:[18,181]}},
dip:{s:[[70,95,140,95],[74,95,74,180],[136,95,136,180]],a:P({h:[88,122],t:20,hd:[104,92],ft:[62,166]}),b:P({h:[98,92],t:3,hd:[104,92],ft:[74,144]})},
pullup:{f:1,s:[[40,22,160,22]],a:{h:[100,116],hd:[132,22],ft:[106,180]},b:{h:[100,82],hd:[132,22],ft:[106,146]}},
chinup:{f:1,s:[[40,22,160,22]],a:{h:[100,116],hd:[117,22],ft:[106,180]},b:{h:[100,80],hd:[117,22],ft:[106,144]}},
legraise:{s:[[78,18,122,18]],a:P({h:[100,112],hd:[100,20],ft:[100,177]}),b:P({h:[98,112],t:3,hd:[100,20],ft:[160,104],tp:[166,93]})},
invrow:{s:[[112,86,136,86],[124,86,124,180]],a:{h:[84,149.4],t:68,hd:[124,87],ft:[22,174],tp:[20,162]},b:{h:[75.8,135.7],t:54.6,hd:[124,87],ft:[22,174],tp:[20,162]}},
lsit:{s:[[76,157,116,157],[82,157,82,180],[110,157,110,180]],a:P({h:[93,152],t:4,hd:[96,154],ft:[122,162]}),b:P({h:[93,152],t:4,hd:[96,154],ft:[157,146],tp:[166,136]})},
hspu:{a:{h:[100,106],t:180,hd:[100,178],ft:[100,41],tp:[108,31]},b:{h:[100,85],t:180,hd:[100,178],ft:[100,20],tp:[108,10]}},
hstand:{a:{h:[101,85],t:180,hd:[100,178],ft:[103,20],tp:[109,9]},b:{h:[99,85],t:180,hd:[100,178],ft:[97,20],tp:[103,9]}},
lever:{s:[[54,40,98,40]],a:{h:[114,86],t:-90,hd:[76,40],ft:[140,78],tp:[146,68]},b:{h:[114,86],t:-90,hd:[76,40],ft:[178,86],tp:[184,76]}},
muscle:{v:[-22,-62,244],s:[[76,20,124,20]],a:P({h:[96,113],hd:[100,20],ft:[92,177]}),b:P({h:[97,20],t:12,hd:[100,20],ft:[90,84]})},
pistol:{a:P({hd:[146,72],ft2:[128,164]}),b:P({h:[82,149],t:36,hd:[152,108],ft2:[146,160],tp2:[150,149]})},
};

const ik = (r: V, t: V, l1: number, l2: number, s: number): [V, V] => {
  const dx = t[0] - r[0], dy = t[1] - r[1], d = Math.hypot(dx, dy) || 0.01, m = Math.min(Math.max(d, Math.abs(l1 - l2) + 0.5), l1 + l2 - 0.1);
  const ux = dx / d, uy = dy / d, a = (l1 * l1 - l2 * l2 + m * m) / (2 * m), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  return [[r[0] + ux * a + uy * h * s, r[1] + uy * a - ux * h * s], [r[0] + ux * m, r[1] + uy * m]];
};
const Y = '#ffd447', Y2 = '#c99a1c', K = '#17130a', SH = '#5c5c66', SH2 = '#43434b', W = '#f6f5f0';
const ln = (p: V[], w: number, c: string): Shape[] => [{ k: 'line', p, w: w + 3.4, c: K }, { k: 'line', p, w, c }];
const mixV = (x: V, y: V, p: number) => x.map((n, i) => n + (y[i] - n) * p);
const toe = (ft: V, tp?: V) => tp ?? [ft[0] + 11, ft[1] + 3];
function mix(a: Pose, b: Pose, p: number): Pose & { t: number } {
  return {
    h: mixV(a.h, b.h, p), t: (a.t ?? 0) + ((b.t ?? 0) - (a.t ?? 0)) * p, hd: mixV(a.hd, b.hd, p), ft: mixV(a.ft, b.ft, p),
    tp: a.tp || b.tp ? mixV(toe(a.ft, a.tp), toe(b.ft, b.tp), p) : undefined,
    ft2: a.ft2 && b.ft2 ? mixV(a.ft2, b.ft2, p) : undefined,
    tp2: a.ft2 && b.ft2 && (a.tp2 || b.tp2) ? mixV(toe(a.ft2, a.tp2), toe(b.ft2, b.tp2), p) : undefined,
  };
}
const leg = (h: V, f: V, tp?: V, far = false): Shape[] => {
  const [k, a] = ik(h, f, 33, 33, 1), m = [h[0] + (k[0] - h[0]) * 0.62, h[1] + (k[1] - h[1]) * 0.62], c = far ? Y2 : Y;
  return [...ln([h, k], 13, c), ...ln([k, a], 9.5, c), ...ln([a, tp ?? [a[0] + 11, a[1] + 3]], 6, far ? '#b9b7ae' : W), ...ln([h, m], 15, far ? SH2 : SH)];
};
const arm = (s: V, t: V, far = false, side = -1): Shape[] => {
  const [e, w] = ik(s, t, 25, 24, side), c = far ? Y2 : Y;
  return [...ln([s, e], 9.5, c), ...ln([e, w], 8, c), { k: 'circle', x: w[0], y: w[1], r: 5, fill: c, stroke: K, sw: 1.6 }];
};
const head = (x: number, y: number, ang: number): Shape => ({ k: 'group', tf: `translate(${x} ${y}) rotate(${ang})`, items: [
  { k: 'circle', x: 0, y: 0, r: 11.5, fill: Y, stroke: K, sw: 1.8 }, { k: 'path', d: 'M-11 -4Q0 -8 11 -4L11.3 0Q0 -4 -11.3 0Z', fill: W, stroke: K, sw: 1 }] });
const plate = (w: V, k = 1): Shape[] => [{ k: 'circle', x: w[0], y: w[1], r: 16 * k, fill: '#77777f', stroke: K, sw: 2 }, { k: 'circle', x: w[0], y: w[1], r: 10 * k, fill: 'none', stroke: '#55555c', sw: 2 }, { k: 'circle', x: w[0], y: w[1], r: 3.5, fill: '#e8e7e1' }];
const gear = (q: string | undefined, w: V, o: V = [0, 0]): Shape[] =>
  q === 'bar' ? plate(w)
  : q === 'db' ? [{ k: 'rect', x: w[0] - 12, y: w[1] - 6, w: 24, h: 12, rx: 3.5, fill: '#85858d', stroke: K }, { k: 'rect', x: w[0] - 5, y: w[1] - 3, w: 10, h: 6, rx: 0, fill: '#e8e7e1' }]
  : q === 'cable' ? [{ k: 'line', p: [o, w], w: 2, c: '#bdbcb5' }, { k: 'circle', x: o[0], y: o[1], r: 6, fill: '#77777f' }, ...ln([[w[0] - 3, w[1] - 6], [w[0] + 3, w[1] + 6]], 3, '#e8e7e1')]
  : q === 'grip' ? ln([[w[0], w[1] - 9], [w[0], w[1] + 9]], 4, '#bdbcb5') : [];

export const viewBox = (pose: string) => { const v = POSES[pose.split(':')[0]]?.v ?? [0, 0, 188]; return `${v[0]} ${v[1]} ${v[2]} ${v[2]}`; };
/** Shapes for a move at p, from 0 (first pose) to 1 (second). */
export function athlete(pose: string, p: number): Shape[] {
  const [name, over] = pose.split(':'), m = POSES[name] ?? POSES.squat, o = mix(m.a, m.b, p), q = over === 'none' ? undefined : over ?? m.q, h = o.h;
  const out: Shape[] = [{ k: 'line', p: [[8, 182], [192, 182]], w: 2, c: '#56565b' }, ...(m.s ?? []).flatMap((l) => ln([[l[0], l[1]], [l[2], l[3]]], 5, '#8b8b93'))];
  if (m.f) {
    const mir = (items: Shape[]): Shape => ({ k: 'group', tf: 'translate(200 0) scale(-1 1)', items }), sy = h[1] - 46, w = ik([115, sy], o.hd, 25, 24, -1)[1];
    const L = leg([108, h[1]], o.ft, [o.ft[0] + 5, o.ft[1] + 5]), R = [...arm([115, sy], o.hd), ...gear(q, w, m.o)];
    return [...out, ...L, mir(L), { k: 'path', d: `M84 ${sy - 3}Q100 ${sy - 9} 116 ${sy - 3}L109 ${h[1] + 2}H91Z`, fill: Y, stroke: K, sw: 2 }, { k: 'path', d: `M90 ${h[1] - 7}H110L112 ${h[1] + 7}H88Z`, fill: SH }, { k: 'path', d: `M100 ${sy + 6}V${sy + 30}M90 ${sy + 13}Q100 ${sy + 19} 110 ${sy + 13}`, fill: 'none', stroke: Y2, sw: 2 }, head(100, sy - 18, 0), ...R, mir(R)];
  }
  const r = (o.t * Math.PI) / 180, u = [Math.sin(r), -Math.cos(r)], v = [u[1], -u[0]], sh = [h[0] + 46 * u[0], h[1] + 46 * u[1]], side = m.e ?? -1, w = ik(sh, o.hd, 25, 24, side)[1];
  const at = (d: number, n: number) => `${(h[0] + u[0] * d - v[0] * n).toFixed(1)} ${(h[1] + u[1] * d - v[1] * n).toFixed(1)}`;
  if (m.pl && o.tp) out.push(...ln([[o.tp[0] - 8, o.tp[1] - 10], [o.ft[0] + 14, o.ft[1] + 18]], 6, '#8b8b93'));
  out.push(...arm(sh, [o.hd[0] + 4, o.hd[1]], true, side), ...leg(h, o.ft2 ?? [o.ft[0] + 4, o.ft[1]], o.tp2 ?? (o.tp && !o.ft2 ? [o.tp[0] + 4, o.tp[1]] : undefined), true), ...gear(q, w, m.o), head(h[0] + 64 * u[0], h[1] + 64 * u[1], o.t),
    { k: 'path', d: `M${at(-5, -8)}L${at(22, -8)}Q${at(40, -13)} ${at(51, -6)}Q${at(54, 2)} ${at(48, 9)}Q${at(36, 13)} ${at(22, 8)}L${at(-5, 8)}Z`, fill: Y, stroke: K, sw: 2 },
    { k: 'path', d: `M${at(33, 10)}Q${at(29, 4)} ${at(31, 0)}`, fill: 'none', stroke: Y2, sw: 2 }, ...ln([[h[0] + u[0] * 5, h[1] + u[1] * 5], h], 14, SH), ...leg(h, o.ft, o.tp));
  if (m.q2) out.push(...plate(ik(h, o.ft, 33, 33, 1)[1], 0.5));
  return [...out, ...arm(sh, o.hd, false, side)];
}
