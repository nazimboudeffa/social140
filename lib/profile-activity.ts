import type { ProfileComment } from "@/lib/feed";
import type { FeedPost } from "@/lib/types";

type ActivityItem =
  | { kind: "post"; item: FeedPost }
  | { kind: "comment"; item: ProfileComment };

export function mergeProfileActivity(
  posts: FeedPost[],
  comments: ProfileComment[],
  followedPosts: FeedPost[]
): ActivityItem[] {
  const activity: ActivityItem[] = [
    ...posts.map((item): ActivityItem => ({ kind: "post", item })),
    ...comments.map((item): ActivityItem => ({ kind: "comment", item })),
    ...followedPosts.map((item): ActivityItem => ({ kind: "post", item })),
  ];

  return activity.sort((a, b) =>
    b.item.createdAt.localeCompare(a.item.createdAt) ||
    a.item.id.localeCompare(b.item.id) ||
    a.kind.localeCompare(b.kind)
  );
}
