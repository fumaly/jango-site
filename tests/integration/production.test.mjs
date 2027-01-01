/**
 * Production integration tests.
 *
 * Builds the site with `VERCEL=1` (the way Vercel runs it), then exercises the real
 * artifacts:
 *   - `npm run start` (dist/server/entry.js) over HTTP
 *   - the Vercel function emitted by `jango build` (`.vercel/output/functions/index.func`)
 *     mounted behind a plain Node HTTP server, the way Vercel invokes it.
 */
import assert from 'node:assert/strict';
import { execFile, spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { readFile, rm, stat } from 'node:fs/promises';
import http from 'node:http';
import net from 'node:net';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const distDir = path.join(root, 'dist');
const vercelOutput = path.join(root, '.vercel', 'output');
const functionDir = path.join(vercelOutput, 'functions', 'index.func');

let startProcess;
let startBase;
let functionServer;
let functionBase;

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function freePort() {
  const server = net.createServer();
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const { port } = server.address();
  await new Promise((resolve) => server.close(resolve));
  return port;
}

async function waitForServer(url, child, timeoutMs = 45000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) {
      throw new Error(`process exited with code ${child.exitCode}:\n${child.output}`);
    }
    try {
      return await fetch(url);
    } catch {
      await delay(100);
    }
  }
  throw new Error(`timed out waiting for ${url}:\n${child.output}`);
}

function spawnNpm(args, env) {
  const child = spawn('npm', args, {
    cwd: root,
    env: { ...process.env, ...env },
    detached: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  child.output = '';
  child.stdout.on('data', (chunk) => {
    child.output += chunk;
  });
  child.stderr.on('data', (chunk) => {
    child.output += chunk;
  });
  return child;
}

function stop(child) {
  if (!child || child.exitCode !== null) return;
  try {
    process.kill(-child.pid, 'SIGTERM');
  } catch {
    child.kill('SIGTERM');
  }
}

async function fetchText(url) {
  const response = await fetch(url);
  return { response, body: await response.text() };
}

before(async () => {
  await rm(path.join(root, '.vercel'), { recursive: true, force: true });

  try {
    await execFileAsync('npm', ['run', 'build'], {
      cwd: root,
      env: { ...process.env, VERCEL: '1' },
      maxBuffer: 20 * 1024 * 1024,
    });
  } catch (error) {
    throw new Error(`npm run build failed:\n${error.stdout ?? ''}\n${error.stderr ?? ''}`);
  }

  const startPort = await freePort();
  startProcess = spawnNpm(['run', 'start'], {
    JANGO_PORT: String(startPort),
    PORT: String(startPort),
    JANGO_HOST: '127.0.0.1',
    HOST: '127.0.0.1',
  });
  startBase = `http://127.0.0.1:${startPort}`;
  await waitForServer(`${startBase}/`, startProcess);

  const { default: handler } = await import(pathToFileURL(path.join(functionDir, 'index.mjs')).href);
  const functionPort = await freePort();
  functionServer = http.createServer((request, response) => {
    handler(request, response).catch((error) => {
      console.error(error);
      if (!response.headersSent) response.statusCode = 500;
      response.end('Internal Server Error');
    });
  });
  await new Promise((resolve, reject) => {
    functionServer.once('error', reject);
    functionServer.listen(functionPort, '127.0.0.1', resolve);
  });
  functionBase = `http://127.0.0.1:${functionPort}`;
}, { timeout: 180000 });

after(async () => {
  stop(startProcess);
  if (functionServer) {
    await new Promise((resolve) => functionServer.close(resolve));
  }
});

test('build writes client chunks, a server entry and Vercel output', async () => {
  const serverEntry = await stat(path.join(distDir, 'server', 'entry.js'));
  assert.ok(serverEntry.size > 100_000, 'server entry should contain the bundled app');

  const manifest = JSON.parse(await readFile(path.join(distDir, 'client', 'manifest.json'), 'utf8'));
  const homeChunk = manifest.pages['/']?.js;
  assert.ok(homeChunk, 'client manifest should list the homepage chunk');
  assert.ok(existsSync(path.join(distDir, 'client', homeChunk)), 'homepage chunk should exist');

  assert.ok(existsSync(path.join(vercelOutput, 'config.json')), 'Vercel config.json missing');
  assert.ok(existsSync(path.join(vercelOutput, 'static', 'manifest.json')), 'Vercel static output missing');
  assert.ok(existsSync(path.join(vercelOutput, 'static', homeChunk)), 'Vercel static chunks missing');
  assert.ok(existsSync(path.join(vercelOutput, 'static', 'logo.svg')), 'Vercel static public files missing');
  assert.ok(existsSync(path.join(vercelOutput, 'static', 'robots.txt')), 'Vercel static public files missing');
  assert.ok(existsSync(path.join(functionDir, 'index.mjs')), 'Vercel function entry missing');
  assert.ok(existsSync(path.join(functionDir, '.vc-config.json')), 'Vercel function config missing');

  const handlerEntry = await stat(path.join(distDir, 'server', 'handler.js'));
  assert.ok(handlerEntry.size > 100_000, 'handler entry should contain the bundled app');

  const functionEntry = await stat(path.join(functionDir, 'index.mjs'));
  assert.ok(functionEntry.size > 100_000, 'function bundle should contain the app runtime');
});

test('Vercel output routes static files and the SSR function', async () => {
  const config = JSON.parse(await readFile(path.join(vercelOutput, 'config.json'), 'utf8'));
  assert.equal(config.version, 3);
  assert.ok(config.routes.some((route) => route.handle === 'filesystem'), 'filesystem handler missing');
  assert.deepEqual(config.routes.at(-1), { src: '/(.*)', dest: '/index' });

  const immutable = config.routes.filter((route) => route.headers?.['cache-control']?.includes('immutable'));
  assert.ok(immutable.some((route) => route.src === '/chunks/(.*)'), 'chunk cache headers missing');
  assert.ok(immutable.some((route) => route.src === '/assets/(.*)'), 'asset cache headers missing');

  const functionConfig = JSON.parse(await readFile(path.join(functionDir, '.vc-config.json'), 'utf8'));
  assert.equal(functionConfig.handler, 'index.mjs');
  assert.equal(functionConfig.launcherType, 'Nodejs');
  assert.equal(functionConfig.supportsResponseStreaming, true);
  assert.match(functionConfig.runtime, /^nodejs\d+\.x$/);

  const functionModule = await import(pathToFileURL(path.join(functionDir, 'index.mjs')).href);
  assert.equal(typeof functionModule.default, 'function', 'function entry must default-export a request handler');
});

test('the generated handler entry renders pages', async () => {
  // Static files are served by the hosting layer (Vercel's filesystem phase, or the
  // Node server below), so the platform-neutral handler only answers app routes.
  const { handler } = await import(pathToFileURL(path.join(distDir, 'server', 'handler.js')).href);

  const page = await handler(new Request('http://localhost/'));
  assert.equal(page.status, 200);
  assert.match(page.headers.get('content-type') ?? '', /^text\/html/);
  assert.match(await page.text(), /no React and no Vite/);

  const docs = await handler(new Request('http://localhost/docs/getting-started/installation'));
  assert.equal(docs.status, 200);

  const missing = await handler(new Request('http://localhost/definitely-not-a-route'));
  assert.equal(missing.status, 404);
});

test('npm run start serves the SSR homepage', async () => {
  const { response, body } = await fetchText(`${startBase}/`);
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type') ?? '', /^text\/html/);
  assert.match(body, /<title>Jango: The only web development framework you need<\/title>/);
  assert.match(body, /no React and no Vite/, 'server-rendered hero copy missing');
  assert.match(body, /<script/, 'hydration scripts missing');
  assert.ok(body.length > 10_000, 'homepage should be a full server-rendered document');
});

test('npm run start serves nested routes', async () => {
  const docs = await fetchText(`${startBase}/docs`);
  assert.equal(docs.response.status, 200);
  assert.match(docs.body, /Documentation — Jango/);

  const nested = await fetchText(`${startBase}/docs/getting-started/installation`);
  assert.equal(nested.response.status, 200);
  assert.match(nested.body, /<title>Installation — Jango Docs<\/title>/);
  assert.match(nested.body, /<h1 id="installation">Installation<\/h1>/);
});

test('npm run start serves static assets with cache headers', async () => {
  const manifest = JSON.parse(await readFile(path.join(distDir, 'client', 'manifest.json'), 'utf8'));
  const chunk = await fetch(`${startBase}${manifest.pages['/'].js}`);
  assert.equal(chunk.status, 200);
  assert.match(chunk.headers.get('content-type') ?? '', /javascript/);
  assert.match(chunk.headers.get('cache-control') ?? '', /immutable/);

  const logo = await fetch(`${startBase}/logo.svg`);
  assert.equal(logo.status, 200);
  assert.match(logo.headers.get('content-type') ?? '', /image\/svg\+xml/);
});

test('npm run start serves API routes', async () => {
  const { response, body } = await fetchText(`${startBase}/api/stats`);
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type') ?? '', /application\/json/);
  const stats = JSON.parse(body);
  assert.equal(typeof stats.githubStars, 'number');
  assert.equal(typeof stats.latestRelease, 'string');
});

test('npm run start renders the not-found page for unknown routes', async () => {
  const { response } = await fetchText(`${startBase}/definitely-not-a-route`);
  assert.equal(response.status, 404);
});

test('the Vercel function server-renders pages and API routes', async () => {
  const home = await fetchText(`${functionBase}/`);
  assert.equal(home.response.status, 200);
  assert.match(home.body, /<title>Jango: The only web development framework you need<\/title>/);
  assert.match(home.body, /no React and no Vite/);

  const nested = await fetchText(`${functionBase}/docs/getting-started/installation`);
  assert.equal(nested.response.status, 200);
  assert.match(nested.body, /<title>Installation — Jango Docs<\/title>/);

  const api = await fetchText(`${functionBase}/api/stats`);
  assert.equal(api.response.status, 200);
  assert.match(api.response.headers.get('content-type') ?? '', /application\/json/);
  assert.equal(typeof JSON.parse(api.body).githubStars, 'number');

  const wrongMethod = await fetch(`${functionBase}/api/stats`, {
    method: 'POST',
    headers: { 'content-type': 'text/plain' },
    body: 'hello',
  });
  assert.equal(wrongMethod.status, 405);

  const head = await fetch(`${functionBase}/`, { method: 'HEAD' });
  assert.equal(head.status, 200);

  const missing = await fetchText(`${functionBase}/definitely-not-a-route`);
  assert.equal(missing.response.status, 404);
});
