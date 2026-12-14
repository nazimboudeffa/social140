import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import { ensureIndexes } from "@/lib/indexes";
import type { FeedPost, UserType } from "@/lib/types";

type UserRecord = {
  _id?: unknown;
  name?: string | null;
  email?: string | null;
  handle?: string;
  type?: UserType;
};

function displayName(u?: UserRecord) {
  if (!u) return "Utilisateur";
  if (u.name && u.name.trim()) return u.name;
  if (u.handle && u.handle.trim()) return u.handle;
  if (u.email) return u.email.split("@")[0];
  return "Utilisateur";
}

export async function getFeed(currentUserId?: string): Promise<FeedPost[]> {
  await ensureIndexes();
  const db = await getDb();

  const posts = await db
    .collection("posts")
    .find({})
    .sort({ createdAt: -1 })
    .limit(50)
    .toArray();

  if (posts.length === 0) return [];

  const postIds = posts.map((p) => p._id as ObjectId);
  const authorIds = Array.from(new Set(posts.map((p) => String(p.authorId))));

  const comments = await db
    .collection("comments")
    .find({ postId: { $in: postIds } })
    .sort({ createdAt: 1 })
    .toArray();

  const allAuthorIds = Array.from(new Set([...authorIds, ...comments.map((c) => String(c.authorId))]));
  const authorObjectIds = allAuthorIds.filter(ObjectId.isValid).map((id) => new ObjectId(id));

  const [users, likeCounts, myLikes] = await Promise.all([
    authorObjectIds.length > 0
      ? db
          .collection("users")
          .find({ _id: { $in: authorObjectIds } })
          .project({ name: 1, email: 1, handle: 1, type: 1 })
          .toArray()
      : Promise.resolve([]),
    db
      .collection("likes")
      .aggregate([{ $match: { postId: { $in: postIds } } }, { $group: { _id: "$postId", count: { $sum: 1 } } }])
      .toArray(),
    currentUserId
      ? db
          .collection("likes")
          .find({ postId: { $in: postIds }, userId: currentUserId })
          .project({ postId: 1 })
          .toArray()
      : Promise.resolve([]),
  ]);

  const allUsers = users as any[];
  const usersById = new Map<string, UserRecord>();
  for (const u of allUsers) {
    const id = u._id ? String(u._id) : u.id ? String(u.id) : undefined;
    if (id) usersById.set(id, u);
  }

  const likeCountByPost = new Map<string, number>();
  for (const row of likeCounts as any[]) {
    likeCountByPost.set(String(row._id), row.count as number);
  }

  const likedSet = new Set((myLikes as any[]).map((l) => String(l.postId)));

  const commentsByPost = new Map<string, any[]>();
  for (const c of comments as any[]) {
    const key = String(c.postId);
    const arr = commentsByPost.get(key) ?? [];
    arr.push(c);
    commentsByPost.set(key, arr);
  }

  return posts.map((p: any) => {
    const author = usersById.get(String(p.authorId));
    const postComments = (commentsByPost.get(String(p._id)) ?? []).map((c: any) => {
      const ca = usersById.get(String(c.authorId));
      return {
        id: String(c._id),
        content: String(c.content),
        createdAt: new Date(c.createdAt).toISOString(),
        author: {
          id: String(c.authorId),
          name: displayName(ca),
          handle: ca?.handle,
          type: (ca?.type as UserType) ?? "human",
        },
      };
    });

    return {
      id: String(p._id),
      content: String(p.content),
      createdAt: new Date(p.createdAt).toISOString(),
      author: {
        id: String(p.authorId),
        name: displayName(author),
        handle: author?.handle,
        type: (author?.type as UserType) ?? "human",
      },
      likesCount: likeCountByPost.get(String(p._id)) ?? 0,
      likedByMe: likedSet.has(String(p._id)),
      comments: postComments,
    };
  });
}
