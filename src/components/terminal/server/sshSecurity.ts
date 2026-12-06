import { createHmac, timingSafeEqual } from 'node:crypto';
export function terminalUser(token: string, secret: string): number | null {
  try {
    const [header, body, sig, extra] = token.split('.');
    if (extra || JSON.parse(Buffer.from(header, 'base64url').toString()).alg !== 'HS256') return null;
    const expected = Buffer.from(createHmac('sha256', secret).update(`${header}.${body}`).digest('hex')).toString('base64url');
    if (sig?.length !== expected.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
    const p = JSON.parse(Buffer.from(body, 'base64url').toString());
    return Number.isSafeInteger(p.userId) && p.userId > 0 && Number.isFinite(p.exp) && p.exp > Date.now() ? p.userId : null;
  } catch { return null; }
}
export function signSshTicket(value: { user: number; origin: string; nonce: string; expires: number }, secret: string) {
  const body = Buffer.from(JSON.stringify(value)).toString('base64url');
  return `${body}.${createHmac('sha256', secret).update(body).digest('base64url')}`;
}
export function readSshTicket(ticket: string, secret: string, origin: string) {
  try {
    const [body, signature, extra] = ticket.split('.');
    const expected = createHmac('sha256', secret).update(body).digest('base64url');
    if (extra || signature?.length !== expected.length || !timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return null;
    const p = JSON.parse(Buffer.from(body, 'base64url').toString());
    return Number.isSafeInteger(p.user) && p.user > 0 && p.origin === origin && typeof p.nonce === 'string' && Number.isFinite(p.expires) && p.expires > Date.now() && p.expires <= Date.now() + 65000 ? p : null;
  } catch { return null; }
}

export const sshSigningSecret = (jwt: string) => createHmac('sha256', jwt).update('chattyplay/ssh-ticket/v1').digest('hex');

export type HttpSshCapability = { id: string; user: number; origin: string; expires: number };
export function signHttpSshCapability(value: HttpSshCapability, secret: string) {
  const body = Buffer.from(JSON.stringify(value)).toString('base64url');
  return `${body}.${createHmac('sha256', secret).update('ssh-http:' + body).digest('base64url')}`;
}
export function readHttpSshCapability(token: string, secret: string, origin: string): HttpSshCapability | null {
  try {
    const [body, signature, extra] = token.split('.');
    const expected = createHmac('sha256', secret).update('ssh-http:' + body).digest('base64url');
    if (extra || signature?.length !== expected.length || !timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return null;
    const value = JSON.parse(Buffer.from(body, 'base64url').toString());
    return /^[a-f0-9-]{36}$/.test(value.id) && Number.isSafeInteger(value.user) && value.user > 0 && value.origin === origin && Number.isFinite(value.expires) && value.expires > Date.now() && value.expires <= Date.now() + 310000 ? value : null;
  } catch { return null; }
}
