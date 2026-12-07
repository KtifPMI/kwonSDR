import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import https from 'node:https';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;
const TRACK_NUMBER = '10360500034';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
};

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function proxyTrack(trackNumber, res) {
  const url = `https://chingate.store/api/cdek/track/${encodeURIComponent(trackNumber)}`;
  https
    .get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0',
        'Accept': 'application/json',
      },
    },
    (upstream) => {
      let data = '';
      upstream.on('data', (chunk) => (data += chunk));
      upstream.on('end', () => {
        res.writeHead(upstream.statusCode || 200, {
          'Content-Type': 'application/json; charset=utf-8',
          'Access-Control-Allow-Origin': '*',
          'Cache-Control': 'no-store',
        });
        res.end(data);
      });
    })
    .on('error', (err) => {
      sendJson(res, 502, { success: false, error: 'Proxy error', message: err.message });
    });
}

function serveStatic(reqPath, res) {
  let safePath = reqPath === '/' ? '/index.html' : reqPath;
  safePath = safePath.split('?')[0];
  const filePath = path.join(__dirname, decodeURIComponent(safePath));

  // prevent path traversal
  if (!filePath.startsWith(__dirname)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    res.end(content);
  });
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);

  if (url.pathname === '/api/track') {
    const num = url.searchParams.get('number') || TRACK_NUMBER;
    return proxyTrack(num, res);
  }

  const trackMatch = url.pathname.match(/^\/api\/track\/([^/]+)$/);
  if (trackMatch) {
    return proxyTrack(trackMatch[1], res);
  }

  if (url.pathname === '/api/health') {
    return sendJson(res, 200, { ok: true });
  }

  serveStatic(url.pathname, res);
});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`Tracking: http://localhost:${PORT}/api/track/${TRACK_NUMBER}`);
});
