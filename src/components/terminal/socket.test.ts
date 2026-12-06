import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ResilientTerminalSocket } from './socket';

test('failed WebSocket handshake falls back to HTTPS and batches input without replaying login credentials', { timeout: 5000 }, async () => {
  const native = globalThis.WebSocket, fetcher = globalThis.fetch;
  const requests: { path: string; body: any }[] = [];
  let controller: ReadableStreamDefaultController<Uint8Array>;
  class FailingWebSocket {
    onopen?: () => void; onerror?: () => void; onclose?: () => void;
    constructor() { setTimeout(() => this.onerror?.(), 0); }
    close() { this.onclose?.(); }
    send() { assert.fail('A failed WebSocket must not send input'); }
  }
  globalThis.WebSocket = FailingWebSocket as unknown as typeof WebSocket;
  globalThis.fetch = async (path, init) => {
    requests.push({ path: String(path), body: JSON.parse(String(init?.body)) });
    if (String(path).endsWith('/stream')) {
      const stream = new ReadableStream<Uint8Array>({ start: value => { controller = value; controller.enqueue(new TextEncoder().encode('{"type":"ready"}\n')); } });
      init?.signal?.addEventListener('abort', () => { try { controller.close(); } catch {} });
      return new Response(stream);
    }
    return new Response('{"ok":true}', { headers: { 'Content-Type': 'application/json' } });
  };
  const socket = new ResilientTerminalSocket({ websocketUrl: 'wss://app.test/api/terminal-ssh', httpCapability: 'signed-capability', platform: 'ssh', shellName: 'ssh', release: () => {}, authenticate: { type: 'connect', ticket: 'login-ticket', ssh: { host: 'server.test', port: 22, username: 'test', auth: 'password', password: 'login-password' } } });
  try {
    const messages: any[] = [];
    socket.onmessage = event => messages.push(JSON.parse(event.data));
    socket.onopen = () => socket.send(JSON.stringify({ type: 'connect', password: 'do-not-queue-this' }));
    for (let i = 0; i < 100 && socket.readyState !== 1; i++) await new Promise(resolve => setTimeout(resolve, 10));
    assert.equal(socket.readyState, 1);
    assert.ok(messages.some(message => message.key === 'terminal.sshHttpFallback'));
    assert.ok(messages.some(message => message.type === 'ready'));
    socket.send('{"type":"input","data":"a"}');
    socket.send('{"type":"input","data":"b"}');
    for (let i = 0; i < 100 && requests.length < 2; i++) await new Promise(resolve => setTimeout(resolve, 10));
    assert.equal(requests[0].path, '/api/terminal/stream');
    assert.equal(requests[0].body.authenticate.ssh.password, 'login-password');
    assert.equal(requests[1].path, '/api/terminal/input');
    assert.deepEqual(requests[1].body.messages.map((value: string) => JSON.parse(value).data), ['a', 'b']);
    assert.equal(JSON.stringify(requests[1]).includes('password'), false);
    socket.close(); assert.equal(socket.readyState, 3);
  } finally { socket.close(); globalThis.WebSocket = native; globalThis.fetch = fetcher; }
});
