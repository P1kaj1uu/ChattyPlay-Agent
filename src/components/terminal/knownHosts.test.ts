import { test } from 'node:test';
import assert from 'node:assert/strict';
import { knownHostKey, rememberHostKey } from './knownHosts';

test('known server identities are remembered by host/port without storing credentials', () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const storage = new Map<string, string>();
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: (key: string) => storage.get(key), setItem: (key: string, value: string) => storage.set(key, value) } });
  try {
    const identity = 'SHA256:' + 'A'.repeat(43);
    assert.equal(knownHostKey('Server.test', 22), undefined);
    rememberHostKey('Server.test', 22, identity);
    assert.equal(knownHostKey('server.test', 22), identity);
    assert.equal(knownHostKey('server.test', 2222), undefined);
    assert.deepEqual(JSON.parse(storage.get('terminal-known-hosts')!), { 'server.test:22': identity });
    rememberHostKey('other.test', 22, 'invalid');
    assert.equal(knownHostKey('other.test', 22), undefined);
  } finally {
    if (original) Object.defineProperty(globalThis, 'localStorage', original);
    else Reflect.deleteProperty(globalThis, 'localStorage');
  }
});
