import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, copyFileSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

test('deployment SSH bundle loads without npm packages or native addons', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ssh-bundle-'));
  try {
    copyFileSync(new URL('./vendor/ssh2.cjs', import.meta.url), join(dir, 'ssh.cjs'));
    const result = spawnSync(process.execPath, ['--no-addons', '-e', "const s=require('./ssh.cjs'); const keys=s.utils.generateKeyPairSync('ed25519'); if(typeof s.Client!=='function'||!s.utils.parseKey(keys.private))process.exit(1); console.log('ok');"], { cwd: dir, encoding: 'utf8', env: { ...process.env, NODE_PATH: '' } });
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout.trim(), 'ok');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
