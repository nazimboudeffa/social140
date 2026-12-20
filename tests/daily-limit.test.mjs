import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (context.parentURL?.startsWith(new URL("../lib/daily-limit.ts", import.meta.url).href)) {
      if (specifier === "@/lib/db") {
        return { url: "data:text/javascript,export function getDb() {}", shortCircuit: true };
      }
      if (specifier === "./constants.ts") {
        const limit = context.parentURL.endsWith("?one") ? 1 : 3;
        return {
          url: `data:text/javascript,export const DAILY_MESSAGE_LIMIT = ${limit}; export const TOTAL_MESSAGE_LIMIT = 140;`,
          shortCircuit: true,
        };
      }
    }
    return nextResolve(specifier, context);
  },
});

const { DailyLimitError, hasUsedDailyMessage, releaseDailyMessage, reserveDailyMessage } =
  await import("../lib/daily-limit.ts");
const singleQuota = await import("../lib/daily-limit.ts?one");

const now = new Date("2026-12-20T12:00:00Z");
const day = "2026-12-20";

function fakeDb({ posts = [], comments = [], marker } = {}) {
  const markers = new Map();
  if (marker) markers.set(`${marker.userId}:${marker.day}`, { ...marker });
  return {
    markers,
    collection(name) {
      if (name === "dailyMessages") {
        return {
          async findOne({ userId, day }) {
            const value = markers.get(`${userId}:${day}`);
            return value && { ...value };
          },
          async updateOne(filter, update, options) {
            const key = `${filter.userId}:${filter.day}`;
            let value = markers.get(key);
            if (options?.upsert) {
              assert.ok(Array.isArray(update));
              if (!value) {
                value = { userId: filter.userId, day: filter.day };
                markers.set(key, value);
              }
              value.count ??= update[0].$set.count.$ifNull[1];
              value.createdAt ??= update[0].$set.createdAt.$ifNull[1];
              return { modifiedCount: 1 };
            }
            if (!value ||
                (filter.count.$lt !== undefined && !(value.count < filter.count.$lt)) ||
                (filter.count.$gt !== undefined && !(value.count > filter.count.$gt))) {
              return { modifiedCount: 0 };
            }
            value.count += update.$inc.count;
            return { modifiedCount: 1 };
          },
        };
      }
      const messages = name === "posts" ? posts : comments;
      assert.ok(name === "posts" || name === "comments");
      return {
        async countDocuments(filter) {
          return messages.filter((message) =>
            message.authorId === filter.authorId &&
            (!filter.createdAt ||
              (message.createdAt >= filter.createdAt.$gte && message.createdAt < filter.createdAt.$lt))
          ).length;
        },
      };
    },
  };
}

test("autorise trois réservations concurrentes au maximum, puis libère uniquement celle échouée", async () => {
  const db = fakeDb();
  const results = await Promise.allSettled(
    Array.from({ length: 8 }, () => reserveDailyMessage(db, "user", now))
  );
  assert.equal(results.filter((result) => result.status === "fulfilled").length, 3);
  for (const result of results.filter((result) => result.status === "rejected")) {
    assert.ok(result.reason instanceof DailyLimitError);
  }
  assert.equal(await hasUsedDailyMessage(db, "user", now), true);
  await releaseDailyMessage(db, "user", day);
  assert.equal(await hasUsedDailyMessage(db, "user", now), false);
  await reserveDailyMessage(db, "user", now);
  await assert.rejects(reserveDailyMessage(db, "user", now), DailyLimitError);
  assert.equal(db.markers.get(`user:${day}`).count, 3);
});

test("préserve le quota actuel d'un message par jour", async () => {
  const db = fakeDb();
  await singleQuota.reserveDailyMessage(db, "user", now);
  assert.equal(await singleQuota.hasUsedDailyMessage(db, "user", now), true);
  await assert.rejects(singleQuota.reserveDailyMessage(db, "user", now), singleQuota.DailyLimitError);
});

test("reprend les anciens messages et marqueurs sans oublier une publication supprimée", async () => {
  const db = fakeDb({
    marker: { userId: "user", day, createdAt: now },
    posts: [{ authorId: "user", createdAt: now }],
    comments: [{ authorId: "user", createdAt: now }],
  });
  assert.equal(await hasUsedDailyMessage(db, "user", now), false);
  await reserveDailyMessage(db, "user", now);
  assert.equal(await hasUsedDailyMessage(db, "user", now), true);
  assert.equal(db.markers.get(`user:${day}`).count, 3);

  const deleted = fakeDb({ marker: { userId: "user", day, createdAt: now } });
  await reserveDailyMessage(deleted, "user", now);
  assert.equal(deleted.markers.get(`user:${day}`).count, 2);
});

test("compte les anciens messages sans marqueur et sépare les journées UTC", async () => {
  const db = fakeDb({
    posts: [
      { authorId: "user", createdAt: now },
      { authorId: "user", createdAt: new Date("2026-12-19T23:59:59Z") },
    ],
    comments: [{ authorId: "user", createdAt: now }],
  });
  await reserveDailyMessage(db, "user", now);
  assert.equal(db.markers.get(`user:${day}`).count, 3);
  await assert.rejects(reserveDailyMessage(db, "user", now), DailyLimitError);
  const nextDay = new Date("2026-12-21T00:00:00Z");
  assert.equal(await hasUsedDailyMessage(db, "user", nextDay), false);
  await reserveDailyMessage(db, "user", nextDay);
});
