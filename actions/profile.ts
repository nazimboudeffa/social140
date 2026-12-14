"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { normalizeHandle, updateUserHandle } from "@/lib/users";

export async function updateProfileAction(formData: FormData) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) throw new Error("Connexion requise.");

  const handle = normalizeHandle(formData.get("handle"));
  await updateUserHandle(userId, handle);

  revalidatePath("/");
  revalidatePath("/profile");
}
