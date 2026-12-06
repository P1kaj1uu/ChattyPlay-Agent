import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isPublicSshAddress, resolveSshTarget } from './sshTarget';

test('SSH targets reject local/private/metadata/reserved IPs including IPv6 aliases', () => {
  for (const address of ['127.0.0.1', '10.0.0.1', '172.16.0.1', '192.168.1.1', '169.254.169.254', '100.64.0.1', '0.0.0.0', '224.0.0.1', '192.0.2.1', '198.18.1.1', '::', '::1', '::ffff:127.0.0.1', '::ffff:7f00:1', 'fc00::1', 'fe80::1', '2001:db8::1', '2002:7f00:1::', 'localhost']) assert.equal(isPublicSshAddress(address), false, address);
  for (const address of ['8.8.8.8', '1.1.1.1', '2606:4700:4700::1111', '2001:4860:4860::8888']) assert.equal(isPublicSshAddress(address), true, address);
});
test('DNS resolution rejects mixed public/private records and returns a pinned public IP', async () => {
  await assert.rejects(resolveSshTarget('mixed.test', async () => [{ address: '1.1.1.1', family: 4 }, { address: '127.0.0.1', family: 4 }]), /sshHostDenied/);
  await assert.rejects(resolveSshTarget('empty.test', async () => []), /sshHostDenied/);
  assert.equal(await resolveSshTarget('public.test', async () => [{ address: '2606:4700:4700::1111', family: 6 }, { address: '1.1.1.1', family: 4 }]), '1.1.1.1');
});
