// Run from the extracted player edition with Node.js (no package installation).
import { createReadStream } from 'node:fs';
import { readdir, stat, readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

// The checkout and the extracted player package can share the same save origin.
const site = fileURLToPath(new URL(process.argv.includes('--project-preview')
  ? '../dist-player/' : './game/', import.meta.url));
const port = 4198; // Stable origin keeps browser saves available on the next launch.
const origin = 'http://127.0.0.1:' + port;
const title = 'AKB48 オタクの一生';
const assets = await readdir(join(site, 'assets'), { withFileTypes: true });
const paths = ['/index.html', ...assets.filter(f => f.isFile() && /\.(js|css)$/.test(f.name)).map(f => '/assets/' + f.name)];
const mime = { html: 'text/html', js: 'text/javascript', css: 'text/css' };
const files = new Map();
for (const path of paths) {
  const file = join(site, path.substring(1));
  const zipped = await stat(file + '.gz').catch(() => null);
  files.set(path, { file, size: (await stat(file)).size, gzipSize: zipped?.size });
}
files.set('/', files.get('/index.html'));
const server = createServer((req, res) => {
  const item = files.get((req.url ?? '').split('?')[0]);
  if (!item || !['GET', 'HEAD'].includes(req.method) || req.headers.host !== '127.0.0.1:' + port) {
    res.writeHead(404).end();
    return;
  }
  const gzip = item.gzipSize && (req.headers['accept-encoding'] ?? '').split(',').some(
    coding => /^\s*gzip\s*(;\s*q=(1(?:\.0+)?|0?\.\d*[1-9]\d*))?\s*$/i.test(coding));
  res.writeHead(200, {
    'Content-Type': mime[item.file.split('.').at(-1)] + '; charset=utf-8',
    'Content-Length': gzip ? item.gzipSize : item.size,
    ...(gzip ? { 'Content-Encoding': 'gzip' } : {}),
    'Vary': 'Accept-Encoding',
    'Cache-Control': item.file.endsWith('index.html') ? 'no-cache' : 'public, max-age=31536000, immutable',
  });
  if (req.method === 'HEAD') return res.end();
  const input = createReadStream(item.file + (gzip ? '.gz' : ''));
  input.on('error', err => res.destroy(err));
  res.on('close', () => input.destroy());
  input.pipe(res);
});
function openGame() {
  console.log(title + '\n' + origin + '/');
  if (process.argv.includes('--open') && process.platform === 'win32') {
    spawn('rundll32.exe', ['url.dll,FileProtocolHandler', origin + '/'], { stdio: 'ignore', windowsHide: true }).unref();
  }
}
server.on('error', async err => {
  if (err.code === 'EADDRINUSE') {
    // Only reuse an already running copy of this exact player build.
    try {
      const res = await fetch(origin, { redirect: 'error', signal: AbortSignal.timeout(1500) });
      if (res.ok && await res.text() === await readFile(join(site, 'index.html'), 'utf8')) return openGame();
    } catch {}
  }
  console.error('無法開啟遊戲。請先關閉先前的遊戲服務再試。', err.message);
  process.exitCode = 1;
});
server.listen(port, '127.0.0.1', openGame);
