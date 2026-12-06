export type KeyEvent = Pick<
  KeyboardEvent,
  "key" | "code" | "metaKey" | "ctrlKey" | "shiftKey" | "altKey" | "isComposing"
>;

export function shortcutKey(event: KeyEvent, mac: boolean): string | undefined {
  if (
    event.isComposing ||
    event.altKey ||
    !(mac
      ? event.metaKey && !event.ctrlKey
      : event.ctrlKey && event.shiftKey && !event.metaKey)
  )
    return;
  const punctuation: Record<string, string> = {
    Comma: ",",
    Equal: "=",
    Minus: "-",
    Digit0: "0",
  };
  return punctuation[event.code] || event.key.toLowerCase();
}

export const appKeys = ["f", "t", "w", ",", "d", "k", "=", "-", "0"];

export const isMacClient = () =>
  /Mac|iPhone|iPad|iPod/i.test(navigator.platform);
