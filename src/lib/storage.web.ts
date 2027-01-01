/** Browser version, used only to preview the app during development. */
const P = 'repline:';
export const storage = {
  get: (k: string) => localStorage.getItem(P + k),
  set: (k: string, v: string) => localStorage.setItem(P + k, v),
  remove: (k: string) => localStorage.removeItem(P + k),
  keys: () => Object.keys(localStorage).filter((k) => k.startsWith(P)).map((k) => k.slice(P.length)),
};
