import { ObjectId, type Db } from "mongodb";
import { isSuperAdminEmail } from "./super-admin.ts";

export async function getRecentAdminUsers(db: Db) {
  const users = await db.collection<{ _id: ObjectId; handle?: string; email?: string | null }>("users")
    .find({}, { projection: { handle: 1, name: 1, email: 1 } })
    .sort({ _id: -1 })
    .limit(20)
    .toArray();
  return users.map(({ email, ...user }) => ({ ...user, isSuperAdmin: isSuperAdminEmail(email) }));
}

export async function hasAdminAccess(db: Db, userId: string, email?: string | null): Promise<boolean> {
  if (!ObjectId.isValid(userId)) return false;
  if (isSuperAdminEmail(email)) return true;
  const role = await db.collection("adminRoles").findOne(
    { _id: new ObjectId(userId) },
    { projection: { _id: 1 } }
  );
  return role !== null;
}

export async function updateAdminRole(db: Db, id: FormDataEntryValue | null, action: FormDataEntryValue | null) {
  if (typeof id !== "string" || !ObjectId.isValid(id) || (action !== "grant" && action !== "revoke")) {
    throw new Error("Demande de modification du rôle invalide.");
  }

  const userId = new ObjectId(id);
  const user = await db.collection("users").findOne({ _id: userId }, { projection: { email: 1 } });
  if (!user || isSuperAdminEmail(user.email)) {
    throw new Error("Impossible de modifier le rôle de cet utilisateur.");
  }

  if (action === "grant") {
    await db.collection("adminRoles").updateOne(
      { _id: userId },
      { $setOnInsert: { _id: userId } },
      { upsert: true }
    );
  } else {
    await db.collection("adminRoles").deleteOne({ _id: userId });
  }
}

export async function isBlocked(db: Db, userId: string): Promise<boolean> {
  if (!ObjectId.isValid(userId)) return false;
  const blocked = await db.collection("blockedUsers").findOne(
    { _id: new ObjectId(userId) },
    { projection: { _id: 1 } }
  );
  return blocked !== null;
}

export async function updateBlock(db: Db, id: FormDataEntryValue | null, action: FormDataEntryValue | null) {
  if (typeof id !== "string" || !ObjectId.isValid(id) || (action !== "block" && action !== "unblock")) {
    throw new Error("Demande de blocage invalide.");
  }

  const userId = new ObjectId(id);
  const user = await db.collection("users").findOne({ _id: userId }, { projection: { email: 1 } });
  if (!user || isSuperAdminEmail(user.email)) {
    throw new Error("Impossible de bloquer cet utilisateur.");
  }
  const adminRole = await db.collection("adminRoles").findOne({ _id: userId }, { projection: { _id: 1 } });
  if (adminRole) {
    throw new Error("Impossible de bloquer un administrateur.");
  }

  if (action === "block") {
    await db.collection("blockedUsers").updateOne(
      { _id: userId },
      { $setOnInsert: { _id: userId, blockedAt: new Date() } },
      { upsert: true }
    );
  } else {
    await db.collection("blockedUsers").deleteOne({ _id: userId });
  }
}
