"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { getDb } from "@/lib/db";
import { setFollowing } from "@/lib/following";
import { isBlocked } from "@/lib/admin";

export async function setFollowingAction(targetId: string, follow: boolean) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return { error: "Connectez-vous pour gérer vos abonnements." };
  if (typeof targetId !== "string" || typeof follow !== "boolean") {
    return { error: "Demande invalide." };
  }

  const db = await getDb();
  if (await isBlocked(db, userId)) return { error: "Votre compte est bloqué par la modération." };
  const result = await setFollowing(db, userId, targetId, follow);
  if (!result.error) revalidatePath("/", "layout");
  return result;
}
