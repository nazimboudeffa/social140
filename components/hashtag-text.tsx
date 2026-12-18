import Link from "next/link";
import type { ReactNode } from "react";
import { extractHashtags } from "@/lib/hashtags";

type MentionMatch = {
  handle: string;
  index: number;
  length: number;
};

const MENTION_PATTERN = /(^|[^\p{L}\p{N}_@.+-])@([a-zA-Z0-9_]{2,15})(?![\p{L}\p{N}_])/gu;

function extractMentions(content: string): MentionMatch[] {
  return Array.from(content.matchAll(MENTION_PATTERN), (match) => {
    const prefix = match[1] ?? "";
    const handle = match[2];
    return {
      handle,
      index: match.index + prefix.length,
      length: handle.length + 1,
    };
  });
}

export function HashtagText({ content }: { content: string }) {
  const hashtags = extractHashtags(content).map((m) => ({
    kind: "hashtag" as const,
    index: m.index,
    length: m.length,
    tag: m.tag,
  }));
  const mentions = extractMentions(content).map((m) => ({
    kind: "mention" as const,
    index: m.index,
    length: m.length,
    handle: m.handle,
  }));

  const matches = [...hashtags, ...mentions].sort(
    (a, b) => a.index - b.index || a.length - b.length
  );
  if (matches.length === 0) return <>{content}</>;

  const parts: ReactNode[] = [];
  let cursor = 0;

  for (const [i, match] of matches.entries()) {
    if (match.index < cursor) continue; // évite les chevauchements
    parts.push(content.slice(cursor, match.index));

    if (match.kind === "hashtag") {
      parts.push(
        <Link
          key={`h-${match.index}-${i}`}
          href={`/hashtag/${encodeURIComponent(match.tag)}`}
          className="font-medium text-blue-600 hover:underline"
        >
          {content.slice(match.index, match.index + match.length)}
        </Link>
      );
    } else {
      parts.push(
        <Link
          key={`m-${match.index}-${i}`}
          href={`/u/${encodeURIComponent(match.handle.toLowerCase())}`}
          className="font-medium text-blue-600 hover:underline"
        >
          {content.slice(match.index, match.index + match.length)}
        </Link>
      );
    }

    cursor = match.index + match.length;
  }

  parts.push(content.slice(cursor));
  return <>{parts}</>;
}
