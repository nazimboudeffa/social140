"use server";

import { revalidatePath } from "next/cache";
import { ObjectId } from "mongodb";
import { auth } from "@/auth";
import { getDb } from "@/lib/db";
import { ensureIndexes } from "@/lib/indexes";
import { validateText } from "@/lib/text";
import { pruneOldPosts } from "@/lib/retention";
import { releaseDailyMessage, reserveDailyMessage } from "@/lib/daily-limit";

async function requireUserId() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    throw new Error("Connexion requise.");
  }
  return userId;
}

export async function createPostAction(formData: FormData) {
  const userId = await requireUserId();
  const content = validateText(formData.get("content"));

  await ensureIndexes();
  const db = await getDb();
  const now = new Date();
  const day = await reserveDailyMessage(db, userId, now);

  try {
    await db.collection("posts").insertOne({
      authorId: userId,
      content,
      createdAt: now,
    });
  } catch (error) {
    await releaseDailyMessage(db, userId, day).catch(() => {});
    throw error;
  }

  // Limite la taille du fil: supprime les posts les plus anciens au-delà du seuil.
  try {
    await pruneOldPosts(db);
  } catch (err) {
    console.error("Erreur lors du nettoyage des anciens posts:", err);
  }

  revalidatePath("/");
}

export async function toggleLikeAction(formData: FormData) {
  const userId = await requireUserId();
  const postIdRaw = String(formData.get("postId") || "");
  if (!ObjectId.isValid(postIdRaw)) throw new Error("Post invalide.");

  const postId = new ObjectId(postIdRaw);
  await ensureIndexes();
  const db = await getDb();
  const likes = db.collection("likes");

  const existing = await likes.findOne({ postId, userId });
  if (existing) {
    await likes.deleteOne({ _id: existing._id });
  } else {
    try {
      await likes.insertOne({ postId, userId, createdAt: new Date() });
    } catch {
      // Conflit d'unicité possible en cas de double clic/course: on ignore.
    }
  }

  revalidatePath("/");
}

export async function createCommentAction(formData: FormData) {
  const userId = await requireUserId();
  const postIdRaw = String(formData.get("postId") || "");
  if (!ObjectId.isValid(postIdRaw)) throw new Error("Post invalide.");

  const content = validateText(formData.get("content"));
  const postId = new ObjectId(postIdRaw);

  await ensureIndexes();
  const db = await getDb();

  const post = await db.collection("posts").findOne({ _id: postId }, { projection: { _id: 1 } });
  if (!post) throw new Error("Post introuvable.");

  const now = new Date();
  const day = await reserveDailyMessage(db, userId, now);

  try {
    await db.collection("comments").insertOne({
      postId,
      authorId: userId,
      content,
      createdAt: now,
    });
  } catch (error) {
    await releaseDailyMessage(db, userId, day).catch(() => {});
    throw error;
  }

  revalidatePath("/");
}
