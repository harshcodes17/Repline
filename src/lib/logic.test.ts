import { describe, expect, it } from 'vitest';
import { BUILT_IN, findEx } from './exercises';
import { addDays, between, byMuscle, countSets, facts, fmtKg, lastLog, records, toCsv, volume, weekday, weekStart, type Session } from './logic';
import { TEMPLATES } from './plans';
const find = (id: string) => findEx(id, []);
const at = (y: number, m: number, d: number, h = 18) => +new Date(y, m - 1, d, h);
const S = (id: string, ts: number, ex: [string, [number, number][]][]): Session => ({ id, ts, name: 'T', minutes: 50, ex: ex.map(([i, s]) => ({ id: i, sets: s.map(([w, r]) => ({ w, r })) })) });

describe('records', () => {
  it('treats the first log as a baseline', () => expect(records([S('a', 1, [['bench', [[50, 8]]]])]).list).toEqual([]));
  it('counts more weight, or more reps at the same weight', () => {
    const r = records([S('c', 3, [['bench', [[55, 3]]]]), S('a', 1, [['bench', [[50, 8]]]]), S('b', 2, [['bench', [[50, 9], [45, 20]]]])]);
    expect(r.list.map((p) => p.set)).toEqual([{ w: 55, r: 3 }, { w: 50, r: 9 }]);
    expect(r.best.bench).toEqual({ w: 55, r: 3 });
  });
  it('ignores equal and lower sets', () => expect(records([S('a', 1, [['plank', [[0, 60]]]]), S('b', 2, [['plank', [[0, 60], [0, 50]]]])]).list).toEqual([]));
});
describe('reports', () => {
  const l = [S('a', at(2026, 12, 28, 0), [['bench', [[50, 10], [50, 8]]], ['plank', [[10, 60]]]]), S('b', at(2027, 1, 3, 23), [['dip', [[5, 10], [0, 12]]]]), S('c', at(2027, 1, 4, 0), [['squat', [[60, 5]]]])];
  it('runs weeks from Monday to Sunday across a new year', () => {
    const a = weekStart(at(2027, 1, 1)); expect(weekday(a)).toBe(0); expect(a.getDate()).toBe(28);
    expect(between(l, a, addDays(a, 7)).map((s) => s.id)).toEqual(['a', 'b']);
  });
  it('adds up sets, weight and muscles', () => {
    expect(countSets(l)).toBe(6); expect(volume(l, find)).toBe(900 + 50 + 300);
    expect(byMuscle(l, find)).toEqual([['Chest', 4], ['Core', 1], ['Legs', 1]]);
  });
  it('finds the latest log', () => expect(lastLog(l, 'dip')?.sets[0]).toEqual({ w: 5, r: 10 }));
  it('formats weight', () => { expect(fmtKg(7114)).toEqual(['7,114', 'kg']); expect(fmtKg(296800)).toEqual(['296.8', 't']); });
  it('reports a plateau as a fact', () => {
    const p = [0, 7, 14, 21, 28].map((d, i) => S('p' + i, at(2026, 11, 1 + d), [['bench', [[i ? 60 : 55, 8]]]]));
    expect(facts(p, find, at(2026, 11, 30))).toEqual(['Bench press: top weight has been 60 kg for 3 weeks']);
  });
  it('separates seconds and blocks formulas in CSV', () => {
    const x = { ...S('a', at(2027, 1, 1), [['plank', [[0, 60]]]]), name: '=1+1 "x"' };
    expect(toCsv([x], find).split('\n')[1]).toBe(`"2027-01-01","'=1+1 ""x""","Forearm plank",1,0,,60`);
  });
});
it('has unique exercises, and templates use only known ones', () => {
  expect(new Set(BUILT_IN.map((e) => e.id)).size).toBe(BUILT_IN.length);
  for (const t of TEMPLATES) { const w = t.week(); expect(w).toHaveLength(7); for (const d of w) for (const i of d.items) expect(find(i.id).gone, i.id).toBeUndefined(); }
});
