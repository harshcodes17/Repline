import { findEx } from './exercises';
import { useStore } from './store';
/** target is "live" or a weekday index. */
export function addTo(target: string, id: string) {
  const s = useStore.getState();
  if (target === 'live') return s.addToLive(id);
  s.editDay(+target, (d) => ({ name: d.rest && d.name === 'Rest' ? 'Training' : d.name, rest: false, items: [...d.items, { id, sets: 3, reps: findEx(id, s.custom).type === 'hold' ? 20 : 10 }] }));
}
