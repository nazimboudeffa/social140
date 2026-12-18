import assert from "node:assert/strict";
import test from "node:test";
import { getMentionedMessages, mentionSearchPattern } from "../lib/mentions.ts";

test("reconnaît une mention complète sans confondre pseudo plus long ou adresse e-mail", () => {
  const pattern = mentionSearchPattern("Alice_1");
  for (const text of ["@alice_1 bonjour", "Salut (@ALICE_1) !", "Bonjour, @Alice_1."]) {
    assert.match(text, pattern);
  }
  for (const text of ["@alice_12", "@alice_1é", "nom@alice_1.fr", "pré@alice_1", "@@alice_1"]) {
    assert.doesNotMatch(text, pattern);
  }
  assert.throws(() => mentionSearchPattern("ali.*"), /Pseudo invalide/);
});

test("charge les mentions des posts et commentaires uniquement pour le propriétaire", async () => {
  const data = {
    posts: Array.from({ length: 55 }, (_, i) => ({
      content: i === 54 ? "@alice2" : "@ALICE",
      createdAt: new Date(i * 1000),
    })),
    comments: [{ content: "Bonjour @alice !", createdAt: new Date(0) }],
  };
  const requested = [];
  const db = {
    collection(name) {
      requested.push(name);
      return {
        find(filter) {
          return {
            sort(order) {
              assert.deepEqual(order, { createdAt: -1, _id: -1 });
              return {
                limit(limit) {
                  return {
                    async toArray() {
                      return data[name].filter((item) => filter.content.$regex.test(item.content))
                        .sort((a, b) => b.createdAt - a.createdAt).slice(0, limit);
                    },
                  };
                },
              };
            },
          };
        },
      };
    },
  };

  await assert.rejects(getMentionedMessages(db, "owner", undefined, "alice"), /non autorisé/);
  await assert.rejects(getMentionedMessages(db, "owner", "visitor", "alice"), /non autorisé/);
  assert.deepEqual(requested, []);

  const result = await getMentionedMessages(db, "owner", "owner", "alice");
  assert.deepEqual(requested, ["posts", "comments"]);
  assert.equal(result.posts.length, 50);
  assert.equal(result.posts[0].createdAt.getTime(), 53000);
  assert.equal(result.comments.length, 1);
});
