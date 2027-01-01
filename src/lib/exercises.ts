export type Track = 'gym' | 'cali';
/** weight: kg x reps. body: reps with optional added kg. hold: seconds with optional added kg. */
export type LogType = 'weight' | 'body' | 'hold';
export const MUSCLES = ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Core'] as const;
export type Muscle = (typeof MUSCLES)[number];
export type Exercise = {
  id: string; name: string; track: Track; muscle: Muscle; type: LogType;
  /** Athlete animation key, optionally "pose:gear". */
  pose: string;
  /** Reference to a saved photo. Custom exercises only. */
  photo?: string;
  custom?: boolean;
  /** Deleted by the user. Kept so old logs still show the name. */
  gone?: boolean;
};

const G = (id: string, name: string, muscle: Muscle, pose = id): Exercise => ({ id, name, muscle, pose, track: 'gym', type: 'weight' });
const C = (id: string, name: string, muscle: Muscle, type: LogType = 'body', pose = id): Exercise => ({ id, name, muscle, pose, type, track: 'cali' });

export const BUILT_IN: Exercise[] = [
  G('bench', 'Bench press', 'Chest'), G('incline', 'Incline dumbbell press', 'Chest'), G('dbbench', 'Dumbbell bench press', 'Chest', 'bench:db'), G('chestm', 'Machine chest press', 'Chest', 'chest'),
  G('ohp', 'Overhead press', 'Shoulders'), G('dbohp', 'Dumbbell shoulder press', 'Shoulders', 'ohp:db'), G('lateral', 'Lateral raise', 'Shoulders'), G('facepull', 'Face pull', 'Shoulders'),
  G('deadlift', 'Deadlift', 'Back'), G('row', 'Barbell row', 'Back'), G('dbrow', 'Dumbbell row', 'Back', 'row:db'), G('pulldown', 'Lat pulldown', 'Back'), G('seatrow', 'Seated cable row', 'Back'),
  G('curl', 'Dumbbell curl', 'Arms'), G('bbcurl', 'Barbell curl', 'Arms', 'curl:bar'), G('pushdown', 'Triceps pushdown', 'Arms'), G('ohext', 'Overhead triceps extension', 'Arms'),
  G('squat', 'Barbell squat', 'Legs'), G('rdl', 'Romanian deadlift', 'Legs'), G('legpress', 'Leg press', 'Legs'), G('legext', 'Leg extension', 'Legs'), G('legcurl', 'Lying leg curl', 'Legs'), G('lunge', 'Dumbbell lunge', 'Legs'), G('thrust', 'Hip thrust', 'Legs'), G('calf', 'Standing calf raise', 'Legs'),
  C('pullup', 'Pull-up', 'Back'), C('chinup', 'Chin-up', 'Back'), C('invrow', 'Inverted row', 'Back'), C('muscle', 'Muscle-up', 'Back'), C('lever', 'Front lever hold', 'Back', 'hold'),
  C('pushup', 'Push-up', 'Chest'), C('dip', 'Parallel bar dip', 'Chest'), C('diamond', 'Diamond push-up', 'Arms'),
  C('pike', 'Pike push-up', 'Shoulders'), C('hspu', 'Handstand push-up', 'Shoulders'), C('hstand', 'Handstand hold', 'Shoulders', 'hold'),
  C('plank', 'Forearm plank', 'Core', 'hold'), C('lsit', 'L-sit hold', 'Core', 'hold'), C('legraise', 'Hanging leg raise', 'Core'),
  C('bwsquat', 'Bodyweight squat', 'Legs'), C('pistol', 'Pistol squat', 'Legs'), C('bwlunge', 'Bodyweight lunge', 'Legs', 'body', 'lunge:none'), C('bwcalf', 'Bodyweight calf raise', 'Legs', 'body', 'calf:none'),
];

/** Figure shown for a custom exercise that has no photo. */
export const poseFor = (m: Muscle, t: Track) =>
  ({ Chest: ['chest', 'pushup'], Back: ['seatrow', 'invrow'], Shoulders: ['ohp:db', 'pike'], Arms: ['curl', 'diamond'], Legs: ['squat', 'bwsquat'], Core: ['legraise', 'plank'] })[m][t === 'gym' ? 0 : 1];

const MISSING: Exercise = { id: '', name: 'Removed exercise', track: 'gym', muscle: 'Core', type: 'weight', pose: 'squat', gone: true };
export const findEx = (id: string, custom: Exercise[]): Exercise =>
  BUILT_IN.find((e) => e.id === id) ?? custom.find((e) => e.id === id) ?? { ...MISSING, id };
