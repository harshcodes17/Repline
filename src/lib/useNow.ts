import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
/** Current time, refreshed every `ms` and whenever the app returns to the foreground. */
export function useNow(ms: number) {
  const [now, set] = useState(() => Date.now());
  useEffect(() => { const f = () => set(Date.now()), t = setInterval(f, ms), a = AppState.addEventListener('change', f); f(); return () => { clearInterval(t); a.remove(); }; }, [ms]);
  return now;
}
