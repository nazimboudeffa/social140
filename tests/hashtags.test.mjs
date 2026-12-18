import assert from "node:assert/strict";
import test from "node:test";
import {
  extractHashtags,
  hashtagSearchPattern,
  isValidHashtag,
  rankPopularHashtags,
} from "../lib/hashtags.ts";

test("extracts accented, numeric and underscored hashtags with their positions", () => {
  assert.deepEqual(
    extractHashtags("Salut #Été_2026 et #social140!"),
    [
      { tag: "Été_2026", index: 6, length: 9 },
      { tag: "social140", index: 19, length: 10 },
    ]
  );
});

test("hashtag search matches full tags case-insensitively, not longer tags", () => {
  const pattern = hashtagSearchPattern("chat");
  assert.match("Un #CHAT ici", pattern);
  assert.doesNotMatch("Un #chats ici", pattern);
  assert.doesNotMatch("Un #chat_mignon ici", pattern);
});

test("validates route hashtag values", () => {
  assert.equal(isValidHashtag("été_2026"), true);
  assert.equal(isValidHashtag("tag invalide"), false);
  assert.equal(isValidHashtag(""), false);
});

test("ranks popular hashtags, combines casing variants and limits results", () => {
  assert.deepEqual(
    rankPopularHashtags([
      { tag: "Chat", count: 2 },
      { tag: "chat", count: 3 },
      { tag: "été", count: 4 },
    ], 1),
    [{ tag: "chat", count: 5 }]
  );
});
