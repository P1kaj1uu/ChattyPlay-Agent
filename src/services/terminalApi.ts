import { Hono } from 'hono';
import { randomUUID } from 'node:crypto';
import { terminalUser, signSshTicket, sshSigningSecret } from '../components/terminal/server/sshSecurity.js';

export function createTerminalRoutes() {
  const app = new Hono();
  app.post('/session', c => {
    c.header('Cache-Control', 'no-store');
    const jwt = process.env.JWT_SECRET || '';
    if (jwt.length < 32) return c.json({ error: 'terminal.sshNotConfigured' }, 503);
    const secret = sshSigningSecret(jwt);
    const origin = new URL(c.req.url).origin;
    if (c.req.header('Origin') && c.req.header('Origin') !== origin) return c.json({ error: 'terminal.loginRequired' }, 403);
    const user = terminalUser((c.req.header('Authorization') || '').replace(/^Bearer /, ''), jwt);
    if (!user) return c.json({ error: 'terminal.loginRequired' }, 401);
    return c.json({ websocketUrl: origin.replace(/^http/, 'ws') + '/api/terminal-ssh', ticket: signSshTicket({ user, origin, nonce: randomUUID(), expires: Date.now() + 60000 }, secret) });
  });
  return app;
}
