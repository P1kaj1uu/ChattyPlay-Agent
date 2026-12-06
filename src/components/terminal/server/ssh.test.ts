import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createHash, createHmac, randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { WebSocket } from 'ws';
import { createSshServer } from './sshServer';
import { signSshTicket } from './sshSecurity';
import { createTerminalRoutes } from '../../../services/terminalApi';

const secret = 'test-ssh-secret-with-32-random-characters', origin = 'https://app.test';
test('Vercel SSH API signs tickets without receiving SSH secrets or allocating sandboxes', async () => {
  const previous = { ...process.env };
  Object.assign(process.env, { JWT_SECRET: secret });
  const header = Buffer.from(JSON.stringify({ alg: 'HS256' })).toString('base64url');
  const body = Buffer.from(JSON.stringify({ userId: 1, exp: Date.now() + 60000 })).toString('base64url');
  const sig = Buffer.from(createHmac('sha256', secret).update(`${header}.${body}`).digest('hex')).toString('base64url');
  const app = createTerminalRoutes();
  try {
    assert.equal((await app.request(origin + '/session', { method: 'POST' })).status, 401);
    const response = await app.request(origin + '/session', { method: 'POST', headers: { Authorization: `Bearer ${header}.${body}.${sig}`, Origin: origin } });
    assert.equal(response.status, 200);
    const value = await response.json();
    assert.equal(value.websocketUrl, 'wss://app.test/api/terminal-ssh');
    assert.ok(value.ticket);
    assert.deepEqual(Object.keys(value).sort(), ['httpCapability', 'ticket', 'websocketUrl']);
    process.env.JWT_SECRET = 'weak';
    assert.equal((await app.request(origin + '/session', { method: 'POST' })).status, 503);
  } finally {
    for (const key of Object.keys(process.env)) if (!(key in previous)) delete process.env[key];
    Object.assign(process.env, previous);
  }
});

test('real SSH gateway: password, private key, host fingerprint, replay rejection, UTF-8, resize and cleanup', { timeout: 25000 }, async () => {
  // Test the exact vendored runtime deployed with the Vercel endpoint.
  const { Server, Client, utils } = createRequire(import.meta.url)('./vendor/ssh2.cjs');
  const hostKeys = utils.generateKeyPairSync('ed25519');
  const userKeys = utils.generateKeyPairSync('ed25519');
  const publicKey = utils.parseKey(userKeys.public);
  const fingerprint = 'SHA256:' + createHash('sha256').update(utils.parseKey(hostKeys.public).getPublicSSH()).digest('base64').replace(/=+$/, '');
  const peers = new Set<{ end: () => void }>();
  let authenticated = 0, resized = false;
  const sshServer = new Server({ hostKeys: [hostKeys.private] }, (client: any) => {
    peers.add(client); client.on('error', () => {}); client.on('close', () => peers.delete(client));
    client.on('authentication', (ctx: any) => {
      if (ctx.username !== 'test') return ctx.reject();
      if (ctx.method === 'password' && ctx.password === 'correct') return ctx.accept();
      if (ctx.method === 'publickey' && ctx.key.data.equals(publicKey.getPublicSSH()) && (!ctx.signature || publicKey.verify(ctx.blob, ctx.signature, ctx.hashAlgo))) return ctx.accept();
      ctx.reject();
    });
    client.on('ready', () => {
      authenticated++;
      client.on('session', (accept: any) => {
        const session = accept();
        session.on('pty', (accept: any) => accept());
        session.on('window-change', (accept: any, _reject: any, info: any) => { resized = info.rows === 35 && info.cols === 100; accept?.(); });
        session.on('shell', (accept: any) => {
          const stream = accept();
          const utf = Buffer.from('中文\n'); stream.write(utf.subarray(0, 1)); stream.write(utf.subarray(1));
          stream.on('data', (data: Buffer) => {
            if (data.includes(3)) stream.write('INTERRUPTED\n');
            if (data.toString().includes('exit')) { stream.exit(7); stream.end(); }
          });
        });
      });
    });
  });
  sshServer.listen(0, '127.0.0.1'); await once(sshServer, 'listening');
  const port = sshServer.address().port;
  const gateway = createSshServer({ secret, origins: [origin], allowedHosts: [`127.0.0.1:${port}`], paths: ["/api/terminal-ssh"], maxDurationMs: 3000, createClient: () => new Client() });
  gateway.server.listen(0, '127.0.0.1'); await once(gateway.server, 'listening');
  const address = gateway.server.address(); if (!address || typeof address === 'string') throw new Error('Missing gateway address');
  const ticket = () => signSshTicket({ user: 1, origin, nonce: randomUUID(), expires: Date.now() + 60000 }, secret);
  const sockets: WebSocket[] = [];
  async function connect(credentials: object, bearer = ticket()) {
    const ws = new WebSocket(`ws://127.0.0.1:${address && typeof address !== 'string' ? address.port : 0}/api/terminal-ssh`, { origin }); sockets.push(ws);
    const messages: any[] = [];
    ws.on('message', raw => {
      const message = JSON.parse(raw.toString()); messages.push(message);
      if (message.type === 'hostKey') {
        const expected = (credentials as { fingerprint?: string }).fingerprint || fingerprint;
        ws.send(JSON.stringify({ type: 'hostKeyResponse', fingerprint: message.fingerprint, accepted: message.fingerprint === expected }));
      }
    });
    await once(ws, 'open');
    ws.send(JSON.stringify({ type: 'connect', ticket: bearer, ssh: { host: '127.0.0.1', port, username: 'test', ...Object.fromEntries(Object.entries(credentials).filter(([key]) => key !== 'fingerprint')) } }));
    const until = async (check: () => boolean) => { for (let i = 0; i < 300; i++) { if (check()) return; await new Promise(r => setTimeout(r, 10)); } assert.fail(JSON.stringify(messages)); };
    await until(() => messages.some(m => m.type === 'ready' || m.type === 'error'));
    return { ws, messages, until };
  }
  try {
    const onceTicket = ticket();
    const password = await connect({ auth: 'password', password: 'correct' }, onceTicket);
    assert.ok(password.messages.some(m => m.type === 'ready'));
    password.ws.send(JSON.stringify({ type: 'resize', rows: 35, cols: 100 }));
    password.ws.send(JSON.stringify({ type: 'input', data: '\u0003' }));
    await password.until(() => resized && password.messages.some(m => m.data?.includes('INTERRUPTED')));
    assert.ok(password.messages.filter(m => m.type === 'output').map(m => m.data).join('').includes('中文'));
    password.ws.send(JSON.stringify({ type: 'input', data: 'exit\n' }));
    await password.until(() => password.messages.some(m => m.type === 'exit'));
    assert.equal(password.messages.find(m => m.type === 'exit').code, 7);
    const replay = await connect({ auth: 'password', password: 'correct' }, onceTicket);
    assert.equal(replay.messages[0].key, 'terminal.loginRequired');
    const denied = await connect({ auth: 'password', password: 'correct', host: 'other.test' });
    assert.equal(denied.messages[0].key, 'terminal.sshHostDenied');
    const mismatch = await connect({ auth: 'password', password: 'correct', fingerprint: 'SHA256:' + 'A'.repeat(43) });
    assert.equal(mismatch.messages.find(m => m.type === 'error').key, 'terminal.sshFingerprintMismatch');
    const badPassword = await connect({ auth: 'password', password: 'incorrect' });
    assert.equal(badPassword.messages.find(m => m.type === 'error').key, 'terminal.sshAuthFailed');
    const key = await connect({ auth: 'privateKey', privateKey: userKeys.private });
    assert.ok(key.messages.some(m => m.type === 'ready'));
    await key.until(() => key.messages.some(m => m.key === 'terminal.sshSessionExpired'));
    await key.until(() => peers.size === 0);
    assert.equal(authenticated, 2);
  } finally {
    for (const ws of sockets) ws.terminate();
    gateway.close();
    for (const peer of peers) peer.end();
    await new Promise<void>(resolve => sshServer.close(resolve));
  }
});
