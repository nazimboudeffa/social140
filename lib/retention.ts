// Rétention du fil : 140 messages par utilisateur actif (30 derniers jours).

import type { Db } from "mongodb";
import { TOTAL_MESSAGE_LIMIT } from "@/lib/daily-limit";

export const ACTIVE_WINDOW_DAYS = 30;

/**
 * Nombre d'utilisateurs actifs : auteurs distincts d'un post ou d'un
 * commentaire créé dans la fenêtre d'activité.
 */
export async function countActiveUsers(db: Db, now = new Date()) {
  const since = new Date(now.getTime() - ACTIVE_WINDOW_DAYS * 86_400_000);
  const [postAuthors, commentAuthors] = await Promise.all([
    db.collection("posts").distinct("authorId", { createdAt: { $gte: since } }),
    db.collection("comments").distinct("authorId", { createdAt: { $gte: since } }),
  ]);
  return new Set([...postAuthors, ...commentAuthors]).size;
}

/**
 * Plafond du fil : 140 messages par utilisateur actif, avec un plancher
 * de 140 pour ne jamais vider le fil après une longue période de silence.
 */
export async function getFeedCapacity(db: Db, now = new Date()) {
  const activeUsers = await countActiveUsers(db, now);
  return {
    activeUsers,
    capacity: Math.max(TOTAL_MESSAGE_LIMIT, TOTAL_MESSAGE_LIMIT * activeUsers),
  };
}

/**
 * Le fil oublie : si le total de messages présents (posts + commentaires)
 * dépasse le plafond, supprime les messages les plus anciens, un par un,
 * jusqu'à repasser sous le plafond. Supprimer un post emporte ses
 * commentaires et ses likes.
 *
 * Comme chaque utilisateur est lui-même plafonné à 140 messages présents,
 * le dépassement ne peut venir que de messages d'utilisateurs devenus
 * inactifs : ce sont eux que le fil oublie.
 */
export async function pruneOldMessages(db: Db, now = new Date()) {
  const { activeUsers, capacity } = await getFeedCapacity(db, now);
  const posts = db.collection("posts");
  const comments = db.collection("comments");

  const [postCount, commentCount] = await Promise.all([
    posts.countDocuments(),
    comments.countDocuments(),
  ]);
  let excess = postCount + commentCount - capacity;
  if (excess <= 0) return { deleted: 0, activeUsers, capacity };

  let deleted = 0;
  while (excess > 0) {
    const [oldestPost, oldestComment] = await Promise.all([
      posts.findOne({}, { sort: { createdAt: 1 }, projection: { _id: 1, createdAt: 1 } }),
      comments.findOne({}, { sort: { createdAt: 1 }, projection: { _id: 1, createdAt: 1 } }),
    ]);
    if (!oldestPost && !oldestComment) break;

    const commentIsOlder =
      oldestComment &&
      (!oldestPost || oldestComment.createdAt < oldestPost.createdAt);

    if (commentIsOlder) {
      await comments.deleteOne({ _id: oldestComment._id });
      excess -= 1;
      deleted += 1;
    } else if (oldestPost) {
      const cascaded = await comments.countDocuments({ postId: oldestPost._id });
      await Promise.all([
        comments.deleteMany({ postId: oldestPost._id }),
        db.collection("likes").deleteMany({ postId: oldestPost._id }),
      ]);
      await posts.deleteOne({ _id: oldestPost._id });
      excess -= 1 + cascaded;
      deleted += 1 + cascaded;
    }
  }

  return { deleted, activeUsers, capacity };
}
