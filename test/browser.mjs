// A minimal Chrome driver for layout checks (no dependency: Node's WebSocket and the Chrome the speed check already finds),
// and a static server for a built site with Cloudflare's clean URLs.
import { spawn } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { findChrome } from '../scripts/speed-check.mjs';
import { launchArgs } from '../scripts/chrome-launch.mjs';
import { tmpDir } from './tmp.mjs';

const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.avif': 'image/avif', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.json': 'application/json' };

export async function serve(dir) {
  const server = http.createServer((req, res) => {
    const p = decodeURIComponent(req.url.split('?')[0]);
    const file = [path.join(dir, p), path.join(dir, `${p}.html`), path.join(dir, p, 'index.html')].find((f) => f.startsWith(dir) && fs.existsSync(f) && fs.statSync(f).isFile());
    if (!file) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  return { url: `http://127.0.0.1:${server.address().port}`, close: () => server.close() };
}

export const chromePath = () => findChrome();

export async function browser() {
  const child = spawn(chromePath(), launchArgs('--remote-debugging-port=0', `--user-data-dir=${tmpDir('housed-chrome-')}`, '--hide-scrollbars', '--no-first-run', '--disable-gpu'), { stdio: ['ignore', 'ignore', 'pipe'] });
  const wsUrl = await new Promise((ok, no) => {
    let err = '';
    child.stderr.on('data', (d) => { err += d; const m = err.match(/DevTools listening on (ws:\S+)/); if (m) ok(m[1]); });
    child.on('exit', (code) => no(new Error(`chrome exited ${code}: ${err.slice(-200)}`)));
  });
  const ws = new WebSocket(wsUrl);
  await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
  let seq = 0;
  const waiting = new Map(), events = new Map();
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (m.id) { const w = waiting.get(m.id); waiting.delete(m.id); return m.error ? w.no(new Error(m.error.message)) : w.ok(m.result); }
    events.get(m.method)?.();
  };
  const send = (method, params = {}, sessionId) => new Promise((ok, no) => { const id = ++seq; waiting.set(id, { ok, no }); ws.send(JSON.stringify({ id, method, params, sessionId })); });
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const s = (method, params) => send(method, params, sessionId);
  await s('Page.enable');
  const evaluate = async (expression) => {
    const r = await s('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };
  return {
    evaluate,
    async open(url, { width, height, scheme = 'light', script = true }) {
      await s('Emulation.setScriptExecutionDisabled', { value: !script });
      await s('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 768 });
      await s('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: scheme }] });
      const loaded = new Promise((ok) => events.set('Page.loadEventFired', ok));
      await s('Page.navigate', { url });
      await loaded;
      // With scripts off the page's own timers never fire, so the wait runs here.
      if (script) await evaluate('document.fonts.ready.then(() => new Promise((r) => setTimeout(r, 150)))');
      else await new Promise((r) => setTimeout(r, 300));
    },
    /** One press of a key, as the keyboard sends it. */
    async press(key, keyCode) {
      for (const type of ['keyDown', 'keyUp']) await s('Input.dispatchKeyEvent', { type, key, code: key, windowsVirtualKeyCode: keyCode });
    },
    /** Full page to a PNG file, with the lazy photos loaded; `clip` ({ y, height }) keeps one band of it. */
    async shot(file, clip) {
      const height = await evaluate(`Promise.all([...document.images].map((i) => { i.loading = 'eager'; return i.decode().catch(() => {}); })).then(() => new Promise((r) => setTimeout(() => r(Math.min(document.documentElement.scrollHeight, 9000)), 150)))`);
      const width = await evaluate('innerWidth');
      const { data } = await s('Page.captureScreenshot', { captureBeyondViewport: true, clip: { x: 0, y: 0, width, height, scale: 1, ...clip } });
      fs.writeFileSync(file, Buffer.from(data, 'base64'));
    },
    close() { ws.close(); child.kill(); },
  };
}
