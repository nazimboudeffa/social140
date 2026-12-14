export const MAX_FEED_POSTS = Number(process.env.MAX_FEED_POSTS ?? 500);

export function getMaxFeedPosts() {
  const n = Number(process.env.MAX_FEED_POSTS ?? MAX_FEED_POSTS);
  if (!Number.isFinite(n) || n < 1) return 500;
  return Math.floor(n);
}
