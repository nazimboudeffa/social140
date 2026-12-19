"use server";

import { revalidatePath } from "next/cache";
import { ObjectId } from "mongodb";
import { auth } from "@/auth";
import { getDb } from "@/lib/db";
import { ensureIndexes } from "@/lib/indexes";
import { validateText } from "@/lib/text";
import { pruneOldMessages } from "@/lib/retention";
import { releaseDailyMessage, reserveDailyMessage } from "@/lib/daily-limit";
import { isBlocked } from "@/lib/admin";

async function requireUserId() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    throw new Error("Connexion requise.");
  }
  return userId;
}

async function requireNotBlocked(userId: string) {
  const db = await getDb();
  if (await isBlocked(db, userId)) {
    throw new Error("Votre compte est bloqué par la modération.");
  }
}

export async function createPostAction(formData: FormData) {
  const userId = await requireUserId();
  await requireNotBlocked(userId);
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

  // Le fil oublie : 140 messages par utilisateur actif, les plus anciens partent.
  try {
    await pruneOldMessages(db);
  } catch (err) {
    console.error("Erreur lors du nettoyage des anciens messages:", err);
  }

  revalidatePath("/", "layout");
}

export async function toggleLikeAction(formData: FormData) {
  const userId = await requireUserId();
  await requireNotBlocked(userId);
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

  revalidatePath("/", "layout");
}

export async function createCommentAction(formData: FormData) {
  const userId = await requireUserId();
  await requireNotBlocked(userId);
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

  // Le fil oublie : un commentaire peut aussi faire dépasser le plafond.
  try {
    await pruneOldMessages(db);
  } catch (err) {
    console.error("Erreur lors du nettoyage des anciens messages:", err);
  }

  revalidatePath("/", "layout");
}

export async function deletePostAction(formData: FormData) {
  const userId = await requireUserId();
  const postIdRaw = String(formData.get("postId") || "");
  if (!ObjectId.isValid(postIdRaw)) throw new Error("Post invalide.");

  const postId = new ObjectId(postIdRaw);
  await ensureIndexes();
  const db = await getDb();

  const post = await db.collection("posts").findOne(
    { _id: postId },
    { projection: { authorId: 1 } }
  );
  if (!post) throw new Error("Post introuvable.");
  if (String(post.authorId) !== userId) {
    throw new Error("Vous ne pouvez supprimer que vos propres messages.");
  }

  // On supprime d'abord le post: createCommentAction vérifie son existence avant d'ajouter un commentaire.
  await db.collection("posts").deleteOne({ _id: postId });
  await Promise.all([
    db.collection("comments").deleteMany({ postId }),
    db.collection("likes").deleteMany({ postId }),
  ]);

  revalidatePath("/", "layout");
}

export async function deleteCommentAction(formData: FormData) {
  const userId = await requireUserId();
  const commentIdRaw = String(formData.get("commentId") || "");
  if (!ObjectId.isValid(commentIdRaw)) throw new Error("Commentaire invalide.");

  const commentId = new ObjectId(commentIdRaw);
  await ensureIndexes();
  const db = await getDb();

  const comment = await db.collection("comments").findOne(
    { _id: commentId },
    { projection: { authorId: 1 } }
  );
  if (!comment) throw new Error("Commentaire introuvable.");
  if (String(comment.authorId) !== userId) {
    throw new Error("Vous ne pouvez supprimer que vos propres commentaires.");
  }

  await db.collection("comments").deleteOne({ _id: commentId });

  revalidatePath("/", "layout");
}
