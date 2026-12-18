import assert from "node:assert/strict";
import test from "node:test";
import { ObjectId } from "mongodb";
import { getFollowingGraph } from "../lib/graph.ts";

function fakeDb(users) {
  return {
    collection() {
      return {
        find(query) {
          const ids = new Set(query._id.$in.map((id) => id.toString()));
          return {
            toArray: async () => users.filter((user) => ids.has(user._id.toString())),
          };
        },
      };
    },
  };
}

test("walks the following graph from the user, level by level", async () => {
  const a = new ObjectId();
  const b = new ObjectId();
  const c = new ObjectId();
  const d = new ObjectId();
  const users = [
    { _id: a, handle: "a", followingIds: [b.toString(), c.toString()] },
    { _id: b, handle: "b", followingIds: [c.toString(), d.toString()] },
    { _id: c, handle: "c", followingIds: [a.toString()] },
    { _id: d, handle: "d", followingIds: [] },
  ];

  const graph = await getFollowingGraph(fakeDb(users), a.toString());

  assert.equal(graph.nodes.length, 4);
  assert.equal(graph.truncated, false);
  const depth = Object.fromEntries(graph.nodes.map((node) => [node.handle, node.depth]));
  assert.deepEqual(depth, { a: 0, b: 1, c: 1, d: 2 });
  assert.equal(graph.nodes.find((node) => node.handle === "a").isSelf, true);
  assert.equal(graph.edges.length, 5);
});

test("ignores followed ids that no longer exist", async () => {
  const a = new ObjectId();
  const ghost = new ObjectId();
  const users = [{ _id: a, handle: "a", followingIds: [ghost.toString()] }];

  const graph = await getFollowingGraph(fakeDb(users), a.toString());

  assert.equal(graph.nodes.length, 1);
  assert.equal(graph.edges.length, 0);
});
