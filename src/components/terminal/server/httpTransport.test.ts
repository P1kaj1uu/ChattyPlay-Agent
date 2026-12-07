import { createServer } from 'node:http';
import { getRequestListener } from '@hono/node-server';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createHash, createHmac } from 'node:crypto';
import { once } from 'node:events';
import { createTerminalRoutes } from '../../../services/terminalApi';
import { createSshServer } from './sshServer';
import { sshSigningSecret } from './sshSecurity';

const origin = 'https://app.test', jwt = 'http-terminal-test-secret-with-32-characters';
function loginToken() {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256' })).toString('base64url');
  const body = Buffer.from(JSON.stringify({ userId: 1, exp: Date.now() + 60000 })).toString('base64url');
  const signature = Buffer.from(createHmac('sha256', jwt).update(`${header}.${body}`).digest('hex')).toString('base64url');
  return `${header}.${body}.${signature}`;
}

for (const notificationsEnabled of [true, false]) test(`HTTPS real SSH: ordered input, credentials isolated, notifications ${notificationsEnabled ? 'enabled' : 'unavailable'}`, { timeout: 20000 }, async () => {
  const previous = { ...process.env };
  Object.assign(process.env, { JWT_SECRET: jwt, UPSTASH_REDIS_REST_URL: 'https://redis.test', UPSTASH_REDIS_REST_TOKEN: 'test-redis-token' });
  const { Server, Client, utils } = createRequire(import.meta.url)('./vendor/ssh2.cjs');
  const keys = utils.generateKeyPairSync('ed25519');
  const fingerprint = 'SHA256:' + createHash('sha256').update(utils.parseKey(keys.public).getPublicSSH()).digest('base64').replace(/=+$/, '');
  let dimensions = '', input = '', closed = false;
  const peers = new Set<{ end: () => void }>();
  const ssh = new Server({ hostKeys: [keys.private] }, (client: any) => {
    peers.add(client); client.on('error', () => {}); client.on('close', () => { peers.delete(client); closed = true; });
    client.on('authentication', (ctx: any) => ctx.method === 'password' && ctx.username === 'test' && ctx.password === 'fixture-ssh-password' ? ctx.accept() : ctx.reject());
    client.on('ready', () => client.on('session', (accept: any) => {
      const session = accept(); session.on('pty', (accept: any) => accept());
      session.on('window-change', (accept: any, _reject: any, info: any) => { dimensions = `${info.rows} ${info.cols}`; accept?.(); });
      session.on('shell', (accept: any) => {
        const stream = accept(); stream.write('真实中文 Shell\n');
        stream.on('data', (data: Buffer) => {
          input += data.toString();
          if (data.includes(3)) stream.write('INTERRUPTED\n');
          if (input.includes('exit')) { stream.exit(7); stream.end(); }
        });
      });
    }));
  });
  ssh.listen(0, '127.0.0.1'); await once(ssh, 'listening');
  const bridge = createSshServer({ secret: sshSigningSecret(jwt), origins: [origin], allowedHosts: [`127.0.0.1:${ssh.address().port}`], createClient: () => new Client() });
  const queues = new Map<string, string[]>(), active = new Set<string>(), used = new Set<string>();
  const redisCalls: unknown[] = [];
  let subscriber: ReadableStreamDefaultController<Uint8Array> | undefined;
  let notifications = 0;
  const fetcher: typeof fetch = async (url, init) => {
    if (String(url).includes('/subscribe/')) {
      if (!notificationsEnabled) return new Response('Subscriptions unavailable', { status: 503 });
      const stream = new ReadableStream<Uint8Array>({ start(controller) {
        subscriber = controller;
        controller.enqueue(new TextEncoder().encode('data: subscribe,channel,1\r\n\r\n'));
      } });
      init?.signal?.addEventListener('abort', () => { try { subscriber?.close(); } catch {} });
      return new Response(stream, { headers: { 'Content-Type': 'text/event-stream' } });
    }
    const cmd = JSON.parse(String(init?.body)); redisCalls.push(cmd); let result: unknown;
    if (cmd[0] === 'EVAL') {
      const key = cmd[3];
      if (cmd[1].includes(":used")) { result = used.has(key) ? 0 : 1; used.add(key); if (result) active.add(key); }
      else {
        result = active.has(key) ? 1 : 0;
        if (result) {
          queues.set(key, [...(queues.get(key) || []), ...cmd.slice(4)]);
          assert.ok(cmd[1].includes("redis.call('PUBLISH'"));
          subscriber?.enqueue(new TextEncoder().encode('data: mess'));
          subscriber?.enqueue(new TextEncoder().encode('age,channel,1\n\n'));
          notifications++;
        }
      }
    } else if (cmd[0] === 'LPOP') { const queue = queues.get(cmd[1]) || []; result = queue.splice(0, Number(cmd[2])); }
    else if (cmd[0] === 'DEL') { for (const key of cmd.slice(1)) { queues.delete(key); active.delete(key.replace(/:active$/, '')); } result = 1; }
    return new Response(JSON.stringify({ result }), { headers: { 'Content-Type': 'application/json' } });
  };
  const app = createTerminalRoutes({ connect: bridge.connect, fetcher });
  const listener = getRequestListener(app.fetch);
  const http = createServer((request, response) => { request.url = origin + request.url; void listener(request, response); });
  http.listen(0, '127.0.0.1'); await once(http, 'listening');
  const httpAddress = http.address();
  if (!httpAddress || typeof httpAddress === 'string') throw new Error('Missing HTTP test address');
  const post = (path: string, value: unknown, headers: Record<string, string> = {}) => fetch(`http://127.0.0.1:${httpAddress.port}` + path, { method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(value) });
  let reader: ReadableStreamDefaultReader<Uint8Array> | undefined;
  try {
    const sessionResponse = await post('/session', {}, { Authorization: `Bearer ${loginToken()}` });
    const session = await sessionResponse.json();
    const auth = { type: 'connect', ticket: session.ticket, ssh: { host: '127.0.0.1', port: ssh.address().port, username: 'test', auth: 'password', password: 'fixture-ssh-password' } };
    const response = await post('/stream', { capability: session.httpCapability, authenticate: auth });
    assert.equal(response.status, 200);
    assert.match(response.headers.get('Content-Type')!, /application\/x-ndjson/);
    reader = response.body!.getReader();
    const messages: any[] = [];
    const consume = (async () => {
      const decoder = new TextDecoder(); let text = '';
      while (true) {
        const next = await reader!.read(); if (next.done) break;
        text += decoder.decode(next.value, { stream: true });
        let end: number;
        while ((end = text.indexOf('\n')) >= 0) { const line = text.slice(0, end); text = text.slice(end + 1); if (line) messages.push(JSON.parse(line)); }
      }
    })();
    const until = async (check: () => boolean) => { for (let i = 0; i < 300; i++) { if (check()) return; await new Promise(r => setTimeout(r, 20)); } assert.fail(JSON.stringify(messages)); };
    await until(() => messages.some(m => m.type === 'hostKey'));
    assert.equal(messages.find(m => m.type === 'hostKey').fingerprint, fingerprint);
    const send = (messages: object[]) => post('/input', { capability: session.httpCapability, messages: messages.map(m => JSON.stringify(m)) });
    assert.equal((await send([{ type: 'hostKeyResponse', fingerprint, accepted: true }])).status, 200);
    await until(() => messages.some(m => m.type === 'ready'));
    await send([{ type: 'resize', rows: 35, cols: 100 }, { type: 'input', data: 'first\n' }, { type: 'input', data: '\u0003' }]);
    await until(() => dimensions === '35 100' && messages.some(m => m.data?.includes('INTERRUPTED')));
    assert.ok(messages.some(m => m.data?.includes('真实中文')));
    await send([{ type: 'input', data: 'exit\n' }]);
    await consume;
    assert.equal(messages.find(m => m.type === 'exit').code, 7);
    assert.equal(input, 'first\n\u0003exit\n');
    assert.ok(notifications >= 3);
    if (notificationsEnabled) assert.ok(subscriber, 'input wakes the SSH stream without waiting for a polling interval');
    await until(() => closed && active.size === 0);
    assert.equal(JSON.stringify(redisCalls).includes('fixture-ssh-password'), false);
    assert.equal(JSON.stringify(redisCalls).includes(session.ticket), false);
    assert.equal((await post('/input', { capability: 'invalid', messages: ['{}'] })).status, 401);
    assert.equal((await post('/stream', { capability: session.httpCapability, authenticate: auth })).status, 409);
  } finally {
    await reader?.cancel().catch(() => {}); bridge.close();
    for (const peer of peers) peer.end();
    await new Promise<void>(resolve => ssh.close(resolve));
    http.closeAllConnections(); await new Promise<void>(resolve => http.close(() => resolve()));
    for (const key of Object.keys(process.env)) if (!(key in previous)) delete process.env[key]; Object.assign(process.env, previous);
  }
});
