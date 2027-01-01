// Shares apk/repline.apk with phones on the same Wi-Fi. Nothing else in this folder is served.
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { networkInterfaces } from 'node:os';
import { dirname, join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const apk = join(dirname(fileURLToPath(import.meta.url)), 'apk', 'repline.apk');
if (!existsSync(apk)) { console.error('No APK yet. Run get-android-app.command first.'); process.exit(1); }
const nets = networkInterfaces();
const ip = Object.keys(nets).sort((a, b) => b.startsWith('en') - a.startsWith('en') || a.localeCompare(b))
  .flatMap((n) => nets[n]).find((a) => a.family === 'IPv4' && !a.internal && /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a.address))?.address;
if (!ip) { console.error('This Mac is not on a Wi-Fi network. Connect it and try again.'); process.exit(1); }
const mb = (statSync(apk).size / 1048576).toFixed(0);
const page = `<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Repline for Android</title>
<style>body{margin:0;background:#ffd21f;color:#171400;font:18px/1.5 system-ui,sans-serif;padding:36px 22px}h1{font-size:48px;margin:0}a{display:block;background:#111112;color:#ffd21f;text-align:center;font-weight:700;font-size:22px;padding:20px;border-radius:18px;text-decoration:none;margin:22px 0}li{margin:8px 0}</style>
<h1>Repline</h1><p>Android test version, ${mb} MB.</p><a href="/repline.apk">Download</a><ol><li>Open <b>repline.apk</b> when it finishes.</li><li>Allow installs from your browser if Android asks.</li><li>Tap <b>Install</b>.</li></ol><p>Updating? Install over the old version. Uninstalling deletes your workout log.</p></html>`;
const server = createServer((q, r) => {
  const path = new URL(q.url, 'http://x').pathname;
  if (path === '/repline.apk') {
    r.writeHead(200, { 'Content-Type': 'application/vnd.android.package-archive', 'Content-Length': statSync(apk).size, 'Content-Disposition': 'attachment; filename="repline.apk"' });
    if (q.method === 'HEAD') return r.end();
    console.log(`Downloading to ${q.socket.remoteAddress?.replace('::ffff:', '')}`);
    return createReadStream(apk).on('error', () => r.destroy()).pipe(r);
  }
  if (path === '/') { r.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); return r.end(page); }
  r.writeHead(404); r.end('Not found');
});
let port = 8080;
server.on('error', (e) => { if (e.code === 'EADDRINUSE' && port < 8090) server.listen(++port); else { console.error(e.message); process.exit(1); } });
server.on('listening', () => {
  const url = `http://${ip}:${port}`;
  console.log(`\n==> Ready. On an Android phone on the same Wi-Fi, open:\n\n    ${url}\n\n    or scan this code:\n`);
  if (!process.env.NO_QR) spawnSync('npx', ['--yes', 'qrcode-terminal@0.12.0', url], { stdio: 'inherit' });
  console.log('\nKeep this window open while phones download. Press Control and C to stop sharing.\n');
});
server.listen(port);
