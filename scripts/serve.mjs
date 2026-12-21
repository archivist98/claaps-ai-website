#!/usr/bin/env node
/**
 * Serves a built copy of the site on this computer only (127.0.0.1).
 * Uses Node's standard library, so it runs without installing anything.
 *
 *   node scripts/serve.mjs [folder] [--port 3000]
 *
 * `folder` defaults to `out`, the folder `npm run build` writes.
 */
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
};

const usage = 'Usage: node scripts/serve.mjs [folder] [--port 3000]';

function parseArgs(args) {
  let folder = 'out';
  let port = Number(process.env.PORT) || 3000;
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === '--port' || arg === '-p') port = Number(args[(i += 1)]);
    else if (arg.startsWith('--port=')) port = Number(arg.slice('--port='.length));
    else if (arg === '--help' || arg === '-h') {
      console.log(usage);
      process.exit(0);
    } else if (!arg.startsWith('-')) folder = arg;
    else {
      console.error(`Unknown option "${arg}".\n${usage}`);
      process.exit(1);
    }
  }
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    console.error(`"${port}" is not a valid port number.\n${usage}`);
    process.exit(1);
  }
  return { root: resolve(folder), port };
}

function isFile(path) {
  try {
    return statSync(path).isFile();
  } catch {
    return false;
  }
}

function isDirectory(path) {
  try {
    return statSync(path).isDirectory();
  } catch {
    return false;
  }
}

/** Maps a URL path to a file inside `root`, the way a static host would. */
function locate(root, pathname) {
  const target = resolve(root, `.${pathname}`);
  if (target !== root && !target.startsWith(root + sep)) return { status: 404 };
  if (isFile(target)) return { status: 200, file: target };
  if (isDirectory(target)) {
    if (!pathname.endsWith('/')) return { status: 308, location: `${pathname}/` };
    const index = join(target, 'index.html');
    if (isFile(index)) return { status: 200, file: index };
  }
  if (isFile(`${target}.html`)) return { status: 200, file: `${target}.html` };
  return { status: 404 };
}

function send(req, res, status, file, pathname) {
  const headers = {
    'Content-Type': TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream',
    'Content-Length': statSync(file).size,
    'Cache-Control': pathname.startsWith('/_next/static/')
      ? 'public, max-age=31536000, immutable'
      : 'no-cache',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'X-Frame-Options': 'DENY',
    'Content-Security-Policy':
      "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  };
  res.writeHead(status, headers);
  if (req.method === 'HEAD') res.end();
  else createReadStream(file).pipe(res);
}

const { root, port } = parseArgs(process.argv.slice(2));
if (!isFile(join(root, 'index.html'))) {
  console.error(
    `No built site found in ${root}.\nRun "npm run build" first, or pass the folder that holds index.html.`,
  );
  process.exit(1);
}
const notFoundPage = join(root, '404.html');

const server = createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname);
  } catch {
    res.writeHead(400).end();
    return;
  }
  if (pathname.includes('\0')) {
    res.writeHead(400).end();
    return;
  }
  const found = locate(root, pathname);
  if (found.status === 308) {
    const search = new URL(req.url ?? '/', 'http://localhost').search;
    res.writeHead(308, { Location: found.location + search }).end();
  } else if (found.file) {
    send(req, res, 200, found.file, pathname);
  } else if (existsSync(notFoundPage)) {
    send(req, res, 404, notFoundPage, pathname);
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Not found');
  }
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${port} is already in use. Try another, for example --port ${port + 1}.`);
  } else {
    console.error(error.message);
  }
  process.exit(1);
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Serving ${root}\nOpen http://localhost:${port}/ (press Ctrl+C to stop)`);
});
