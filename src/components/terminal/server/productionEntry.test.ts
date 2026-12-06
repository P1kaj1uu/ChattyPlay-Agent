import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, writeFileSync, mkdirSync, copyFileSync, symlinkSync, mkdtempSync, rmSync } from 'node:fs';
import { dirname, join, resolve, relative, extname } from 'node:path';
import { tmpdir } from 'node:os';
import { spawn } from 'node:child_process';
import ts from 'typescript';

// Unlike tsx, native Node ESM does not fill in omitted relative extensions.
test('compiled production API starts under native Node ESM without tsx resolution', { timeout: 25000 }, async () => {
  const root = process.cwd();
  const dir = mkdtempSync(join(tmpdir(), 'terminal-production-'));
  const visited = new Set<string>();
  function emit(file: string) {
    if (visited.has(file)) return;
    visited.add(file);
    const destination = join(dir, relative(root, file).replace(/\.ts$/, '.js'));
    mkdirSync(dirname(destination), { recursive: true });
    if (!file.endsWith('.ts')) { copyFileSync(file, destination); return; }
    const source = readFileSync(file, 'utf8');
    const ast = ts.createSourceFile(file, source, ts.ScriptTarget.ES2020, true);
    for (const node of ast.statements) {
      if (!ts.isImportDeclaration(node) || node.importClause?.isTypeOnly || !ts.isStringLiteral(node.moduleSpecifier)) continue;
      const specifier = node.moduleSpecifier.text;
      if (!specifier.startsWith('.')) continue;
      let dependency = resolve(dirname(file), specifier);
      if (!existsSync(dependency)) dependency = dependency.replace(/\.js$/, '') + '.ts';
      if (!existsSync(dependency) && !extname(specifier)) dependency = resolve(dirname(file), specifier, 'index.ts');
      assert.ok(existsSync(dependency), `Missing production dependency: ${specifier}`);
      emit(dependency);
    }
    writeFileSync(destination, ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.ESNext } }).outputText);
  }
  try {
    writeFileSync(join(dir, 'package.json'), '{"type":"module"}');
    symlinkSync(join(root, 'node_modules'), join(dir, 'node_modules'), 'dir');
    emit(join(root, 'api/index.ts'));
    writeFileSync(join(dir, 'check.mjs'), `
      import http from 'node:http';
      const originalListen = http.Server.prototype.listen;
      let listenCalls = 0;
      http.Server.prototype.listen = function () { listenCalls++; return this; };
      const { default: server } = await import('./api/index.js');
      http.Server.prototype.listen = originalListen;
      if (listenCalls !== 0) throw new Error('Vercel imports must not bind a listener; the platform owns the port');
      await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
      const base = 'http://127.0.0.1:' + server.address().port;
      try {
        const response = await fetch(base + '/api/health');
        if (response.status !== 200 || response.headers.get('x-api-revision') !== 'ssh-native-export-v2' || (await response.json()).status !== 'ok') throw new Error('Production health failed');
        console.log('PRODUCTION_API_OK');
      } finally { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); }
    `);
    const result = await new Promise<{ code: number | null; output: string }>((resolveResult, reject) => {
      const child = spawn(process.execPath, ['check.mjs'], { cwd: dir, env: { ...process.env, NODE_OPTIONS: '', VERCEL: '1', JWT_SECRET: 'production-test-only-secret-32-characters' }, stdio: ['ignore', 'pipe', 'pipe'] });
      let output = '';
      child.stdout.on('data', chunk => output += chunk); child.stderr.on('data', chunk => output += chunk);
      child.once('error', reject);
      const timeout = setTimeout(() => { child.kill(); reject(new Error(output || 'Production startup timed out')); }, 20000);
      child.once('exit', code => { clearTimeout(timeout); resolveResult({ code, output }); });
    });
    assert.equal(result.code, 0, result.output);
    assert.match(result.output, /PRODUCTION_API_OK/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
