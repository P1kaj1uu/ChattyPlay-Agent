import { EventEmitter } from 'node:events';
import type { SshSocket } from './sshServer.js';

export class HttpSshSocket extends EventEmitter implements SshSocket {
  readyState = 1;
  get bufferedAmount() { return Math.max(0, 65536 - (this.controller?.desiredSize ?? 65536)); }
  private controller?: ReadableStreamDefaultController<Uint8Array>;
  private encoder = new TextEncoder();
  readonly stream = new ReadableStream<Uint8Array>({
    start: controller => { this.controller = controller; },
    cancel: () => this.close(),
  }, { highWaterMark: 65536, size: chunk => chunk.byteLength });
  send(data: string) {
    if (this.readyState !== 1) return;
    if (this.bufferedAmount > 2097152) { this.close(); return; }
    try { this.controller?.enqueue(this.encoder.encode(data + '\n')); } catch { this.close(); }
  }
  close() {
    if (this.readyState === 3) return;
    this.readyState = 3;
    try { this.controller?.close(); } catch { /* Reader already cancelled. */ }
    this.emit('close');
  }
  terminate() { this.close(); }
  ping() { this.emit('pong'); }
  pause() {}
  resume() {}
}

export function createSshInputQueue(fetcher: typeof fetch = fetch) {
  async function command(value: (string | number)[], signal?: AbortSignal) {
    const url = process.env.UPSTASH_REDIS_REST_URL;
    const token = process.env.UPSTASH_REDIS_REST_TOKEN;
    if (!url || !token) throw new Error('terminal.sshHttpNotConfigured');
    const response = await fetcher(url, {
      method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(value), signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(5000)]) : AbortSignal.timeout(5000),
    });
    const data = await response.json();
    if (!response.ok || data.error) throw new Error('terminal.sshHttpUnavailable');
    return data.result;
  }
  const key = (id: string) => `terminal:ssh-http:${id}`;
  return {
    async start(id: string) {
      return Number(await command(['EVAL', "if not redis.call('SET',KEYS[1]..':used','1','NX','EX',300) then return 0 end redis.call('SET',KEYS[1]..':active','1','EX',300); return 1", 1, key(id)])) === 1;
    },
    async push(id: string, messages: string[]) {
      return Number(await command(['EVAL', "if redis.call('EXISTS',KEYS[1]..':active') == 0 then return 0 end if redis.call('LLEN',KEYS[1]) + #ARGV > 256 then return 0 end redis.call('RPUSH',KEYS[1],unpack(ARGV)); redis.call('EXPIRE',KEYS[1],60); redis.call('PUBLISH',KEYS[1]..':wake','1'); return 1", 1, key(id), ...messages])) === 1;
    },
    async take(id: string, signal: AbortSignal): Promise<string[]> {
      return await command(['LPOP', key(id), 64], signal) || [];
    },
    // Notifications carry no terminal content. The list remains the ordered source
    // of truth, so a missed event is recovered by the safety poll.
    async watch(id: string, signal: AbortSignal, notify: (subscribed: boolean) => void) {
      let reader: ReadableStreamDefaultReader<Uint8Array> | undefined;
      const subscription = new AbortController();
      const abort = () => subscription.abort();
      signal.addEventListener('abort', abort, { once: true });
      const timer = setTimeout(abort, 5000);
      try {
        if (signal.aborted) return;
        const response = await fetcher(`${process.env.UPSTASH_REDIS_REST_URL?.replace(/\/$/, '')}/subscribe/${encodeURIComponent(key(id) + ':wake')}`, {
          method: 'POST', headers: { Authorization: `Bearer ${process.env.UPSTASH_REDIS_REST_TOKEN}`, Accept: 'text/event-stream' }, signal: subscription.signal,
        });
        if (!response.ok || !response.body || !response.headers.get('Content-Type')?.includes('text/event-stream')) return;
        reader = response.body.getReader();
        const decoder = new TextDecoder(); let buffer = '';
        while (!signal.aborted) {
          const next = await reader.read(); if (next.done) break;
          buffer += decoder.decode(next.value, { stream: true });
          let end: number;
          while ((end = buffer.indexOf('\n')) >= 0) {
            const line = buffer.slice(0, end).trimEnd(); buffer = buffer.slice(end + 1);
            if (/^data:\s*(subscribe|message),/.test(line)) { clearTimeout(timer); notify(true); }
          }
          if (buffer.length > 4096) throw new Error('Invalid input notification');
        }
      } catch { /* Older endpoints and interrupted subscriptions use polling. */ }
      finally {
        clearTimeout(timer); subscription.abort();
        await reader?.cancel().catch(() => {});
        signal.removeEventListener('abort', abort); notify(false);
      }
    },
    async clear(id: string) { await command(['DEL', key(id), key(id) + ':active']); },
  };
}
