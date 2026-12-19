import { ObjectId, type Db } from "mongodb";
import { isSuperAdminEmail } from "./super-admin.ts";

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
