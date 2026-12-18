import { randomInt } from "node:crypto";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import { ensureIndexes } from "@/lib/indexes";
import { isUsernameReserved } from "@/lib/reserved-usernames";
import { charCount } from "@/lib/text";
import { HANDLE_MAX_LENGTH, HANDLE_MIN_LENGTH, MAX_BIO_LENGTH } from "./constants.ts";

export function normalizeHandle(input: unknown) {
  const raw = typeof input === "string" ? input.trim() : "";
  // lettres/chiffres/underscore, longueur bornée par les constantes
  const handle = raw.replace(/^@+/, "");
  const pattern = new RegExp(`^[a-zA-Z0-9_]{${HANDLE_MIN_LENGTH},${HANDLE_MAX_LENGTH}}$`);
  if (!pattern.test(handle)) {
    throw new Error(
      `Le pseudo doit faire ${HANDLE_MIN_LENGTH}-${HANDLE_MAX_LENGTH} caractères (lettres, chiffres, _).`
    );
  }
  if (isUsernameReserved(handle)) {
    throw new Error("Ce nom d'utilisateur est réservé, choisissez-en un autre.");
  }
  return handle.toLowerCase();
}

export function normalizeBio(input: unknown) {
  const raw = typeof input === "string" ? input : "";
  const bio = raw.replace(/\s+/g, " ").trim();
  if (charCount(bio) > MAX_BIO_LENGTH) {
    throw new Error(`La bio dépasse ${MAX_BIO_LENGTH} caractères.`);
  }
  return bio;
}

export async function getUserById(userId: string) {
  if (!ObjectId.isValid(userId)) return null;
  await ensureIndexes();
  const db = await getDb();
  return db.collection("users").findOne(
    { _id: new ObjectId(userId) },
    { projection: { name: 1, email: 1, handle: 1, bio: 1, avatarId: 1, bannerId: 1 } }
  );
}

export async function getUserByHandle(handle: string) {
  const normalized = normalizeHandle(handle);
  await ensureIndexes();
  const db = await getDb();
  return db.collection("users").findOne(
    { handle: normalized },
    { projection: { name: 1, email: 1, handle: 1, bio: 1, avatarId: 1, bannerId: 1 } }
  );
}

export async function getPublicProfileByHandleOrId(slug: string) {
  await ensureIndexes();
  const db = await getDb();
  const raw = slug.trim().replace(/^@+/, "").toLowerCase();

  if (new RegExp(`^[a-z0-9_]{${HANDLE_MIN_LENGTH},${HANDLE_MAX_LENGTH}}$`).test(raw)) {
    const byHandle = await db.collection("users").findOne(
      { handle: raw },
      { projection: { name: 1, email: 1, handle: 1, bio: 1, avatarId: 1, bannerId: 1 } }
    );
    if (byHandle) return byHandle;
  }

  if (ObjectId.isValid(slug)) {
    return db.collection("users").findOne(
      { _id: new ObjectId(slug) },
      { projection: { name: 1, email: 1, handle: 1, bio: 1, avatarId: 1, bannerId: 1 } }
    );
  }

  return null;
}

const HANDLE_ALPHABET = "abcdefghijklmnopqrstuvwxyz0123456789";

export function generateRandomHandle() {
  let suffix = "";
  for (let i = 0; i < 6; i++) suffix += HANDLE_ALPHABET[randomInt(HANDLE_ALPHABET.length)];
  return `user_${suffix}`;
}

/** Attribue un pseudo aléatoire unique (lettres + chiffres) à un utilisateur qui n'en a pas encore. */
export async function ensureUserHandle(userId: string): Promise<string | undefined> {
  if (!ObjectId.isValid(userId)) return undefined;
  await ensureIndexes();
  const db = await getDb();
  const users = db.collection("users");
  const _id = new ObjectId(userId);

  for (let attempt = 0; attempt < 10; attempt++) {
    const existing = await users.findOne({ _id }, { projection: { handle: 1 } });
    if (!existing) return undefined;
    if (existing.handle) return existing.handle as string;

    const handle = generateRandomHandle();
    if (isUsernameReserved(handle)) continue;
    try {
      const result = await users.updateOne(
        { _id, handle: { $exists: false } },
        { $set: { handle, name: handle } }
      );
      if (result.modifiedCount === 1) return handle;
    } catch (error) {
      // 11000 = pseudo déjà pris (index unique) : on retente avec un autre tirage.
      if ((error as { code?: number }).code !== 11000) throw error;
    }
  }
  return undefined;
}

export async function updateUserProfile(
  userId: string,
  data: { handle: string; bio: string; avatarId: string; bannerId: string }
) {
  if (!ObjectId.isValid(userId)) throw new Error("Utilisateur invalide.");
  await ensureIndexes();
  const db = await getDb();
  const users = db.collection("users");

  const existing = await users.findOne(
    { handle: data.handle, _id: { $ne: new ObjectId(userId) } },
    { projection: { _id: 1 } }
  );
  if (existing) throw new Error("Ce pseudo est déjà pris.");

  await users.updateOne(
    { _id: new ObjectId(userId) },
    {
      $set: {
        handle: data.handle,
        name: data.handle, // name = username affiché
        bio: data.bio,
        avatarId: data.avatarId,
        bannerId: data.bannerId,
      },
    }
  );
}
