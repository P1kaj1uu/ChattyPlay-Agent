import type { TerminalConnection } from './connection';

export interface TerminalSocket {
  readyState: number;
  onopen: (() => void) | null;
  onmessage: ((event: { data: string }) => void) | null;
  onerror: (() => void) | null;
  onclose: (() => void) | null;
  send(data: string): void;
  close(): void;
}

// Preserve the terminal protocol while allowing ordinary HTTPS to carry it.
export class ResilientTerminalSocket implements TerminalSocket {
  readyState = 0;
  onopen: (() => void) | null = null;
  onmessage: ((event: { data: string }) => void) | null = null;
  onerror: (() => void) | null = null;
  onclose: (() => void) | null = null;
  private native: WebSocket;
  private opened = false;
  private fallback = false;
  private abort = new AbortController();
  private pending: string[] = [];
  private flushing = false;
  private flushTimer?: ReturnType<typeof setTimeout>;
  private handshakeTimer: ReturnType<typeof setTimeout>;
  constructor(private connection: TerminalConnection) {
    this.native = new WebSocket(connection.websocketUrl);
    this.handshakeTimer = setTimeout(() => this.startHttp(), 6000);
    this.native.onopen = () => {
      if (this.fallback || this.readyState === 3) return;
      clearTimeout(this.handshakeTimer); this.opened = true; this.readyState = 1; this.onopen?.();
    };
    this.native.onmessage = event => { if (!this.fallback && this.readyState !== 3) this.onmessage?.({ data: String(event.data) }); };
    this.native.onerror = () => {
      if (!this.opened) this.startHttp();
      else if (!this.fallback && this.readyState !== 3) this.onerror?.();
    };
    this.native.onclose = () => {
      if (this.fallback || this.readyState === 3) return;
      if (!this.opened && connection.httpCapability) this.startHttp();
      else this.finish();
    };
  }
  private emit(value: object) { this.onmessage?.({ data: JSON.stringify(value) }); }
  private fail(key: string) { if (this.readyState !== 3) { this.emit({ type: 'error', key }); this.close(); } }
  private async startHttp() {
    if (this.fallback || this.readyState === 3) return;
    clearTimeout(this.handshakeTimer);
    if (!this.connection.httpCapability || !this.connection.authenticate) { this.onerror?.(); this.close(); return; }
    this.fallback = true; this.native.close();
    this.emit({ type: 'notice', key: 'terminal.sshHttpFallback' });
    try {
      const response = await fetch('/api/terminal/stream', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ capability: this.connection.httpCapability, authenticate: this.connection.authenticate }), signal: this.abort.signal,
      });
      if (!response.ok || !response.body) {
        const error = await response.json().catch(() => null);
        this.fail(/^terminal\.[a-zA-Z]+$/.test(error?.error || '') ? error.error : 'terminal.sshHttpUnavailable'); return;
      }
      if (this.readyState === 3) return;
      this.readyState = 1; this.onopen?.();
      const reader = response.body.getReader();
      const decoder = new TextDecoder(); let buffer = '';
      while (this.readyState !== 3) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        let lineEnd: number;
        while ((lineEnd = buffer.indexOf('\n')) >= 0) {
          const line = buffer.slice(0, lineEnd); buffer = buffer.slice(lineEnd + 1);
          if (line.trim()) this.onmessage?.({ data: line });
        }
      }
      this.finish();
    } catch { if (!this.abort.signal.aborted) this.fail('terminal.sshHttpUnavailable'); }
  }
  send(data: string) {
    if (this.readyState !== 1) return;
    if (!this.fallback) { this.native.send(data); return; }
    // The stream request already supplied the initial SSH credentials directly.
    try { if (JSON.parse(data).type === 'connect') return; } catch { return; }
    if (data.length > 70000 || this.pending.length >= 128) { this.fail('terminal.sshHttpUnavailable'); return; }
    this.pending.push(data);
    if (!this.flushTimer && !this.flushing) this.flushTimer = setTimeout(() => { this.flushTimer = undefined; void this.flush(); }, 40);
  }
  private async flush() {
    if (this.flushing || !this.pending.length || this.readyState !== 1) return;
    this.flushing = true;
    const batch: string[] = []; let size = 0;
    while (this.pending.length && batch.length < 64 && size < 64000) { const message = this.pending.shift()!; batch.push(message); size += message.length; }
    try {
      const response = await fetch('/api/terminal/input', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ capability: this.connection.httpCapability, messages: batch }), signal: AbortSignal.any([this.abort.signal, AbortSignal.timeout(10000)]),
      });
      if (!response.ok) this.fail('terminal.sshHttpUnavailable');
    } catch { if (!this.abort.signal.aborted) this.fail('terminal.sshHttpUnavailable'); }
    finally { this.flushing = false; if (this.pending.length && this.readyState === 1) void this.flush(); }
  }
  private finish() {
    if (this.readyState === 3) return;
    this.readyState = 3; clearTimeout(this.handshakeTimer); clearTimeout(this.flushTimer);
    this.pending = []; this.abort.abort(); this.onclose?.();
  }
  close() { this.finish(); this.native.close(); }
}
