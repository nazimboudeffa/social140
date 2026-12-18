import { ObjectId, type Db } from "mongodb";
import { FEED_LIMIT, MAX_FOLLOWING } from "./constants.ts";

type FollowingUser = {
  _id: ObjectId;
  followingIds?: string[];
  handle?: string;
  name?: string | null;
};

export async function getFollowingIds(db: Db, userId: string): Promise<string[]> {
  if (!ObjectId.isValid(userId)) throw new Error("Compte invalide.");
  const user = await db.collection<FollowingUser>("users").findOne(
    { _id: new ObjectId(userId) },
    { projection: { followingIds: 1 } }
  );
  if (!user) throw new Error("Compte introuvable.");
  return user.followingIds ?? [];
}

export async function getFollowedPosts(db: Db, userId: string, currentUserId?: string) {
  if (!currentUserId || currentUserId !== userId) return [];

  const followingIds = await getFollowingIds(db, userId);
  if (followingIds.length === 0) return [];

  return db.collection("posts")
    .find({ authorId: { $in: followingIds } })
    .sort({ createdAt: -1 })
    .limit(FEED_LIMIT)
    .toArray();
}

export async function getFollowedProfiles(db: Db, userId: string) {
  const ids = await getFollowingIds(db, userId);
  const users = await db.collection<FollowingUser>("users")
    .find({ _id: { $in: ids.map((id) => new ObjectId(id)) } })
    .project({ handle: 1, name: 1 })
    .toArray();
  const usersById = new Map(users.map((user) => [user._id.toHexString(), user]));

  return ids.map((id) => {
    const user = usersById.get(id);
    return {
      id,
      handle: user?.handle,
      name: user ? user.handle || user.name || "profil" : "Profil indisponible",
      available: !!user,
    };
  });
}

export async function setFollowing(db: Db, userId: string, targetId: string, follow: boolean) {
  if (!ObjectId.isValid(userId) || !ObjectId.isValid(targetId)) {
    return { error: "Compte invalide." };
  }

  const followerId = new ObjectId(userId);
  const target = new ObjectId(targetId);
  const targetKey = target.toHexString();
  if (followerId.equals(target)) {
    return { error: "Vous ne pouvez pas vous abonner à votre propre profil." };
  }

  const users = db.collection<FollowingUser>("users");
  if (!follow) {
    const result = await users.updateOne({ _id: followerId }, { $pull: { followingIds: targetKey } });
    return result.matchedCount ? { error: null } : { error: "Compte introuvable." };
  }

  const targetUser = await users.findOne({ _id: target }, { projection: { _id: 1 } });
  if (!targetUser) return { error: "Profil introuvable." };

  const result = await users.updateOne(
    {
      _id: followerId,
      followingIds: { $ne: targetKey },
      $expr: { $lt: [{ $size: { $ifNull: ["$followingIds", []] } }, MAX_FOLLOWING] },
    },
    { $addToSet: { followingIds: targetKey } }
  );
  if (result.matchedCount) return { error: null };

  const follower = await users.findOne({ _id: followerId }, { projection: { followingIds: 1 } });
  if (!follower) return { error: "Compte introuvable." };
  if (follower.followingIds?.includes(targetKey)) return { error: null };
  if ((follower.followingIds?.length ?? 0) < MAX_FOLLOWING) {
    return { error: "Les abonnements ont changé. Réessayez." };
  }
  return { error: `Vous pouvez suivre ${MAX_FOLLOWING} profils maximum. Désabonnez-vous d'un profil avant d'en ajouter un autre.` };
}
