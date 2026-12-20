import assert from "node:assert/strict";
import test from "node:test";
import { MAX_USERS } from "../lib/constants.ts";
import { canSignIn, createUserWithinLimit, UserLimitError } from "../lib/user-limit.ts";

function fakeUsers(initialUsers = []) {
  const users = [...initialUsers];
  const collection = {
    async findOne({ email }) {
      return users.find((user) => user.email === email) ?? null;
    },
    find({ registrationSlot }) {
      const snapshot = users.filter((user) =>
        user.registrationSlot >= registrationSlot.$gte &&
        user.registrationSlot < registrationSlot.$lt
      ).map(({ registrationSlot }) => ({ registrationSlot }));
      return { async toArray() { return snapshot; } };
    },
    async countDocuments() {
      return users.length;
    },
  };
  return {
    users,
    db: {
      collection(name) {
        assert.equal(name, "users");
        return collection;
      },
    },
    async insert(email, slot) {
      if (users.some((user) => user.registrationSlot === slot)) {
        throw { code: 11000, keyPattern: { registrationSlot: 1 } };
      }
      const user = { email, registrationSlot: slot };
      users.push(user);
      return user;
    },
  };
}

test("à 10 000 comptes, autorise les comptes existants et refuse les nouveaux", async () => {
  const existing = Array.from({ length: MAX_USERS }, (_, i) => ({ email: `user${i}@example.test` }));
  const { db } = fakeUsers(existing);
  assert.equal(await canSignIn(db, "user0@example.test", MAX_USERS), true);
  assert.equal(await canSignIn(db, "new@example.test", MAX_USERS), false);
  await assert.rejects(createUserWithinLimit(db, MAX_USERS, () => {
    throw new Error("La création ne doit pas être appelée");
  }), UserLimitError);
});

test("à 9 999 comptes, une seule inscription simultanée obtient la dernière place", async () => {
  const existing = Array.from({ length: MAX_USERS - 1 }, (_, i) => ({ email: `user${i}@example.test` }));
  const store = fakeUsers(existing);
  const results = await Promise.allSettled([
    createUserWithinLimit(store.db, MAX_USERS, (slot) => store.insert("first@example.test", slot)),
    createUserWithinLimit(store.db, MAX_USERS, (slot) => store.insert("second@example.test", slot)),
  ]);
  assert.equal(results.filter((result) => result.status === "fulfilled").length, 1);
  assert.ok(results.find((result) => result.status === "rejected").reason instanceof UserLimitError);
  assert.equal(store.users.length, MAX_USERS);
});

test("des inscriptions simultanées ne dépassent pas la limite, même avec des comptes anciens", async () => {
  const store = fakeUsers([{ email: "ancien@example.test" }]);
  const results = await Promise.allSettled(
    Array.from({ length: 10 }, (_, i) =>
      createUserWithinLimit(store.db, 3, (slot) => store.insert(`user${i}@example.test`, slot))
    )
  );
  assert.equal(results.filter((result) => result.status === "fulfilled").length, 2);
  for (const result of results.filter((result) => result.status === "rejected")) {
    assert.ok(result.reason instanceof UserLimitError);
  }
  assert.equal(store.users.length, 3);
  assert.deepEqual(store.users.slice(1).map((user) => user.registrationSlot).sort(), [0, 1]);
});

test("réutilise un emplacement libre et tient compte d'une limite réduite", async () => {
  const store = fakeUsers([
    { email: "ancien@example.test" },
    { email: "user@example.test", registrationSlot: 2 },
  ]);
  assert.equal(await canSignIn(store.db, "new@example.test", 3), true);
  const user = await createUserWithinLimit(store.db, 3, (slot) => store.insert("new@example.test", slot));
  assert.equal(user.registrationSlot, 0);
  await assert.rejects(createUserWithinLimit(store.db, 2, () => {
    throw new Error("La création ne doit pas être appelée");
  }), UserLimitError);
});

test("transmet les erreurs de base de données et les autres conflits d'unicité", async () => {
  const store = fakeUsers();
  const duplicateEmail = { code: 11000, keyPattern: { email: 1 } };
  await assert.rejects(
    createUserWithinLimit(store.db, 3, async () => { throw duplicateEmail; }),
    (error) => error === duplicateEmail
  );
  const failure = new Error("Base indisponible");
  await assert.rejects(
    canSignIn({ collection() { throw failure; } }, "user@example.test", 3),
    (error) => error === failure
  );
});
