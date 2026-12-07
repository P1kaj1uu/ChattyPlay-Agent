import { bodyLimit } from 'hono/body-limit';
import type { SshSocket } from '../components/terminal/server/sshServer.js';
import { HttpSshSocket, createSshInputQueue } from '../components/terminal/server/httpTransport.js';
import { readSshTicket, readHttpSshCapability, signHttpSshCapability } from '../components/terminal/server/sshSecurity.js';
import { Hono } from 'hono';
import { randomUUID } from 'node:crypto';
import { terminalUser, signSshTicket, sshSigningSecret } from '../components/terminal/server/sshSecurity.js';

export function createTerminalRoutes(options: { connect?: (socket: SshSocket, origin: string) => void; fetcher?: typeof fetch } = {}) {
  const app = new Hono();
  const queue = createSshInputQueue(options.fetcher);
  app.use('*', bodyLimit({ maxSize: 300000 }));
  const originOf = (url: string) => new URL(url).origin;
  const capability = (value: unknown, origin: string) => {
    const jwt = process.env.JWT_SECRET || '';
    return jwt.length >= 32 && typeof value === 'string' ? readHttpSshCapability(value, sshSigningSecret(jwt), origin) : null;
  };
  app.post('/session', c => {
    c.header('Cache-Control', 'no-store');
    const jwt = process.env.JWT_SECRET || '';
    if (jwt.length < 32) return c.json({ error: 'terminal.sshNotConfigured' }, 503);
    const secret = sshSigningSecret(jwt);
    const origin = new URL(c.req.url).origin;
    if (c.req.header('Origin') && c.req.header('Origin') !== origin) return c.json({ error: 'terminal.loginRequired' }, 403);
    const user = terminalUser((c.req.header('Authorization') || '').replace(/^Bearer /, ''), jwt);
    if (!user) return c.json({ error: 'terminal.loginRequired' }, 401);
    return c.json({ httpCapability: signHttpSshCapability({ id: randomUUID(), user, origin, expires: Date.now() + 300000 }, secret), websocketUrl: origin.replace(/^http/, 'ws') + '/api/terminal-ssh', ticket: signSshTicket({ user, origin, nonce: randomUUID(), expires: Date.now() + 60000 }, secret) });
  });
  app.post('/input', async c => {
    c.header('Cache-Control', 'no-store');
    const body = await c.req.json().catch(() => null);
    const origin = originOf(c.req.url);
    const allowed = capability(body?.capability, origin);
    if (!allowed || (c.req.header('Origin') && c.req.header('Origin') !== origin)) return c.json({ error: 'terminal.loginRequired' }, 401);
    if (!Array.isArray(body.messages) || !body.messages.length || body.messages.length > 64 || !body.messages.every((message: unknown) => {
      if (typeof message !== 'string' || message.length > 70000) return false;
      try { return ['input', 'resize', 'hostKeyResponse'].includes(JSON.parse(message).type); } catch { return false; }
    })) return c.json({ error: 'terminal.sshInvalid' }, 400);
    try {
      if (!await queue.push(allowed.id, body.messages)) return c.json({ error: 'terminal.sshHttpUnavailable' }, 429);
      return c.json({ ok: true });
    } catch (error) { return c.json({ error: error instanceof Error && error.message === 'terminal.sshHttpNotConfigured' ? error.message : 'terminal.sshHttpUnavailable' }, 503); }
  });
  app.post('/stream', async c => {
    c.header('Cache-Control', 'no-store, no-transform');
    const body = await c.req.json().catch(() => null);
    const origin = originOf(c.req.url);
    const allowed = capability(body?.capability, origin);
    if (!allowed || (c.req.header('Origin') && c.req.header('Origin') !== origin)) return c.json({ error: 'terminal.loginRequired' }, 401);
    if (!options.connect || !process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) return c.json({ error: 'terminal.sshHttpNotConfigured' }, 503);
    const auth = body.authenticate;
    const jwt = process.env.JWT_SECRET || '';
    // Verify before opening the output stream or consuming the input queue.
    const ticket = typeof auth?.ticket === 'string' ? readSshTicket(auth.ticket, sshSigningSecret(jwt), origin) : null;
    if (auth?.type !== 'connect' || !ticket || ticket.user !== allowed.user) return c.json({ error: 'terminal.loginRequired' }, 401);
    try {
      if (!await queue.start(allowed.id)) return c.json({ error: 'terminal.sshHttpUnavailable' }, 409);
    } catch { return c.json({ error: 'terminal.sshHttpUnavailable' }, 503); }
    const socket = new HttpSshSocket();
    const controller = new AbortController();
    const onAbort = () => socket.close();
    c.req.raw.signal.addEventListener('abort', onAbort, { once: true });
    socket.once('close', () => {
      controller.abort(); c.req.raw.signal.removeEventListener('abort', onAbort);
      void queue.clear(allowed.id).catch(() => {});
    });
    // Flush immediately; authentication and shell output follow as NDJSON messages.
    socket.send(JSON.stringify({ type: 'transportReady' }));
    options.connect(socket, origin);
    socket.emit('message', JSON.stringify(auth));
    let subscribed = false, generation = 0;
    let wake: (() => void) | undefined;
    void queue.watch(allowed.id, controller.signal, available => {
      subscribed = available; generation++; wake?.();
    });
    void (async () => {
      try {
        while (!controller.signal.aborted) {
          const observed = generation;
          const messages = await queue.take(allowed.id, controller.signal);
          for (const message of messages) if (socket.readyState === 1) socket.emit('message', message);
          if (messages.length === 64 || generation !== observed) continue;
          await new Promise<void>(resolve => {
            const stop = () => { clearTimeout(timer); wake = undefined; controller.signal.removeEventListener('abort', stop); resolve(); };
            const timer = setTimeout(stop, subscribed ? 5000 : 100);
            wake = stop;
            controller.signal.addEventListener('abort', stop, { once: true });
            if (controller.signal.aborted) stop();
          });
        }
      } catch {
        if (!controller.signal.aborted) { socket.send(JSON.stringify({ type: 'error', key: 'terminal.sshHttpUnavailable' })); socket.close(); }
      }
    })();
    if (c.req.raw.signal.aborted) socket.close();
    return c.body(socket.stream, 200, { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'X-Accel-Buffering': 'no', 'Content-Encoding': 'identity' });
  });
  return app;
}
