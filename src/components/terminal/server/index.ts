import { createServer } from "node:http";
import { terminalConfig } from "./platform.js";
import { randomBytes, timingSafeEqual } from "node:crypto";
import { WebSocketServer, WebSocket } from "ws";
import { createRequire } from "node:module";
import { chmodSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import type * as Pty from "./pty";
const require = createRequire(import.meta.url);
let pty: typeof Pty;
try {
  pty = require("node-pty");
  if (process.platform !== "win32") {
    const root = dirname(require.resolve("node-pty/package.json"));
    for (const helper of [
      join(
        root,
        "prebuilds",
        `${process.platform}-${process.arch}`,
        "spawn-helper",
      ),
      join(root, "build/Release/spawn-helper"),
    ]) {
      if (existsSync(helper)) chmodSync(helper, 0o755);
    }
  }
} catch {
  console.error(
    "本机终端需要 node-pty：npm install --no-save --package-lock=false node-pty@1.1.0",
  );
  process.exit(1);
}
import { parseMessage } from "./protocol.js";

const port = Number(process.env.PORT || 5174);
const config = terminalConfig();
const token = randomBytes(32).toString("hex");
function allowedOrigin(origin: string | undefined) {
  if (!origin) return false;
  if (process.env.TERMINAL_ALLOWED_ORIGIN === origin) return true;
  try {
    const url = new URL(origin);
    return (
      url.protocol === "http:" &&
      ["localhost", "127.0.0.1"].includes(url.hostname)
    );
  } catch {
    return false;
  }
}
const server = createServer((req, res) => {
  const host = req.headers.host;
  if (host !== `localhost:${port}` && host !== `127.0.0.1:${port}`) {
    res.writeHead(403).end();
    return;
  }
  if (req.url === "/api/session") {
    if (req.headers.origin && !allowedOrigin(req.headers.origin)) {
      res.writeHead(403).end();
      return;
    }
    if (req.headers.origin) {
      res.setHeader("Access-Control-Allow-Origin", req.headers.origin);
      res.setHeader("Vary", "Origin");
    }
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Content-Type", "application/json");
    res.end(
      JSON.stringify({
        token,
        shell: config.file,
        shellName: config.shellName,
        platform: config.platform,
        windowsBuild: config.windowsBuild,
      }),
    );
    return;
  }
  res.writeHead(404).end();
});
const wss = new WebSocketServer({ noServer: true, maxPayload: 70000 });
server.on("upgrade", (req, socket, head) => {
  const url = new URL(req.url || "/", `http://localhost:${port}`);
  const supplied = Buffer.from(url.searchParams.get("token") || "");
  const host = req.headers.host;
  if (
    url.pathname !== "/terminal" ||
    ![`localhost:${port}`, `127.0.0.1:${port}`].includes(host || "") ||
    !allowedOrigin(req.headers.origin) ||
    supplied.length !== token.length ||
    !timingSafeEqual(supplied, Buffer.from(token)) ||
    wss.clients.size >= 16
  ) {
    socket.write("HTTP/1.1 403 Forbidden\r\n\r\n");
    socket.destroy();
    return;
  }
  wss.handleUpgrade(req, socket, head, (ws) => wss.emit("connection", ws));
});
wss.on("connection", (ws: WebSocket) => {
  let proc: Pty.IPty;
  try {
    proc = pty.spawn(config.file, config.args, {
      name: "xterm-256color",
      cols: 80,
      rows: 24,
      cwd: config.cwd,
      env: config.env,
    });
  } catch (error) {
    ws.send(JSON.stringify({ type: "error", data: String(error) }));
    ws.close();
    return;
  }
  let alive = true;
  const safe = (action: () => void) => {
    if (alive) {
      try {
        action();
      } catch {
        try {
          proc.kill();
        } catch {
          /* Process already exited. */
        }
        alive = false;
        ws.close();
      }
    }
  };
  const data = proc.onData((chunk) => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: "output", data: chunk }));
      if (ws.bufferedAmount > 1024 * 1024) safe(() => proc.pause());
    }
  });
  const drain = setInterval(() => {
    if (ws.bufferedAmount < 65536) safe(() => proc.resume());
  }, 50);
  const exited = proc.onExit(({ exitCode }) => {
    alive = false;
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: "exit", code: exitCode }));
      ws.close();
    }
  });
  ws.on("message", (raw) => {
    const message = parseMessage(raw.toString());
    if (message?.type === "input") safe(() => proc.write(message.data));
    if (message?.type === "resize")
      safe(() => proc.resize(message.cols, message.rows));
  });
  ws.on("error", () => ws.close());
  ws.on("close", () => {
    clearInterval(drain);
    data.dispose();
    exited.dispose();
    safe(() => proc.kill());
    alive = false;
  });
});
server.listen(port, "127.0.0.1", () =>
  console.log(`Terminal ready at http://localhost:${port}`),
);
async function shutdown() {
  for (const ws of wss.clients) ws.terminate();
  wss.close();
  server.close();
}
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
