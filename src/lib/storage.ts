import Storage from 'expo-sqlite/kv-store';
/** On-device key-value storage, kept in SQLite. */
export const storage = {
  get: (k: string) => Storage.getItemSync(k),
  set: (k: string, v: string) => Storage.setItemSync(k, v),
  remove: (k: string) => { Storage.removeItemSync(k); },
  keys: () => Storage.getAllKeysSync(),
};
