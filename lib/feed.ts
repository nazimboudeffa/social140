import { ObjectId, type Db } from "mongodb";
import { getDb } from "@/lib/db";
import { ensureIndexes } from "@/lib/indexes";
import { getFollowedPosts } from "@/lib/following";
import { hashtagSearchPattern, isValidHashtag, rankPopularHashtags } from "@/lib/hashtags";
import { getMentionedMessages } from "@/lib/mentions";
import type { FeedPost } from "@/lib/types";
import { FEED_LIMIT, TOP_LIMIT } from "./constants.ts";

type UserRecord = {
  _id?: unknown;
  name?: string | null;
  email?: string | null;
  handle?: string;
};

export type ProfileComment = {
  id: string;
  content: string;
  createdAt: string;
  author: { id: string; name: string; handle?: string };
  post: {
    id: string;
    content: string;
    authorId: string;
    authorHandle?: string;
    authorName: string;
  } | null;
};

function displayName(u?: UserRecord) {
  if (!u) return "Utilisateur";
  if (u.name && u.name.trim()) return u.name;
  if (u.handle && u.handle.trim()) return u.handle;
  if (u.email) return u.email.split("@")[0];
  return "Utilisateur";
}

async function hydratePosts(db: Db, posts: any[], currentUserId?: string): Promise<FeedPost[]> {
  if (posts.length === 0) return [];

  const postIds = posts.map((p) => p._id as ObjectId);
  const authorIds = Array.from(new Set(posts.map((p) => String(p.authorId))));

  const authorObjectIds = authorIds.filter(ObjectId.isValid).map((id) => new ObjectId(id));

  const [users, likeCounts, myLikes] = await Promise.all([
    authorObjectIds.length > 0
      ? db
          .collection("users")
          .find({ _id: { $in: authorObjectIds } })
          .project({ name: 1, email: 1, handle: 1 })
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

  return posts.map((p: any) => {
    const author = usersById.get(String(p.authorId));

    return {
      id: String(p._id),
      content: String(p.content),
      createdAt: new Date(p.createdAt).toISOString(),
      author: {
        id: String(p.authorId),
        name: displayName(author),
        handle: author?.handle,
      },
      likesCount: likeCountByPost.get(String(p._id)) ?? 0,
      likedByMe: likedSet.has(String(p._id)),
    };
  });
}

export async function getFeed(currentUserId?: string): Promise<FeedPost[]> {
  await ensureIndexes();
  const db = await getDb();

  const posts = await db
    .collection("posts")
    .find({})
    .sort({ createdAt: -1 })
    .limit(FEED_LIMIT)
    .toArray();

  return hydratePosts(db, posts, currentUserId);
}

export async function getPostsByAuthor(authorId: string, currentUserId?: string, limit = FEED_LIMIT): Promise<FeedPost[]> {
  if (!ObjectId.isValid(authorId)) return [];

  await ensureIndexes();
  const db = await getDb();
  const posts = await db
    .collection("posts")
    .find({ authorId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .toArray();

  return hydratePosts(db, posts, currentUserId);
}

export async function getPostsByHashtag(
  tag: string,
  currentUserId?: string,
  limit = FEED_LIMIT
): Promise<FeedPost[]> {
  if (!isValidHashtag(tag)) return [];

  await ensureIndexes();
  const db = await getDb();
  const posts = await db
    .collection("posts")
    .find({ content: { $regex: hashtagSearchPattern(tag) } })
    .sort({ createdAt: -1 })
    .limit(limit)
    .toArray();

  return hydratePosts(db, posts, currentUserId);
}

export async function getPopularHashtags(limit = TOP_LIMIT) {
  await ensureIndexes();
  const db = await getDb();
  const counts = await db.collection("posts").aggregate<{ _id: string; count: number }>([
    {
      $project: {
        hashtags: {
          $regexFindAll: {
            input: "$content",
            regex: "#([\\p{L}\\p{N}_]+)",
          },
        },
      },
    },
    { $unwind: "$hashtags" },
    {
      $group: {
        _id: { $arrayElemAt: ["$hashtags.captures", 0] },
        count: { $sum: 1 },
      },
    },
  ]).toArray();

  return rankPopularHashtags(
    counts.map(({ _id, count }) => ({ tag: _id, count })),
    limit
  );
}

export async function getPostsByFollowing(userId: string, currentUserId?: string): Promise<FeedPost[]> {
  if (!currentUserId || currentUserId !== userId) return [];

  await ensureIndexes();
  const db = await getDb();
  const posts = await getFollowedPosts(db, userId, currentUserId);
  return hydratePosts(db, posts, currentUserId);
}

export async function getProfileMentions(handle: string, currentUserId?: string) {
  await ensureIndexes();
  const db = await getDb();
  const { posts, comments } = await getMentionedMessages(db, handle);
  const [feedPosts, profileComments] = await Promise.all([
    hydratePosts(db, posts, currentUserId),
    hydrateComments(db, comments),
  ]);
  return { posts: feedPosts, comments: profileComments };
}

export async function getCommentsByAuthor(authorId: string, limit = FEED_LIMIT): Promise<ProfileComment[]> {
  if (!ObjectId.isValid(authorId)) return [];

  await ensureIndexes();
  const db = await getDb();
  const comments = await db
    .collection("comments")
    .find({ authorId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .toArray();

  return hydrateComments(db, comments);
}

export async function getCommentsOnPostsByAuthor(authorId: string, limit = FEED_LIMIT): Promise<ProfileComment[]> {
  if (!ObjectId.isValid(authorId)) return [];

  await ensureIndexes();
  const db = await getDb();
  const posts = await db
    .collection("posts")
    .find({ authorId })
    .project({ _id: 1 })
    .toArray();
  const postIds = posts.map((p) => p._id as ObjectId);
  if (postIds.length === 0) return [];

  const comments = await db
    .collection("comments")
    .find({ postId: { $in: postIds } })
    .sort({ createdAt: -1 })
    .limit(limit)
    .toArray();

  return hydrateComments(db, comments);
}

export async function getRecentComments(limit = FEED_LIMIT): Promise<ProfileComment[]> {
  await ensureIndexes();
  const db = await getDb();
  const comments = await db
    .collection("comments")
    .find({})
    .sort({ createdAt: -1 })
    .limit(limit)
    .toArray();

  return hydrateComments(db, comments);
}

async function hydrateComments(db: Db, comments: any[]): Promise<ProfileComment[]> {
  if (comments.length === 0) return [];

  const postIds = Array.from(new Set(comments.map((c) => String(c.postId))))
    .filter(ObjectId.isValid)
    .map((id) => new ObjectId(id));

  const posts = postIds.length > 0
    ? await db
        .collection("posts")
        .find({ _id: { $in: postIds } })
        .project({ content: 1, authorId: 1 })
        .toArray()
    : [];

  const authorObjectIds = Array.from(
    new Set([...posts.map((p) => String(p.authorId)), ...comments.map((c) => String(c.authorId))])
  )
    .filter(ObjectId.isValid)
    .map((id) => new ObjectId(id));

  const users = authorObjectIds.length > 0
    ? await db
        .collection("users")
        .find({ _id: { $in: authorObjectIds } })
        .project({ name: 1, email: 1, handle: 1 })
        .toArray()
    : [];

  const usersById = new Map<string, UserRecord>();
  for (const u of users as any[]) {
    const id = u._id ? String(u._id) : u.id ? String(u.id) : undefined;
    if (id) usersById.set(id, u);
  }

  const postsById = new Map(posts.map((p) => [String(p._id), p as any]));

  return comments.map((c: any) => {
    const post = postsById.get(String(c.postId));
    const postAuthor = post ? usersById.get(String(post.authorId)) : undefined;
    const commentAuthor = usersById.get(String(c.authorId));

    return {
      id: String(c._id),
      content: String(c.content),
      createdAt: new Date(c.createdAt).toISOString(),
      author: {
        id: String(c.authorId),
        name: displayName(commentAuthor),
        handle: commentAuthor?.handle,
      },
      post: post
        ? {
            id: String(post._id),
            content: String(post.content),
            authorId: String(post.authorId),
            authorHandle: postAuthor?.handle,
            authorName: displayName(postAuthor),
          }
        : null,
    };
  });
}
