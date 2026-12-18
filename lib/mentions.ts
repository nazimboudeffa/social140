import type { Db } from "mongodb";
import type { CommentDoc, PostDoc } from "./types";

export function mentionSearchPattern(handle: string): RegExp {
  if (!/^[a-zA-Z0-9_]{2,20}$/.test(handle)) {
    throw new Error("Pseudo invalide.");
  }
  return new RegExp(`(^|[^\\p{L}\\p{N}_@.+-])@${handle}(?![\\p{L}\\p{N}_])`, "iu");
}

export async function getMentionedMessages(
  db: Db,
  userId: string,
  currentUserId: string | undefined,
  handle: string
) {
  if (!currentUserId || currentUserId !== userId) {
    throw new Error("Accès aux mentions non autorisé.");
  }

  const pattern = mentionSearchPattern(handle);
  const [posts, comments] = await Promise.all([
    db.collection<PostDoc>("posts").find({ content: { $regex: pattern } })
      .sort({ createdAt: -1, _id: -1 }).limit(50).toArray(),
    db.collection<CommentDoc>("comments").find({ content: { $regex: pattern } })
      .sort({ createdAt: -1, _id: -1 }).limit(50).toArray(),
  ]);
  return { posts, comments };
}
