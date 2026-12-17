import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import { ensureIndexes } from "@/lib/indexes";
import { isUsernameReserved } from "@/lib/reserved-usernames";

export function normalizeHandle(input: unknown) {
  const raw = typeof input === "string" ? input.trim() : "";
  // lettres/chiffres/underscore, 2-20 caractères
  const handle = raw.replace(/^@+/, "");
  if (!/^[a-zA-Z0-9_]{2,20}$/.test(handle)) {
    throw new Error("Le pseudo doit faire 2-20 caractères (lettres, chiffres, _).");
  }
  if (isUsernameReserved(handle)) {
    throw new Error("Ce nom d'utilisateur est réservé, choisissez-en un autre.");
  }
  return handle.toLowerCase();
}

export function normalizeBio(input: unknown) {
  const raw = typeof input === "string" ? input : "";
  const bio = raw.replace(/\s+/g, " ").trim();
  const count = [...new Intl.Segmenter("fr", { granularity: "grapheme" }).segment(bio)].length;
  if (count > 140) throw new Error("La bio dépasse 140 caractères.");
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

  if (/^[a-z0-9_]{2,20}$/.test(raw)) {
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
