import assert from "node:assert/strict";
import test from "node:test";
import { ObjectId } from "mongodb";
import { getFollowedPosts, getFollowedProfiles, setFollowing } from "../lib/following.ts";

function fakeDb(ids) {
  const users = new Map(ids.map((id) => [id, { _id: new ObjectId(id) }]));
  return {
    users,
    collection() {
      return {
        async findOne(filter) {
          return users.get(filter._id.toHexString()) ?? null;
        },
        async updateOne(filter, update) {
          const user = users.get(filter._id.toHexString());
          if (!user) return { matchedCount: 0 };
          const following = user.followingIds ?? [];
          if (update.$addToSet) {
            assert.deepEqual(filter.$expr, {
              $lt: [{ $size: { $ifNull: ["$followingIds", []] } }, 7],
            });
            const target = update.$addToSet.followingIds;
            assert.equal(filter.followingIds.$ne, target);
            if (following.includes(target) || following.length >= 7) return { matchedCount: 0 };
            user.followingIds = [...following, target];
          } else {
            user.followingIds = following.filter((id) => id !== update.$pull.followingIds);
          }
          return { matchedCount: 1 };
        },
        find(filter) {
          return {
            project() {
              return {
                async toArray() {
                  return filter._id.$in.map((id) => users.get(id.toHexString())).filter(Boolean);
                },
              };
            },
          };
        },
      };
    },
  };
}

test("sept abonnements maximum, avec désabonnement puis nouvel abonnement", async () => {
  const ids = Array.from({ length: 9 }, () => new ObjectId().toHexString());
  const [user, ...targets] = ids;
  const db = fakeDb(ids);
  for (const target of targets.slice(0, 7)) {
    assert.equal((await setFollowing(db, user, target, true)).error, null);
  }
  assert.match((await setFollowing(db, user, targets[7], true)).error, /7 profils maximum/);
  assert.equal((await setFollowing(db, user, targets[0], true)).error, null);
  assert.equal((await setFollowing(db, user, targets[0], false)).error, null);
  assert.equal((await setFollowing(db, user, targets[7], true)).error, null);
  assert.equal((await getFollowedProfiles(db, user)).length, 7);
});

test("les demandes simultanées ne dépassent pas la limite", async () => {
  const ids = Array.from({ length: 10 }, () => new ObjectId().toHexString());
  const [user, ...targets] = ids;
  const db = fakeDb(ids);
  const results = await Promise.all(targets.map((target) => setFollowing(db, user, target, true)));
  assert.equal(results.filter((result) => result.error === null).length, 7);
  assert.equal((await getFollowedProfiles(db, user)).length, 7);
});

test("refuse son propre compte et les profils inexistants, et conserve les abonnements supprimés désabonnables", async () => {
  const user = new ObjectId().toHexString();
  const target = new ObjectId().toHexString();
  const db = fakeDb([user, target]);
  assert.match((await setFollowing(db, user, user, true)).error, /propre profil/);
  assert.match((await setFollowing(db, user, new ObjectId().toHexString(), true)).error, /introuvable/);
  assert.match((await setFollowing(db, user, "invalide", true)).error, /invalide/);
  await setFollowing(db, user, target, true);
  db.users.delete(target);
  assert.deepEqual(await getFollowedProfiles(db, user), [{
    id: target,
    handle: undefined,
    name: "Profil indisponible",
    available: false,
  }]);
  assert.equal((await setFollowing(db, user, target, false)).error, null);
  assert.deepEqual(await getFollowedProfiles(db, user), []);
});

test("les messages des abonnements ne sont jamais chargés pour un visiteur", async () => {
  const owner = new ObjectId().toHexString();
  const visitor = new ObjectId().toHexString();
  const db = { collection() { throw new Error("La base ne doit pas être consultée"); } };
  assert.deepEqual(await getFollowedPosts(db, owner, visitor), []);
  assert.deepEqual(await getFollowedPosts(db, owner), []);
});

test("seuls les 50 messages les plus récents des abonnements sont chargés", async () => {
  const owner = new ObjectId().toHexString();
  const followed = [new ObjectId().toHexString(), new ObjectId().toHexString()];
  const stranger = new ObjectId().toHexString();
  const posts = Array.from({ length: 60 }, (_, index) => ({
    authorId: index % 2 ? followed[0] : followed[1],
    createdAt: new Date(index * 1000),
  }));
  posts.push({ authorId: stranger, createdAt: new Date(100000) });
  posts.push({ authorId: owner, createdAt: new Date(101000) });
  const db = {
    collection(name) {
      if (name === "users") {
        return {
          async findOne(filter) {
            assert.equal(filter._id.toHexString(), owner);
            return { followingIds: followed };
          },
        };
      }
      assert.equal(name, "posts");
      return {
        find(filter) {
          assert.deepEqual(filter, { authorId: { $in: followed } });
          return {
            sort(order) {
              assert.deepEqual(order, { createdAt: -1 });
              return {
                limit(limit) {
                  assert.equal(limit, 50);
                  return {
                    async toArray() {
                      return posts.filter((post) => followed.includes(post.authorId))
                        .sort((a, b) => b.createdAt - a.createdAt)
                        .slice(0, limit);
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
  const result = await getFollowedPosts(db, owner, owner);
  assert.equal(result.length, 50);
  assert.equal(result[0].createdAt.getTime(), 59000);
  assert.equal(result[49].createdAt.getTime(), 10000);
  assert.ok(result.every((post) => followed.includes(post.authorId)));
});

test("aucune requête de messages lorsqu'aucun profil n'est suivi", async () => {
  const owner = new ObjectId().toHexString();
  const db = {
    collection(name) {
      assert.equal(name, "users");
      return { async findOne() { return {}; } };
    },
  };
  assert.deepEqual(await getFollowedPosts(db, owner, owner), []);
});
