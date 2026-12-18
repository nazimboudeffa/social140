export type HashtagMatch = {
  tag: string;
  index: number;
  length: number;
};

export type PopularHashtag = {
  tag: string;
  count: number;
};

const HASHTAG_PATTERN = /#([\p{L}\p{N}_]+)/gu;

export function extractHashtags(content: string): HashtagMatch[] {
  return Array.from(content.matchAll(HASHTAG_PATTERN), (match) => ({
    tag: match[1],
    index: match.index,
    length: match[0].length,
  }));
}

export function isValidHashtag(tag: string): boolean {
  return /^[\p{L}\p{N}_]+$/u.test(tag);
}

export function hashtagSearchPattern(tag: string): RegExp {
  const escapedTag = tag.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`#${escapedTag}(?![\\p{L}\\p{N}_])`, "iu");
}

export function rankPopularHashtags(
  counts: Array<{ tag: string; count: number }>,
  limit = 140
): PopularHashtag[] {
  const totals = new Map<string, number>();

  for (const { tag, count } of counts) {
    const normalizedTag = tag.toLocaleLowerCase("fr");
    totals.set(normalizedTag, (totals.get(normalizedTag) ?? 0) + count);
  }

  return Array.from(totals, ([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag, "fr"))
    .slice(0, limit);
}
