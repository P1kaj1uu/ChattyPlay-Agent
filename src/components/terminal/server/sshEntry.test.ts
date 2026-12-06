import { test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createHmac } from 'node:crypto';
import { WebSocket } from 'ws';

test('Vercel entry exports an HTTP server and rejects plaintext-origin upgrades', async () => {
  const previous = process.env.JWT_SECRET;
  const previousVercel = process.env.VERCEL;
  process.env.JWT_SECRET = 'entry-test-secret-with-at-least-32-characters';
  const { default: server } = await import('../../../../api/index');
  try {
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('No listen address');
    const response = await fetch(`http://127.0.0.1:${address.port}/api/terminal-ssh`);
    const base = `http://127.0.0.1:${address.port}`;
    const health = await fetch(`${base}/api/health`);
    assert.equal(health.status, 200);
    assert.deepEqual(await health.json(), { status: 'ok' });
    const invalidLogin = await fetch(`${base}/api/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
    assert.equal(invalidLogin.status, 400);
    assert.equal((await invalidLogin.json()).success, false);
    // Vercel terminates HTTPS before forwarding to the Node server.
    process.env.VERCEL = '1';
    const header = Buffer.from(JSON.stringify({ alg: 'HS256' })).toString('base64url');
    const body = Buffer.from(JSON.stringify({ userId: 1, exp: Date.now() + 60000 })).toString('base64url');
    const signature = Buffer.from(createHmac('sha256', process.env.JWT_SECRET!).update(`${header}.${body}`).digest('hex')).toString('base64url');
    const session = await fetch(`${base}/api/terminal/session`, { method: 'POST', headers: { Origin: base.replace('http:', 'https:'), Authorization: `Bearer ${header}.${body}.${signature}` } });
    assert.equal(session.status, 200);
    assert.equal((await session.json()).websocketUrl, base.replace('http:', 'wss:') + '/api/terminal-ssh');
    if (previousVercel === undefined) delete process.env.VERCEL; else process.env.VERCEL = previousVercel;
    assert.equal(response.status, 426);
    assert.deepEqual(await response.json(), { error: 'WebSocket upgrade required' });
    const status = await new Promise<number>((resolve, reject) => {
      const ws = new WebSocket(`ws://127.0.0.1:${address.port}/api/terminal-ssh`, { origin: 'http://untrusted.test' });
      ws.on('error', () => {});
      ws.on('open', () => { ws.terminate(); reject(new Error('Plaintext origin accepted')); });
      ws.on('unexpected-response', (_request, result) => { result.resume(); ws.terminate(); resolve(result.statusCode || 0); });
    });
    assert.equal(status, 403);
  } finally {
    if (previousVercel === undefined) delete process.env.VERCEL; else process.env.VERCEL = previousVercel;
    if (previous === undefined) delete process.env.JWT_SECRET; else process.env.JWT_SECRET = previous;
    await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
});
