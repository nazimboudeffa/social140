import type { Db } from "mongodb";
import type { CommentDoc, PostDoc } from "./types";
import { FEED_LIMIT, HANDLE_MAX_LENGTH, HANDLE_MIN_LENGTH } from "./constants.ts";

export function mentionSearchPattern(handle: string): RegExp {
  const pattern = new RegExp(`^[a-zA-Z0-9_]{${HANDLE_MIN_LENGTH},${HANDLE_MAX_LENGTH}}$`);
  if (!pattern.test(handle)) {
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
      .sort({ createdAt: -1, _id: -1 }).limit(FEED_LIMIT).toArray(),
    db.collection<CommentDoc>("comments").find({ content: { $regex: pattern } })
      .sort({ createdAt: -1, _id: -1 }).limit(FEED_LIMIT).toArray(),
  ]);
  return { posts, comments };
}
