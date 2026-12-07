import { ResilientTerminalSocket, type TerminalSocket } from './socket';
import { Modal } from 'antd';
import { knownHostKey, rememberHostKey } from './knownHosts';
import SshConnectForm from './SshConnectForm';
import type { SshCredentials } from './sshTypes';
import { openTerminalConnection, sshTerminal } from './connection';
import { useTranslation } from "react-i18next";
import { useEffect, useRef } from "react";
import {
  Terminal,
  FitAddon,
  SearchAddon,
  WebLinksAddon,
} from "./vendor/runtime";
import { shortcutKey, appKeys, isMacClient } from "./keyboard";
import { themes, type Handle, type Session, type Theme } from "./types";

export default function TerminalPane({
  session,
  active,
  fontSize,
  theme,
  onStatus,
  onNotice,
  register,
  onShellName,
  onConnect,
}: {
  onConnect: (ssh: SshCredentials) => void;
  onShellName: (id: number, name: string) => void;
  session: Session;
  active: boolean;
  fontSize: number;
  theme: Theme;
  onStatus: (id: number, status: string) => void;
  onNotice: (message: string) => void;
  register: (id: number, handle: Handle | null) => void;
}) {
  const { t } = useTranslation();
  const translate = useRef(t);
  translate.current = t;
  const host = useRef<HTMLDivElement>(null);
  const instance = useRef<Handle | null>(null);
  useEffect(() => {
    if (sshTerminal && !session.ssh) return;
    onStatus(session.id, "connecting");
    const terminal = new Terminal({
      fontFamily:
        '"Cascadia Mono", "SFMono-Regular", Menlo, Monaco, Consolas, "DejaVu Sans Mono", "Liberation Mono", monospace',
      fontSize,
      lineHeight: 1.35,
      cursorBlink: true,
      cursorStyle: "block",
      scrollback: 10000,
      theme: themes[theme],
      allowProposedApi: false,
    });
    const fit = new FitAddon();
    const search = new SearchAddon();
    terminal.loadAddon(fit);
    terminal.loadAddon(search);
    terminal.loadAddon(
      new WebLinksAddon((event, uri) => {
        if (event.metaKey || event.ctrlKey)
          window.open(uri, "_blank", "noopener,noreferrer");
      }),
    );
    terminal.open(host.current!);
    let ws: TerminalSocket | undefined;
    let disposed = false;
    let exited = false;
    let transportOpened = false;
    let confirmation: ReturnType<typeof Modal.confirm> | undefined;
    let release = () => {};
    let output: string[] = [], outputSize = 0;
    let outputTimer: ReturnType<typeof setTimeout> | undefined;
    const flushOutput = () => {
      clearTimeout(outputTimer); outputTimer = undefined;
      if (output.length) { terminal.write(output.join('')); output = []; outputSize = 0; }
    };
    const controller = new AbortController();
    if (sshTerminal) terminal.writeln(translate.current("terminal.sshStarting"));
    let resizeFrame = 0, lastCols = 0, lastRows = 0;
    const resize = () => {
      if (resizeFrame) return;
      resizeFrame = requestAnimationFrame(() => {
        resizeFrame = 0;
        if (disposed) return;
        if (!host.current?.clientWidth || !host.current?.clientHeight) return;
        fit.fit();
        if (ws?.readyState === WebSocket.OPEN && (lastCols !== terminal.cols || lastRows !== terminal.rows)) {
          lastCols = terminal.cols; lastRows = terminal.rows;
          ws.send(
            JSON.stringify({
              type: "resize",
              cols: terminal.cols,
              rows: terminal.rows,
            }),
          );
        }
      });
    };
    const handle = { terminal, search, fit: resize };
    instance.current = handle;
    register(session.id, handle);
    const observer = new ResizeObserver(resize);
    observer.observe(host.current!);
    const input = terminal.onData((data) => {
      if (ws?.readyState === WebSocket.OPEN)
        ws.send(JSON.stringify({ type: "input", data }));
    });
    terminal.attachCustomKeyEventHandler((event) => {
      const key = shortcutKey(event, isMacClient());
      if (event.type !== "keydown" || !key) return true;
      if (key === "c" && (terminal.hasSelection() || !isMacClient())) {
        event.preventDefault();
        if (terminal.hasSelection())
          void navigator.clipboard
            ?.writeText(terminal.getSelection())
            .catch(() => onNotice("terminal.copyFailed"));
        return false;
      }
      if (key === "v" && !isMacClient() && navigator.clipboard?.readText) {
        event.preventDefault();
        void navigator.clipboard
          .readText()
          .then((text) => {
            if (!disposed) terminal.paste(text);
          })
          .catch(() => onNotice("terminal.pastePermission"));
        return false;
      }
      return !appKeys.includes(key);
    });
    openTerminalConnection(controller.signal, session.ssh)
      .then((connection) => {
        release = connection.release;
        if (disposed) { release(); return; }
        const { platform, windowsBuild, shellName } = connection;
        onShellName(session.id, shellName || 'shell');
        if (platform === "win32")
          terminal.options.windowsPty = {
            backend: "conpty",
            buildNumber: windowsBuild,
          };
        ws = new ResilientTerminalSocket(connection);
        ws.onopen = () => {
          transportOpened = true;
          if (connection.authenticate) ws?.send(JSON.stringify(connection.authenticate));
          else { onStatus(session.id, "connected"); resize(); terminal.focus(); }
        };
        ws.onmessage = (event) => {
          let message;
          try { message = JSON.parse(event.data); } catch { return; }
          if (message.type === 'hostKey' && session.ssh) {
            const ssh = session.ssh;
            const fingerprint = message.fingerprint;
            if (typeof fingerprint !== 'string' || !/^SHA256:[A-Za-z0-9+/]{43}$/.test(fingerprint)) { ws?.close(); return; }
            const reply = (accepted: boolean) => {
              if (disposed || ws?.readyState !== WebSocket.OPEN) return;
              if (accepted) rememberHostKey(ssh.host, ssh.port, fingerprint);
              ws.send(JSON.stringify({ type: 'hostKeyResponse', fingerprint, accepted }));
            };
            const known = knownHostKey(ssh.host, ssh.port);
            if (known) reply(known === fingerprint);
            else confirmation = Modal.confirm({
              title: translate.current('terminal.sshTrustTitle'),
              content: translate.current('terminal.sshTrustDescription', { host: ssh.host, port: ssh.port }),
              okText: translate.current('terminal.sshTrustConnect'),
              cancelText: translate.current('terminal.sshTrustCancel'),
              onOk: () => reply(true),
              onCancel: () => reply(false),
            });
          }
          if (message.type === 'notice' && /^terminal\.[a-zA-Z]+$/.test(message.key || '')) terminal.writeln(translate.current(message.key));
          if (message.type === 'ready') { onStatus(session.id, 'connected'); resize(); terminal.focus(); }
          if (message.type === "output" && typeof message.data === 'string') {
            output.push(message.data); outputSize += message.data.length;
            if (outputSize >= 65536) flushOutput();
            else if (!outputTimer) outputTimer = setTimeout(flushOutput, 8);
          }
          if (message.type === "exit") {
            flushOutput();
            exited = true;
            terminal.writeln(
              `\r\n\x1b[90m[${translate.current("terminal.processExited", { code: message.code })}]\x1b[0m`,
            );
            onStatus(session.id, "exited");
          }
          if (message.type === "error") {
            flushOutput();
            const key = /^terminal\.[a-zA-Z]+$/.test(message.key || '') ? message.key : 'terminal.sshFailed';
            terminal.writeln(translate.current(key)); onNotice(key); exited = true; onStatus(session.id, "failed");
          }
        };
        ws.onclose = () => {
          flushOutput();
          confirmation?.destroy();
          release();
          if (!disposed && !exited) onStatus(session.id, "disconnected");
        };
        ws.onerror = () => {
          const key = sshTerminal ? (transportOpened ? 'terminal.sshFailed' : 'terminal.sshTransportFailed') : 'terminal.connectionFailed';
          terminal.writeln(`\r\n\x1b[31m${translate.current(key)}\x1b[0m`);
          onNotice(key); exited = true; onStatus(session.id, 'failed');
        };
      })
      .catch((error: unknown) => {
        if (!disposed) {
          const message = error instanceof Error && /^terminal\.[a-zA-Z]+$/.test(error.message) ? error.message : sshTerminal ? 'terminal.sshFailed' : 'terminal.connectionFailed';
          terminal.writeln(translate.current(message));
          onNotice(message);
          onStatus(session.id, "failed");
        }
      });
    const disconnect = () => { controller.abort(); ws?.close(); };
    window.addEventListener("pagehide", disconnect);
    resize();
    return () => {
      window.removeEventListener("pagehide", disconnect);
      disposed = true;
      cancelAnimationFrame(resizeFrame);
      clearTimeout(outputTimer); output = [];
      confirmation?.destroy();
      controller.abort();
      release();
      observer.disconnect();
      input.dispose();
      ws?.close();
      register(session.id, null);
      instance.current = null;
      terminal.dispose();
    };
  }, [session.id, session.ssh]);
  useEffect(() => {
    host.current?.querySelector("textarea")?.setAttribute("aria-label", t("terminal.terminalInput"));
  }, [t]);
  useEffect(() => {
    if (instance.current) {
      instance.current.terminal.options.fontSize = fontSize;
      instance.current.terminal.options.theme = themes[theme];
      instance.current.fit();
    }
  }, [fontSize, theme]);
  useEffect(() => {
    if (active)
      requestAnimationFrame(() => {
        instance.current?.fit();
        instance.current?.terminal.focus();
      });
  }, [active]);
  if (sshTerminal && !session.ssh) return <SshConnectForm onConnect={onConnect} />;
  return <div ref={host} className="terminal-host" />;
}
