import type { Db } from "mongodb";

export class UserLimitError extends Error {
  constructor(limit: number) {
    super(`La limite de ${limit} comptes est atteinte.`);
    this.name = "UserLimitError";
  }
}

export async function canSignIn(db: Db, email: string, limit: number) {
  const users = db.collection("users");
  if (await users.findOne({ email }, { projection: { _id: 1 }, readPreference: "primary" })) return true;
  return (await users.countDocuments({}, { readPreference: "primary" })) < limit;
}

function isSlotConflict(error: unknown) {
  if (typeof error !== "object" || error === null || !("code" in error) || error.code !== 11000) {
    return false;
  }
  if (!("keyPattern" in error) || typeof error.keyPattern !== "object" || error.keyPattern === null) {
    return false;
  }
  return "registrationSlot" in error.keyPattern && error.keyPattern.registrationSlot === 1;
}

export async function createUserWithinLimit<T>(
  db: Db,
  limit: number,
  createUser: (slot: number) => Promise<T>
) {
  const users = db.collection("users");

  while (true) {
    // Lire les emplacements avant le nombre : les créations concurrentes
    // au même niveau se disputent le même emplacement unique.
    const occupied = await users.find(
      { registrationSlot: { $gte: 0, $lt: limit } },
      { projection: { registrationSlot: 1 }, readPreference: "primary" }
    ).toArray();
    if ((await users.countDocuments({}, { readPreference: "primary" })) >= limit) throw new UserLimitError(limit);

    const slots = new Set(occupied.map((user) => user.registrationSlot));
    let slot = 0;
    while (slot < limit && slots.has(slot)) slot++;
    if (slot === limit) continue;

    try {
      return await createUser(slot);
    } catch (error) {
      if (!isSlotConflict(error)) throw error;
    }
  }
}
