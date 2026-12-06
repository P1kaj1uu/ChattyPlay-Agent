import { getToken } from '../../utils/token';
import type { SshCredentials } from './sshTypes';
export const sshTerminal = !import.meta.env.DEV;
export type TerminalConnection = {
  httpCapability?: string; platform: string; shellName: string; windowsBuild?: number; websocketUrl: string;
  authenticate?: { type: 'connect'; ticket: string; ssh: SshCredentials };
  release: () => void;
};
export async function openTerminalConnection(signal: AbortSignal, ssh?: SshCredentials): Promise<TerminalConnection> {
  const response = await fetch(sshTerminal ? '/api/terminal/session' : 'http://127.0.0.1:5174/api/session', {
    method: sshTerminal ? 'POST' : 'GET',
    headers: sshTerminal ? { Authorization: `Bearer ${getToken() || ''}` } : {}, signal,
  });
  const session = await response.json().catch(() => null);
  if (!response.ok || !session) {
    const key = typeof session?.error === 'string' && /^terminal\.[a-zA-Z]+$/.test(session.error) ? session.error
      : sshTerminal ? (response.status >= 500 ? 'terminal.sshServiceUnavailable' : response.status === 401 || response.status === 403 ? 'terminal.loginRequired' : 'terminal.sshFailed') : 'terminal.connectionFailed';
    throw new Error(key);
  }
  signal.throwIfAborted();
  if (sshTerminal) {
    if (!ssh) throw new Error('terminal.sshConnectFirst');
    return { httpCapability: session.httpCapability, platform: 'ssh', shellName: `${ssh.username}@${ssh.host}`, websocketUrl: session.websocketUrl, authenticate: { type: 'connect', ticket: session.ticket, ssh }, release: () => {} };
  }
  return { ...session, websocketUrl: `ws://127.0.0.1:5174/terminal?token=${encodeURIComponent(session.token)}`, release: () => {} };
}
