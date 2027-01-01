import { Directory, File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
const dir = () => { const d = new Directory(Paths.document, 'photos'); if (!d.exists) d.create({ intermediates: true }); return d; };
/** Copies a picked photo into the app. Returns a file name, because iOS can change the folder's full path on update. */
export async function keepPhoto(uri: string, id: string) {
  const name = `${id}-${Date.now()}.jpg`;
  await new File(uri).copy(new File(dir(), name));
  return name;
}
export const photoUri = (ref: string) => new File(Paths.document, 'photos', ref).uri;
export function dropPhoto(ref?: string) { if (!ref) return; try { const f = new File(Paths.document, 'photos', ref); if (f.exists) f.delete(); } catch { /* already gone */ } }
export async function shareCsv(csv: string) {
  const f = new File(Paths.cache, 'repline-log.csv');
  if (f.exists) f.delete();
  f.create(); f.write(csv);
  await Sharing.shareAsync(f.uri, { mimeType: 'text/csv', UTI: 'public.comma-separated-values-text' });
}
