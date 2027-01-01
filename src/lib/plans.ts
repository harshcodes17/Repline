import type { Track } from './exercises';
export type PlanItem = { id: string; sets: number; reps: number };
/** rest=true is a planned rest day. Index 0 is Monday. */
export type PlanDay = { name: string; rest: boolean; items: PlanItem[] };
export type Goal = 'both' | Track;
export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export const restDay = (): PlanDay => ({ name: 'Rest', rest: true, items: [] });
const day = (name: string, s: string): PlanDay => ({
  name, rest: false,
  items: s.split(' ').map((x) => { const [id, sets, reps] = x.split(','); return { id, sets: +sets, reps: +reps }; }),
});

const push = 'bench,4,8 ohp,3,8 incline,3,10 lateral,3,12 pushdown,3,12', pull = 'deadlift,3,5 pulldown,3,10 seatrow,3,10 facepull,3,15 curl,3,12', legs = 'squat,4,6 rdl,3,8 legpress,3,10 legcurl,3,12 calf,3,15';
export const TEMPLATES: { name: string; goals: Goal[]; week: () => PlanDay[] }[] = [
  { name: 'Gym + calisthenics', goals: ['both'], week: () => [day('Push', 'bench,4,8 incline,3,10 dip,3,8 lateral,3,12'), day('Pull', 'pullup,4,8 row,3,8 seatrow,3,10 curl,3,12'), day('Legs', 'squat,4,6 rdl,3,8 legpress,3,10 calf,3,15'), day('Skills and core', 'lever,4,8 lsit,4,12 hstand,4,20 legraise,3,10'), day('Upper', 'ohp,4,6 pulldown,3,10 pushup,3,18 pushdown,3,12'), day('Lower', 'deadlift,3,5 lunge,3,10 legcurl,3,12 plank,3,60'), restDay()] },
  { name: 'Push pull legs', goals: ['both', 'gym'], week: () => [day('Push', push), day('Pull', pull), day('Legs', legs), day('Push', push), day('Pull', pull), day('Legs', legs), restDay()] },
  { name: 'Upper lower', goals: ['both', 'gym'], week: () => [day('Upper', 'bench,4,8 row,4,8 ohp,3,8 curl,3,12'), day('Lower', 'squat,4,6 rdl,3,8 calf,3,15'), restDay(), day('Upper', 'incline,4,10 pulldown,4,10 lateral,3,12 pushdown,3,12'), day('Lower', 'deadlift,3,5 legpress,3,10 legcurl,3,12'), restDay(), restDay()] },
  { name: 'Calisthenics', goals: ['both', 'cali'], week: () => [day('Push', 'dip,4,8 pushup,4,15 pike,3,8 diamond,3,10'), day('Pull', 'pullup,4,8 chinup,3,8 invrow,3,12 lever,4,8'), restDay(), day('Legs and core', 'pistol,4,5 bwlunge,3,12 bwcalf,3,20 legraise,3,10'), day('Skills', 'muscle,4,3 hstand,4,20 lsit,4,12 hspu,3,4'), day('Full body', 'pullup,3,8 dip,3,8 bwsquat,3,20 plank,3,60'), restDay()] },
];
