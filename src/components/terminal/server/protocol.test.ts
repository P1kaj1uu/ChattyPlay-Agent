import { test } from "node:test";
import assert from "node:assert/strict";
import { parseMessage } from "./protocol";
test("accepts terminal input including control characters", () => {
  assert.deepEqual(
    parseMessage(JSON.stringify({ type: "input", data: "\u0003ls\r" })),
    { type: "input", data: "\u0003ls\r" },
  );
});
test("rejects invalid, oversized and out of range messages", () => {
  for (const value of [
    "{",
    "null",
    '{"type":"resize","cols":0,"rows":24}',
    '{"type":"resize","cols":80,"rows":9999}',
    '{"type":"resize","cols":2.5,"rows":24}',
    JSON.stringify({ type: "input", data: "a".repeat(65537) }),
  ])
    assert.equal(parseMessage(value), null);
});
test("accepts valid resizing", () => {
  assert.deepEqual(parseMessage('{"type":"resize","cols":120,"rows":30}'), {
    type: "resize",
    cols: 120,
    rows: 30,
  });
});
