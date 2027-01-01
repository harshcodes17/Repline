/** Browser photo links stop working after a refresh, so the preview stores the image itself. */
export async function keepPhoto(uri: string, _id: string): Promise<string> {
  const blob = await (await fetch(uri)).blob();
  return new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.onerror = () => no(r.error); r.readAsDataURL(blob); });
}
export const photoUri = (ref: string) => ref;
export const dropPhoto = (_ref?: string) => {};
export async function shareCsv(csv: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'repline-log.csv'; a.click();
}
