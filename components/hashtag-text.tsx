import Link from "next/link";
import type { ReactNode } from "react";
import { extractHashtags } from "@/lib/hashtags";

export function HashtagText({ content }: { content: string }) {
  const hashtags = extractHashtags(content);
  if (hashtags.length === 0) return <>{content}</>;

  const parts: ReactNode[] = [];
  let cursor = 0;

  for (const [index, hashtag] of hashtags.entries()) {
    parts.push(content.slice(cursor, hashtag.index));
    parts.push(
      <Link
        key={`${hashtag.index}-${index}`}
        href={`/hashtag/${encodeURIComponent(hashtag.tag)}`}
        className="font-medium text-blue-600 hover:underline"
      >
        {content.slice(hashtag.index, hashtag.index + hashtag.length)}
      </Link>
    );
    cursor = hashtag.index + hashtag.length;
  }

  parts.push(content.slice(cursor));
  return <>{parts}</>;
}
