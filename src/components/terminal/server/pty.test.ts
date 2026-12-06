import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createRequire } from "node:module";
const pty: typeof import("./pty") = createRequire(import.meta.url)("node-pty");
import { terminalConfig, nativeSystem } from "./platform";

test(
  "real PTY: Unicode, spaced cwd, resize, Ctrl+C, exit and cleanup",
  { timeout: 35000 },
  async () => {
    const cwd = realpathSync(
      mkdtempSync(join(tmpdir(), "terminal 中文 space-")),
    );
    const sys = nativeSystem();
    sys.env = {
      ...process.env,
      TERMINAL_CWD: cwd,
      HOME: cwd,
      ZDOTDIR: cwd,
      HISTFILE: join(cwd, "history"),
    };
    if (sys.platform !== "win32")
      sys.env.LC_ALL = sys.platform === "darwin" ? "en_US.UTF-8" : "C.UTF-8";
    const config = terminalConfig(sys);
    let proc: import("./pty").IPty | undefined;
    let alive = false;
    let output = "";
    const waitFor = async (predicate: () => boolean, timeout = 15000) => {
      const deadline = Date.now() + timeout;
      while (!predicate()) {
        if (Date.now() > deadline)
          throw new Error(
            `PTY timed out (${config.shellName}): ${output.slice(-2000)}`,
          );
        await new Promise((r) => setTimeout(r, 50));
      }
    };
    try {
      proc = pty.spawn(config.file, config.args, {
        cwd,
        env: config.env,
        name: "xterm-256color",
        cols: 240,
        rows: 24,
      });
      alive = true;
      proc.onData((data) => {
        output += data;
      });
      proc.onExit(() => {
        alive = false;
      });
      await waitFor(() => output.length > 0);
      // PowerShell profiles and the initial UTF-8 configuration must finish first.
      await new Promise((r) =>
        setTimeout(r, config.platform === "win32" ? 2000 : 300),
      );
      const ps = /^(powershell|pwsh)/i.test(config.shellName);
      const cmd = /^cmd/i.test(config.shellName);
      const invokeNode = (script: string) =>
        `${ps ? "& " : ""}"${process.execPath}" -e "${script}"\r`;
      proc.write(
        invokeNode(
          "console.log('PTY_'+'PASS_中文');console.log('CWD_'+process.cwd())",
        ),
      );
      await waitFor(
        () => output.includes("PTY_PASS_中文") && output.includes(`CWD_${cwd}`),
      );
      proc.resize(100, 35);
      assert.equal(proc.cols, 100);
      assert.equal(proc.rows, 35);
      if (config.platform !== "win32") {
        proc.write("stty size\r");
        await waitFor(() => /35\s+100/.test(output));
      }
      proc.write(
        ps
          ? "Start-Sleep -Seconds 30\r"
          : cmd
            ? "ping -n 30 127.0.0.1 >nul\r"
            : "sleep 30\r",
      );
      await new Promise((r) => setTimeout(r, 500));
      proc.write("\x03");
      await new Promise((r) => setTimeout(r, 300));
      proc.write(invokeNode("console.log('INTERRUPT_'+'PASS')"));
      await waitFor(() => output.includes("INTERRUPT_PASS"), 7000);
      proc.write("exit\r");
      await waitFor(() => !alive);
    } finally {
      if (alive) {
        proc?.kill();
        await waitFor(() => !alive, 5000);
      }
      rmSync(cwd, {
        recursive: true,
        force: true,
        maxRetries: 10,
        retryDelay: 200,
      });
    }
  },
);
