"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { normalizeBio, normalizeHandle, updateUserProfile } from "@/lib/users";

export async function updateProfileAction(formData: FormData) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) throw new Error("Connexion requise.");

  const handle = normalizeHandle(formData.get("handle"));
  const bio = normalizeBio(formData.get("bio"));
  await updateUserProfile(userId, { handle, bio });

  revalidatePath("/");
  revalidatePath("/profile");
  revalidatePath(`/u/${handle}`);
}
