import assert from "node:assert/strict";
import test from "node:test";
import { ObjectId } from "mongodb";
import { getMostActiveUsers } from "../lib/active-users.ts";

function fakeDb(posts, users) {
  return {
    collection(name) {
      assert.equal(name, "posts");
      return {
        aggregate(pipeline) {
          let rows = posts;
          for (const stage of pipeline) {
            if (stage.$group) {
              assert.deepEqual(stage.$group, { _id: "$authorId", count: { $sum: 1 } });
              const counts = new Map();
              for (const post of rows) {
                counts.set(post.authorId, (counts.get(post.authorId) ?? 0) + 1);
              }
              rows = Array.from(counts, ([_id, count]) => ({ _id, count }));
            } else if (stage.$set) {
              assert.deepEqual(stage.$set.userId.$convert, {
                input: "$_id", to: "objectId", onError: null, onNull: null,
              });
              rows = rows.map((row) => ({
                ...row,
                userId: ObjectId.isValid(row._id) ? row._id : null,
              }));
            } else if (stage.$lookup) {
              assert.deepEqual(stage.$lookup, {
                from: "users", localField: "userId", foreignField: "_id", as: "user",
              });
              rows = rows.map((row) => ({
                ...row,
                user: users.filter((user) => user._id === row.userId),
              }));
            } else if (stage.$unwind) {
              assert.equal(stage.$unwind, "$user");
              rows = rows.flatMap((row) => row.user.map((user) => ({ ...row, user })));
            } else if (stage.$sort) {
              const keys = Object.entries(stage.$sort);
              rows.sort((a, b) => {
                for (const [key, direction] of keys) {
                  if (a[key] !== b[key]) return (a[key] < b[key] ? -1 : 1) * direction;
                }
                return 0;
              });
            } else if (stage.$limit) {
              rows = rows.slice(0, stage.$limit);
            } else if (stage.$project) {
              rows = rows.map(({ user, count }) => ({
                id: user._id,
                handle: user.handle,
                name: user.name,
                count,
              }));
            } else {
              throw new Error("Étape d'agrégation inattendue.");
            }
          }
          return { async toArray() { return rows; } };
        },
      };
    },
  };
}

test("classe les profils selon les posts conservés et limite aux 140 premiers profils existants", async () => {
  const users = Array.from({ length: 142 }, (_, index) => ({
    _id: new ObjectId(index.toString(16).padStart(24, "0")).toHexString(),
    handle: `user_${index}`,
  }));
  const posts = users.map((user) => ({ authorId: user._id }));
  posts.push({ authorId: users[141]._id }, { authorId: users[141]._id });
  posts.push(...Array.from({ length: 4 }, () => ({ authorId: "invalid" })));
  posts.push(...Array.from({ length: 4 }, () => ({ authorId: "ffffffffffffffffffffffff" })));

  const result = await getMostActiveUsers(fakeDb(posts, users));
  assert.equal(result.length, 140);
  assert.deepEqual(result[0], {
    id: users[141]._id,
    handle: "user_141",
    name: undefined,
    count: 3,
  });
  assert.equal(result[1].id, users[0]._id);
  assert.equal(result[139].id, users[138]._id);
});

test("renvoie une liste vide sans posts et transmet les erreurs de base de données", async () => {
  assert.deepEqual(await getMostActiveUsers(fakeDb([], [])), []);
  const db = { collection() { throw new Error("Base indisponible"); } };
  await assert.rejects(getMostActiveUsers(db), /Base indisponible/);
});
