import { accessSync, constants, statSync } from "node:fs";
import { homedir, release, userInfo } from "node:os";
import path from "node:path";

export interface System {
  platform: NodeJS.Platform;
  env: NodeJS.ProcessEnv;
  home: string;
  release: string;
  loginShell?: string | null;
  executable: (file: string) => boolean;
  directory: (file: string) => boolean;
}
export const nativeSystem = (): System => ({
  platform: process.platform,
  env: process.env,
  home: homedir(),
  release: release(),
  loginShell: process.platform === "win32" ? undefined : userInfo().shell,
  executable: (file) => {
    try {
      accessSync(
        file,
        process.platform === "win32" ? constants.F_OK : constants.X_OK,
      );
      return statSync(file).isFile();
    } catch {
      return false;
    }
  },
  directory: (file) => {
    try {
      return statSync(file).isDirectory();
    } catch {
      return false;
    }
  },
});
export function envValue(
  env: NodeJS.ProcessEnv,
  key: string,
  windows: boolean,
) {
  return windows
    ? Object.entries(env).find(
        ([name]) => name.toLowerCase() === key.toLowerCase(),
      )?.[1]
    : env[key];
}
export function resolveExecutable(
  command: string,
  system: System,
): string | undefined {
  const windows = system.platform === "win32";
  const paths = windows ? path.win32 : path.posix;
  const unquoted = command.replace(/^"(.*)"$/, "$1");
  const extensions =
    windows && !paths.extname(unquoted) ? [".exe", ".com"] : [""];
  // Only search PATH for a bare command, never interpret a shell command string.
  const roots =
    paths.isAbsolute(unquoted) || /[\\/]/.test(unquoted)
      ? [""]
      : (envValue(system.env, "PATH", windows) || "")
          .split(windows ? ";" : ":")
          .filter(Boolean);
  for (const root of roots)
    for (const ext of extensions) {
      const file = root
        ? paths.join(root.replace(/^"(.*)"$/, "$1"), unquoted + ext)
        : unquoted + ext;
      if (system.executable(file)) return file;
    }
}
export function shellArguments(file: string, windows: boolean): string[] {
  const name = (windows ? path.win32 : path.posix)
    .basename(file)
    .toLowerCase()
    .replace(/\.exe$/, "");
  if (name === "powershell" || name === "pwsh")
    return [
      "-NoLogo",
      "-NoExit",
      "-Command",
      "[Console]::InputEncoding = [Console]::OutputEncoding = New-Object System.Text.UTF8Encoding; $OutputEncoding = [Console]::OutputEncoding",
    ];
  if (name === "cmd") return ["/D", "/K", "chcp 65001 >nul"];
  if (["bash", "zsh", "fish", "sh", "dash", "ksh", "ash"].includes(name))
    return ["-l"];
  return [];
}
export function terminalConfig(system = nativeSystem()) {
  const windows = system.platform === "win32";
  if (windows && Number(system.release.split(".")[2]) < 17763)
    throw new Error("Windows 需要 Windows 10 1809 或更新版本（ConPTY）。");
  const get = (key: string) => envValue(system.env, key, windows);
  const override = get("TERMINAL_SHELL");
  const candidates = windows
    ? [
        "pwsh.exe",
        ...(get("ProgramFiles")
          ? [
              path.win32.join(
                get("ProgramFiles")!,
                "PowerShell",
                "7",
                "pwsh.exe",
              ),
            ]
          : []),
        "powershell.exe",
        path.win32.join(
          get("SystemRoot") || "C:\\Windows",
          "System32",
          "WindowsPowerShell",
          "v1.0",
          "powershell.exe",
        ),
        get("ComSpec"),
        "cmd.exe",
        path.win32.join(
          get("SystemRoot") || "C:\\Windows",
          "System32",
          "cmd.exe",
        ),
      ]
    : [
        get("SHELL"),
        system.loginShell,
        ...(system.platform === "darwin"
          ? ["/bin/zsh", "/bin/bash", "/bin/sh"]
          : ["/bin/bash", "/bin/sh", "/usr/bin/bash"]),
      ];
  const file = (override ? [override] : candidates)
    .filter((s): s is string => !!s)
    .map((s) => resolveExecutable(s, system))
    .find(Boolean);
  if (!file)
    throw new Error(
      override
        ? `TERMINAL_SHELL 不可执行或不存在：${override}`
        : "找不到可用 Shell，请设置 TERMINAL_SHELL 为可执行文件路径。",
    );
  let args = shellArguments(file, windows);
  if (get("TERMINAL_SHELL_ARGS") !== undefined) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(get("TERMINAL_SHELL_ARGS")!);
    } catch {
      throw new Error("TERMINAL_SHELL_ARGS 必须是 JSON 字符串数组。");
    }
    if (!Array.isArray(parsed) || !parsed.every((s) => typeof s === "string"))
      throw new Error("TERMINAL_SHELL_ARGS 必须是 JSON 字符串数组。");
    args = parsed;
  }
  const cwdSetting = get("TERMINAL_CWD");
  const paths = windows ? path.win32 : path.posix;
  const cwd =
    cwdSetting === "~"
      ? system.home
      : cwdSetting?.startsWith("~/") || cwdSetting?.startsWith("~\\")
        ? paths.join(system.home, cwdSetting.slice(2))
        : cwdSetting || system.home;
  if (!system.directory(cwd))
    throw new Error(`终端工作目录不存在或不是目录：${cwd}`);
  const env: NodeJS.ProcessEnv = {};
  for (const [key, value] of Object.entries(system.env)) {
    if (value !== undefined) {
      // Windows environment variable names are case insensitive.
      const existing = windows
        ? Object.keys(env).find((k) => k.toLowerCase() === key.toLowerCase())
        : undefined;
      env[existing || key] = value;
    }
  }
  env.TERM = "xterm-256color";
  env.COLORTERM = "truecolor";
  // Do not overwrite the user's language; ensure UTF-8 when no locale was supplied.
  if (!windows && !env.LANG && !env.LC_ALL)
    env.LANG = system.platform === "darwin" ? "en_US.UTF-8" : "C.UTF-8";
  return {
    file: file!,
    args,
    cwd,
    env,
    platform: system.platform,
    shellName: paths.basename(file!),
    windowsBuild: windows ? Number(system.release.split(".")[2]) : undefined,
  };
}
