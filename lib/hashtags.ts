export type HashtagMatch = {
  tag: string;
  index: number;
  length: number;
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
