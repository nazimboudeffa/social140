import type { Db } from "mongodb";
import { getDb } from "@/lib/db";

export const DAILY_MESSAGE_LIMIT = 1;

const COLLECTION = "dailyMessages";

export class DailyLimitError extends Error {
  constructor() {
    super(
      `Vous avez déjà publié votre message du jour (post ou commentaire). Limite : ${DAILY_MESSAGE_LIMIT} message par jour, réinitialisé à minuit UTC.`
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

/** Vrai si l'utilisateur a déjà utilisé son message du jour (UTC). */
export async function hasUsedDailyMessage(db: Db, userId: string, now = new Date()) {
  const day = getUtcDayKey(now);
  const marker = await db.collection(COLLECTION).findOne({ userId, day }, { projection: { _id: 1 } });
  if (marker) return true;

  // Compatibilité avec les messages créés avant l'activation de la limite.
  const { start, end } = dayBounds(day);
  const createdAt = { $gte: start, $lt: end };
  const [post, comment] = await Promise.all([
    db.collection("posts").findOne({ authorId: userId, createdAt }, { projection: { _id: 1 } }),
    db.collection("comments").findOne({ authorId: userId, createdAt }, { projection: { _id: 1 } }),
  ]);

  return Boolean(post || comment);
}

/**
 * Réserve le message quotidien de l'utilisateur. L'index unique sur
 * { userId, day } empêche deux publications concurrentes le même jour.
 */
export async function reserveDailyMessage(db: Db, userId: string, now = new Date()) {
  if (await hasUsedDailyMessage(db, userId, now)) {
    throw new DailyLimitError();
  }

  const day = getUtcDayKey(now);
  try {
    await db.collection(COLLECTION).insertOne({ userId, day, createdAt: now });
  } catch (error) {
    if (isDuplicateKeyError(error)) throw new DailyLimitError();
    throw error;
  }

  return day;
}

/** Libère la réservation si l'insertion du post/commentaire a échoué. */
export async function releaseDailyMessage(db: Db, userId: string, day: string) {
  await db.collection(COLLECTION).deleteOne({ userId, day });
}

/** État affiché dans l'UI ; l'action serveur reste toujours la source de vérité. */
export async function canUserPostToday(userId: string) {
  try {
    const db = await getDb();
    return !(await hasUsedDailyMessage(db, userId));
  } catch {
    return true;
  }
}
