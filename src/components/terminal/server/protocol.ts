export type Message =
  | { type: "input"; data: string }
  | { type: "resize"; cols: number; rows: number };
export function parseMessage(raw: string): Message | null {
  try {
    const m = JSON.parse(raw);
    if (
      m.type === "input" &&
      typeof m.data === "string" &&
      m.data.length <= 65536
    )
      return m;
    if (
      m.type === "resize" &&
      Number.isInteger(m.cols) &&
      Number.isInteger(m.rows) &&
      m.cols >= 2 &&
      m.cols <= 500 &&
      m.rows >= 1 &&
      m.rows <= 300
    )
      return m;
  } catch {
    /* Ignore invalid messages. */
  }
  return null;
}
