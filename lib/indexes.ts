import { getDb } from "@/lib/db";

let ensured = false;

export async function ensureIndexes() {
  if (ensured) return;
  const db = await getDb();

  await Promise.all([
    db.collection("posts").createIndex({ createdAt: -1 }),
    db.collection("comments").createIndex({ postId: 1, createdAt: 1 }),
    db.collection("likes").createIndex({ postId: 1, userId: 1 }, { unique: true }),
    db.collection("dailyMessages").createIndex({ userId: 1, day: 1 }, { unique: true }),
    db.collection("likes").createIndex({ postId: 1 }),
    db.collection("users").createIndex({ handle: 1 }, { unique: true, sparse: true }),
    db.collection("users").createIndex({ registrationSlot: 1 }, { unique: true, sparse: true }),
    db.collection("posts").createIndex({ authorId: 1, createdAt: -1 }),
    db.collection("comments").createIndex({ authorId: 1, createdAt: -1 }),
    db.collection("comments").createIndex({ createdAt: 1 }),
  ]);

  ensured = true;
}
