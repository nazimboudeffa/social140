import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import { ensureIndexes } from "@/lib/indexes";

export function normalizeHandle(input: unknown) {
  const raw = typeof input === "string" ? input.trim() : "";
  // lettres/chiffres/underscore, 2-20 caractères
  const handle = raw.replace(/^@+/, "");
  if (!/^[a-zA-Z0-9_]{2,20}$/.test(handle)) {
    throw new Error("Le pseudo doit faire 2-20 caractères (lettres, chiffres, _).");
  }
  return handle.toLowerCase();
}

export async function getUserById(userId: string) {
  if (!ObjectId.isValid(userId)) return null;
  await ensureIndexes();
  const db = await getDb();
  return db.collection("users").findOne(
    { _id: new ObjectId(userId) },
    { projection: { name: 1, email: 1, handle: 1, type: 1 } }
  );
}

export async function updateUserHandle(userId: string, handle: string) {
  if (!ObjectId.isValid(userId)) throw new Error("Utilisateur invalide.");
  await ensureIndexes();
  const db = await getDb();
  const users = db.collection("users");

  const existing = await users.findOne({ handle, _id: { $ne: new ObjectId(userId) } }, { projection: { _id: 1 } });
  if (existing) throw new Error("Ce pseudo est déjà pris.");

  await users.updateOne(
    { _id: new ObjectId(userId) },
    { $set: { handle, name: handle } } // on utilise name comme username affiché
  );
}
