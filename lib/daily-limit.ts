import type { Db } from "mongodb";
import { getDb } from "@/lib/db";
import { DAILY_MESSAGE_LIMIT, TOTAL_MESSAGE_LIMIT } from "./constants.ts";


const COLLECTION = "dailyMessages";

export class TotalLimitError extends Error {
  constructor() {
    super(`Vous avez atteint la limite de ${TOTAL_MESSAGE_LIMIT} messages (posts et commentaires confondus).`);
    this.name = "TotalLimitError";
  }
}

/** Vrai si l'utilisateur a atteint le quota total de posts + commentaires. */
export async function hasReachedTotalLimit(db: Db, userId: string) {
  const [posts, comments] = await Promise.all([
    db.collection("posts").countDocuments({ authorId: userId }),
    db.collection("comments").countDocuments({ authorId: userId }),
  ]);
  return posts + comments >= TOTAL_MESSAGE_LIMIT;
}

export class DailyLimitError extends Error {
  constructor() {
    super(
      `Vous avez atteint la limite de ${DAILY_MESSAGE_LIMIT} message(s) par jour (posts et commentaires confondus), réinitialisée à minuit UTC.`
    );
    this.name = "DailyLimitError";
  }
}

function getUtcDayKey(now: Date) {
  return now.toISOString().slice(0, 10);
}

function dayBounds(day: string) {
  const start = new Date(`${day}T00:00:00.000Z`);
  const end = new Date(start.getTime() + 86_400_000);
  return { start, end };
}

function isDuplicateKeyError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === 11000
  );
}

async function getDailyMessageCount(db: Db, userId: string, day: string) {
  const marker = await db.collection(COLLECTION).findOne({ userId, day });
  if (typeof marker?.count === "number") return marker.count;

  // Les anciens marqueurs ne contiennent pas de compteur.
  const { start, end } = dayBounds(day);
  const createdAt = { $gte: start, $lt: end };
  const [posts, comments] = await Promise.all([
    db.collection("posts").countDocuments({ authorId: userId, createdAt }),
    db.collection("comments").countDocuments({ authorId: userId, createdAt }),
  ]);

  return Math.max(marker ? 1 : 0, posts + comments);
}

/** Vrai si l'utilisateur a atteint son quota quotidien (UTC). */
export async function hasUsedDailyMessage(db: Db, userId: string, now = new Date()) {
  return (await getDailyMessageCount(db, userId, getUtcDayKey(now))) >= DAILY_MESSAGE_LIMIT;
}

/**
 * Réserve une place dans le quota quotidien avec un incrément atomique.
 * L'index unique sur { userId, day } garantit un seul compteur par jour.
 */
export async function reserveDailyMessage(db: Db, userId: string, now = new Date()) {
  if (await hasReachedTotalLimit(db, userId)) {
    throw new TotalLimitError();
  }
  const day = getUtcDayKey(now);
  const count = await getDailyMessageCount(db, userId, day);
  const counters = db.collection(COLLECTION);
  try {
    await counters.updateOne(
      { userId, day },
      [{ $set: { count: { $ifNull: ["$count", count] }, createdAt: { $ifNull: ["$createdAt", now] } } }],
      { upsert: true }
    );
  } catch (error) {
    if (!isDuplicateKeyError(error)) throw error;
  }

  const result = await counters.updateOne(
    { userId, day, count: { $lt: DAILY_MESSAGE_LIMIT } },
    { $inc: { count: 1 } }
  );
  if (result.modifiedCount !== 1) throw new DailyLimitError();

  return day;
}

/** Libère la réservation si l'insertion du post/commentaire a échoué. */
export async function releaseDailyMessage(db: Db, userId: string, day: string) {
  await db.collection(COLLECTION).updateOne(
    { userId, day, count: { $gt: 0 } },
    { $inc: { count: -1 } }
  );
}

export type PostingStatus = "ok" | "daily-limit" | "total-limit";

/** État affiché dans l'UI ; l'action serveur reste toujours la source de vérité. */
export async function getPostingStatus(userId: string): Promise<PostingStatus> {
  try {
    const db = await getDb();
    if (await hasReachedTotalLimit(db, userId)) return "total-limit";
    if (await hasUsedDailyMessage(db, userId)) return "daily-limit";
    return "ok";
  } catch {
    return "ok";
  }
}

export async function canUserPostToday(userId: string) {
  return (await getPostingStatus(userId)) === "ok";
}
