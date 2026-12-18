import type { ProfileComment } from "@/lib/feed";
import type { FeedPost } from "@/lib/types";

type ActivityItem =
  | { kind: "post"; item: FeedPost }
  | { kind: "comment"; item: ProfileComment };

export function mergeProfileActivity(
  posts: FeedPost[],
  comments: ProfileComment[],
  followedPosts: FeedPost[],
  mentionedPosts: FeedPost[] = [],
  mentionedComments: ProfileComment[] = []
): ActivityItem[] {
  const activity: ActivityItem[] = [
    ...posts.map((item): ActivityItem => ({ kind: "post", item })),
    ...comments.map((item): ActivityItem => ({ kind: "comment", item })),
    ...followedPosts.map((item): ActivityItem => ({ kind: "post", item })),
    ...mentionedPosts.map((item): ActivityItem => ({ kind: "post", item })),
    ...mentionedComments.map((item): ActivityItem => ({ kind: "comment", item })),
  ];

  const seen = new Set<string>();
  return activity.filter(({ kind, item }) => {
    const key = `${kind}-${item.id}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).sort((a, b) =>
    b.item.createdAt.localeCompare(a.item.createdAt) ||
    a.item.id.localeCompare(b.item.id) ||
    a.kind.localeCompare(b.kind)
  );
}
