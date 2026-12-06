import { test } from "node:test";
import assert from "node:assert/strict";
import { terminalConfig, type System } from "./platform";
import { shortcutKey } from "../keyboard";
function system(
  platform: NodeJS.Platform,
  files: string[],
  env: NodeJS.ProcessEnv = {},
): System {
  return {
    platform,
    env,
    home: platform === "win32" ? "C:\\Users\\测试 User" : "/home/测试 User",
    release: platform === "win32" ? "10.0.22621" : "6.8.0",
    executable: (p) => files.includes(p),
    directory: (p) => !p.includes("missing"),
  };
}
test("macOS honors login shell and falls back when SHELL is invalid", () => {
  const mac = system("darwin", ["/bin/zsh", "/bin/bash"], {
    SHELL: "/missing",
  });
  mac.loginShell = "/bin/bash";
  assert.equal(terminalConfig(mac).file, "/bin/bash");
  assert.deepEqual(terminalConfig(system("darwin", ["/bin/zsh"])).args, ["-l"]);
});
test("Linux without zsh or SHELL falls back to bash then POSIX sh", () => {
  assert.equal(
    terminalConfig(system("linux", ["/bin/bash", "/bin/sh"])).file,
    "/bin/bash",
  );
  assert.equal(terminalConfig(system("linux", ["/bin/sh"])).file, "/bin/sh");
});
test("Windows resolves case-insensitive PATH and prefers pwsh", () => {
  const config = terminalConfig(
    system("win32", ["C:\\Tools\\pwsh.exe", "C:\\Tools\\powershell.exe"], {
      Path: "C:\\Tools",
      pAtH: "C:\\Tools",
    }),
  );
  assert.equal(config.shellName, "pwsh.exe");
  assert.equal(config.windowsBuild, 22621);
  assert.equal(config.args[0], "-NoLogo");
  assert.ok(config.args.slice(-1)[0]?.includes("UTF8Encoding"));
  assert.equal(
    Object.keys(config.env).filter((k) => k.toLowerCase() === "path").length,
    1,
  );
});
test("Windows uses built-in PowerShell even with empty PATH, and CMD fallback", () => {
  const ps = "C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe";
  assert.equal(terminalConfig(system("win32", [ps])).file, ps);
  const cmd = "C:\\Windows\\System32\\cmd.exe";
  const config = terminalConfig(system("win32", [cmd], { COMSPEC: cmd }));
  assert.equal(config.file, cmd);
  assert.deepEqual(config.args, ["/D", "/K", "chcp 65001 >nul"]);
});
test("explicit shell supports spaced paths and separate JSON arguments", () => {
  const file = "C:\\Program Files\\PowerShell\\7\\pwsh.exe";
  const config = terminalConfig(
    system("win32", [file], {
      TERMINAL_SHELL: file,
      TERMINAL_SHELL_ARGS: '["-NoLogo"]',
      TERMINAL_CWD: "~\\项目",
    }),
  );
  assert.equal(config.file, file);
  assert.deepEqual(config.args, ["-NoLogo"]);
  assert.equal(config.cwd, "C:\\Users\\测试 User\\项目");
});
test("invalid explicit configuration fails instead of silently using another shell", () => {
  assert.throws(
    () =>
      terminalConfig(
        system("linux", ["/bin/sh"], { TERMINAL_SHELL: "/missing" }),
      ),
    /TERMINAL_SHELL/,
  );
  assert.throws(
    () =>
      terminalConfig(
        system("linux", ["/bin/sh"], { TERMINAL_SHELL_ARGS: '"-l"' }),
      ),
    /JSON/,
  );
  assert.throws(
    () =>
      terminalConfig(
        system("linux", ["/bin/sh"], { TERMINAL_CWD: "/missing" }),
      ),
    /工作目录/,
  );
  const old = system("win32", []);
  old.release = "10.0.17134";
  assert.throws(() => terminalConfig(old), /1809/);
});
test("locale is retained; UTF-8 defaults apply only when unset", () => {
  assert.equal(
    terminalConfig(system("linux", ["/bin/sh"])).env.LANG,
    "C.UTF-8",
  );
  assert.equal(
    terminalConfig(system("darwin", ["/bin/zsh"], { LANG: "zh_CN.UTF-8" })).env
      .LANG,
    "zh_CN.UTF-8",
  );
});
test("platform shortcuts preserve Ctrl+C and recognize shifted punctuation", () => {
  const key = {
    key: "C",
    code: "KeyC",
    metaKey: false,
    ctrlKey: true,
    shiftKey: false,
    altKey: false,
    isComposing: false,
  };
  assert.equal(shortcutKey(key, false), undefined);
  assert.equal(shortcutKey({ ...key, shiftKey: true }, false), "c");
  assert.equal(
    shortcutKey({ ...key, ctrlKey: false, metaKey: true }, true),
    "c",
  );
  assert.equal(
    shortcutKey({ ...key, shiftKey: true, key: "<", code: "Comma" }, false),
    ",",
  );
  assert.equal(
    shortcutKey({ ...key, shiftKey: true, isComposing: true }, false),
    undefined,
  );
});
