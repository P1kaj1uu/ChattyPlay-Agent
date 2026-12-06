const storageKey = 'terminal-known-hosts';
const hostId = (host: string, port: number) => `${host.toLowerCase()}:${port}`;
export function knownHostKey(host: string, port: number): string | undefined {
  try {
    const value = JSON.parse(localStorage.getItem(storageKey) || '{}')[hostId(host, port)];
    return typeof value === 'string' && /^SHA256:[A-Za-z0-9+/]{43}$/.test(value) ? value : undefined;
  } catch { return undefined; }
}
export function rememberHostKey(host: string, port: number, fingerprint: string) {
  if (!/^SHA256:[A-Za-z0-9+/]{43}$/.test(fingerprint)) return;
  try {
    const hosts = JSON.parse(localStorage.getItem(storageKey) || '{}');
    localStorage.setItem(storageKey, JSON.stringify({ ...hosts, [hostId(host, port)]: fingerprint }));
  } catch { /* Storage unavailable: ask again on the next connection. */ }
}
