import { createServer, type IncomingMessage, type RequestListener } from 'node:http';
import { createHash } from 'node:crypto';
import { EventEmitter } from 'node:events';
import type { Duplex } from 'node:stream';
import { StringDecoder } from 'node:string_decoder';
import { WebSocketServer, WebSocket } from 'ws';
import { readSshTicket } from './sshSecurity.js';
import { parseMessage } from './protocol.js';

export interface SshSocket extends EventEmitter {
  readyState: number; bufferedAmount: number;
  send(data: string): void; close(): void; terminate(): void; ping(): void; pause(): void; resume(): void;
}
export interface SshChannel extends Duplex { setWindow(rows: number, cols: number, height: number, width: number): void; stderr: Duplex }
export interface SshClient extends EventEmitter {
  connect(options: Record<string, unknown>): void;
  shell(options: object, callback: (error: Error | undefined, channel: SshChannel) => void): void;
  end(): void;
  destroy(): void;
}
export function createSshServer(options: { secret: string; requestListener?: RequestListener; origins?: string[]; paths?: string[]; allowOrigin?: (origin: string, request: IncomingMessage) => boolean; allowedHosts?: string[]; resolveTarget?: (host: string) => Promise<string>; maxDurationMs?: number; createClient: () => SshClient; maxSessions?: number; maxPerUser?: number }) {
  if (options.secret.length < 32) throw new Error('Configure a strong JWT_SECRET');
  const max = options.maxSessions || 100, perUser = options.maxPerUser || 10;
  const used = new Map<string, number>(), users = new Map<number, number>();
  let activeConnections = 0;
  const server = createServer(options.requestListener || ((_req, res) => { res.writeHead(426, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(JSON.stringify({ error: 'WebSocket upgrade required' })); }));
  const wss = new WebSocketServer({ noServer: true, maxPayload: 70000 });
  server.on('upgrade', (req, socket, head) => {
    if (!(options.paths || ['/terminal']).includes((req.url || '').split('?')[0]) || !(options.allowOrigin?.(req.headers.origin || '', req) ?? options.origins?.includes(req.headers.origin || '')) || wss.clients.size >= max) {
      socket.write('HTTP/1.1 403 Forbidden\r\n\r\n'); socket.destroy(); return;
    }
    wss.handleUpgrade(req, socket, head, ws => wss.emit('connection', ws, req.headers.origin));
  });
  const connect = (ws: SshSocket, origin: string) => {
    if (activeConnections >= max) { ws.send(JSON.stringify({ type: 'error', key: 'terminal.sshLimit' })); ws.close(); return; }
    activeConnections++;
    let client: SshClient | undefined, channel: SshChannel | undefined, user: number | undefined;
    let initialized = false, fingerprintMismatch = false, alive = true;
    let cols = 80, rows = 24;
    let pendingHost: { fingerprint: string; verify: (accepted: boolean) => void; timer: ReturnType<typeof setTimeout> } | undefined;
    const send = (value: object) => { if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(value)); };
    const fail = (key: string) => { send({ type: 'error', key }); ws.close(); };
    const timeout = setTimeout(() => fail('terminal.sshFailed'), 10000);
    const duration = setTimeout(() => fail('terminal.sshSessionExpired'), options.maxDurationMs || 285000);
    let pong = true;
    ws.on('pong', () => { pong = true; });
    const heartbeat = setInterval(() => { if (!pong) { ws.terminate(); return; } pong = false; ws.ping(); }, 30000);
    const drain = setInterval(() => { if (ws.bufferedAmount < 65536) { channel?.resume(); channel?.stderr.resume(); } }, 50);
    ws.on('message', async raw => {
      if (initialized) {
        if (pendingHost) {
          let response;
          try { response = JSON.parse(raw.toString()); } catch { return; }
          if (response.type === 'hostKeyResponse') {
            const pending = pendingHost; pendingHost = undefined; clearTimeout(pending.timer);
            const accepted = response.accepted === true && response.fingerprint === pending.fingerprint;
            fingerprintMismatch = !accepted;
            pending.verify(accepted);
          }
          return;
        }
        const message = parseMessage(raw.toString());
        if (message?.type === 'input' && channel && !channel.write(message.data)) { ws.pause(); channel.once('drain', () => { if (ws.readyState === WebSocket.OPEN) ws.resume(); }); }
        if (message?.type === 'resize') { cols = message.cols; rows = message.rows; channel?.setWindow(rows, cols, 0, 0); }
        return;
      }
      initialized = true; clearTimeout(timeout);
      let data;
      try { data = JSON.parse(raw.toString()); } catch { fail('terminal.sshFailed'); return; }
      const ticket = typeof data.ticket === 'string' ? readSshTicket(data.ticket, options.secret, origin) : null;
      for (const [nonce, expiry] of used) if (expiry < Date.now()) used.delete(nonce);
      if (data.type !== 'connect' || !ticket || used.has(ticket.nonce)) { fail('terminal.loginRequired'); return; }
      used.set(ticket.nonce, ticket.expires);
      const ssh = data.ssh;
      if (!ssh || typeof ssh.host !== 'string' || !/^[a-zA-Z0-9.:-]{1,253}$/.test(ssh.host) || !Number.isInteger(ssh.port) || ssh.port < 1 || ssh.port > 65535 || typeof ssh.username !== 'string' || !ssh.username.length || ssh.username.length > 128) { fail('terminal.sshInvalid'); return; }
      if (options.allowedHosts && !options.allowedHosts.includes(`${ssh.host.toLowerCase()}:${ssh.port}`)) { fail('terminal.sshHostDenied'); return; }
      if ((users.get(ticket.user) || 0) >= perUser) { fail('terminal.sshLimit'); return; }
      if (ssh.auth === 'password' ? typeof ssh.password !== 'string' || ssh.password.length > 4096 : ssh.auth !== 'privateKey' || typeof ssh.privateKey !== 'string' || ssh.privateKey.length > 32768 || (ssh.passphrase !== undefined && (typeof ssh.passphrase !== 'string' || ssh.passphrase.length > 4096))) { fail('terminal.sshInvalid'); return; }
      const uid = Number(ticket.user); user = uid; users.set(uid, (users.get(uid) || 0) + 1);
      try {
        const address = options.resolveTarget ? await options.resolveTarget(ssh.host) : ssh.host;
        if (!alive) return;
        client = options.createClient();
        client.on('ready', () => {
          if (!alive) return;
          client!.shell({ term: 'xterm-256color', cols, rows }, (error, stream) => {
            if (!alive) { stream?.destroy(); return; }
            if (error) { fail('terminal.sshFailed'); return; }
            channel = stream;
            let exitCode = 0;
            stream.on('exit', (code: number) => { if (Number.isInteger(code)) exitCode = code; });
            const out = new StringDecoder('utf8'), err = new StringDecoder('utf8');
            const output = (text: string) => { if (text) send({ type: 'output', data: text }); if (ws.bufferedAmount > 1048576) { stream.pause(); stream.stderr.pause(); } };
            stream.on('data', chunk => output(out.write(chunk)));
            stream.stderr.on('data', chunk => output(err.write(chunk)));
            stream.on('error', () => fail('terminal.sshFailed'));
            stream.on('close', () => { output(out.end()); output(err.end()); send({ type: 'exit', code: exitCode }); ws.close(); });
            send({ type: 'ready' });
          });
        });
        client.on('error', (error: { level?: string }) => fail(fingerprintMismatch ? 'terminal.sshFingerprintMismatch' : error.level === 'client-authentication' ? 'terminal.sshAuthFailed' : 'terminal.sshFailed'));
        client.on('close', () => ws.close());
        client.connect({ host: address, port: ssh.port, username: ssh.username, ...(ssh.auth === 'password' ? { password: ssh.password } : { privateKey: ssh.privateKey, passphrase: ssh.passphrase }), readyTimeout: 90000, keepaliveInterval: 15000, keepaliveCountMax: 3,
          hostVerifier: (key: Buffer, verify: (accepted: boolean) => void) => {
            if (!alive) { verify(false); return; }
            const fingerprint = 'SHA256:' + createHash('sha256').update(key).digest('base64').replace(/=+$/, '');
            const timer = setTimeout(() => {
              const pending = pendingHost; pendingHost = undefined;
              if (pending) { fingerprintMismatch = true; pending.verify(false); }
            }, 60000);
            pendingHost = { fingerprint, verify, timer };
            send({ type: 'hostKey', fingerprint });
          },
        });
      } catch (error) { fail(error instanceof Error && error.message === 'terminal.sshHostDenied' ? error.message : 'terminal.sshFailed'); }
    });
    ws.on('error', () => ws.close());
    ws.on('close', () => {
      activeConnections--;
      alive = false; clearTimeout(timeout); clearTimeout(duration); clearInterval(heartbeat); clearInterval(drain);
      if (pendingHost) { clearTimeout(pendingHost.timer); pendingHost.verify(false); pendingHost = undefined; }
      channel?.destroy(); client?.destroy();
      if (user !== undefined) { const count = (users.get(user) || 1) - 1; if (count) users.set(user, count); else users.delete(user); }
    });
  };
  wss.on('connection', connect);
  return { server, connect, close: () => { for (const ws of wss.clients) ws.terminate(); wss.close(); server.close(); } };
}
