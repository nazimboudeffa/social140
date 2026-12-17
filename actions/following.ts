"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { getDb } from "@/lib/db";
import { setFollowing } from "@/lib/following";

export async function setFollowingAction(targetId: string, follow: boolean) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return { error: "Connectez-vous pour gérer vos abonnements." };
  if (typeof targetId !== "string" || typeof follow !== "boolean") {
    return { error: "Demande invalide." };
  }

  const result = await setFollowing(await getDb(), userId, targetId, follow);
  if (!result.error) revalidatePath("/", "layout");
  return result;
}
