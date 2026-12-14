import type { Db } from "mongodb";
import { getMaxFeedPosts } from "@/lib/config";

/**
 * Garde le fil à une taille bornée: conserve les posts les plus récents
 * et supprime les plus anciens (+ leurs likes/commentaires).
 */
export async function pruneOldPosts(db: Db) {
  const maxPosts = getMaxFeedPosts();
  const posts = db.collection("posts");

  const total = await posts.countDocuments();
  if (total <= maxPosts) return { deleted: 0, maxPosts };

  const toDelete = await posts
    .find({}, { projection: { _id: 1 } })
    .sort({ createdAt: -1 })
    .skip(maxPosts)
    .toArray();

  const ids = toDelete.map((p) => p._id);
  if (ids.length === 0) return { deleted: 0, maxPosts };

  await Promise.all([
    db.collection("comments").deleteMany({ postId: { $in: ids } }),
    db.collection("likes").deleteMany({ postId: { $in: ids } }),
  ]);
  await posts.deleteMany({ _id: { $in: ids } });

  return { deleted: ids.length, maxPosts };
}
