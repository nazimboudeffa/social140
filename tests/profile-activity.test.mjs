import assert from "node:assert/strict";
import test from "node:test";
import { mergeProfileActivity } from "../lib/profile-activity.ts";

test("mélange messages, commentaires et messages suivis du plus récent au plus ancien", () => {
  const posts = [{ id: "own", createdAt: "2026-12-16T12:00:00.000Z" }];
  const comments = [{ id: "comment", createdAt: "2026-12-17T12:00:00.000Z" }];
  const followedPosts = [
    { id: "new", createdAt: "2026-12-18T12:00:00.000Z" },
    { id: "old", createdAt: "2026-12-15T12:00:00.000Z" },
  ];

  assert.deepEqual(
    mergeProfileActivity(posts, comments, followedPosts).map(({ kind, item }) => [kind, item.id]),
    [["post", "new"], ["comment", "comment"], ["post", "own"], ["post", "old"]]
  );
});

test("gère une activité vide et départage les dates identiques", () => {
  assert.deepEqual(mergeProfileActivity([], [], []), []);
  const date = "2026-12-18T12:00:00.000Z";
  assert.deepEqual(
    mergeProfileActivity([{ id: "b", createdAt: date }], [{ id: "a", createdAt: date }], [])
      .map(({ item }) => item.id),
    ["a", "b"]
  );
});

test("intègre les mentions sans dupliquer les posts suivis ou ses propres commentaires", () => {
  const date = "2026-12-18T12:00:00.000Z";
  const ownPost = { id: "own", createdAt: date };
  const followedPost = { id: "followed", createdAt: date };
  const ownComment = { id: "own-comment", createdAt: date };
  const mention = { id: "mention", createdAt: "2026-12-19T12:00:00.000Z" };
  assert.deepEqual(
    mergeProfileActivity(
      [ownPost],
      [ownComment],
      [followedPost],
      [ownPost, followedPost, mention],
      [ownComment]
    ).map(({ item }) => item.id),
    ["mention", "followed", "own", "own-comment"]
  );
});
