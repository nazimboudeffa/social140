import assert from "node:assert/strict";
import test from "node:test";
import { estimateDbSize, formatSize } from "../lib/db-size.ts";

test("estimates profiles, messages and likes from their respective counts", () => {
  assert.deepEqual(estimateDbSize({ profiles: 2, messages: 3, likes: 4 }), {
    profiles: 2048,
    messages: 1500,
    likes: 600,
    total: 4148,
  });
  assert.equal(estimateDbSize({ profiles: 0, messages: 0, likes: 0 }).total, 0);
});

test("formats estimated sizes in French units", () => {
  assert.equal(formatSize(0), "0 o");
  assert.equal(formatSize(1024), "1 Ko");
  assert.equal(formatSize(1.5 * 1024 * 1024), "1,5 Mo");
  assert.equal(formatSize(10 * 1024 * 1024 * 1024), "10 Go");
});
