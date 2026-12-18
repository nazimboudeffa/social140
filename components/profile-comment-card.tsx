import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { DeleteButton } from "@/components/delete-button";
import { deleteCommentAction } from "@/actions/social";
import { formatDate } from "@/lib/utils";
import type { ProfileComment } from "@/lib/feed";
import { HashtagText } from "@/components/hashtag-text";

export function ProfileCommentCard({
  comment,
  canDelete = false,
}: {
  comment: ProfileComment;
  canDelete?: boolean;
}) {
  return (
    <Card id={`comment-${comment.id}`} className="scroll-mt-4">
      <CardContent className="space-y-2 pt-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-2">
            <Link
              href={`/u/${encodeURIComponent(comment.author.handle || comment.author.id)}`}
              className="truncate text-sm font-semibold hover:underline"
            >
              @{comment.author.name}
            </Link>
            <time className="shrink-0 text-[11px] text-[hsl(var(--muted-foreground))]">
              {formatDate(comment.createdAt)}
            </time>
          </div>
          {canDelete && (
            <div className="shrink-0">
              <DeleteButton
                action={deleteCommentAction}
                fieldName="commentId"
                id={comment.id}
                label=""
                confirmMessage="Supprimer ce commentaire ?"
              />
            </div>
          )}
        </div>

        <span className="block text-xs text-[hsl(var(--muted-foreground))]">
          {comment.post ? (
            <>
              En réponse à{" "}
              <Link
                href={`/u/${encodeURIComponent(comment.post.authorHandle || comment.post.authorId)}#post-${comment.post.id}`}
                className="font-medium hover:underline"
              >
                @{comment.post.authorHandle || comment.post.authorName}
              </Link>
            </>
          ) : (
            "Commentaire sur un post supprimé"
          )}
        </span>

        {comment.post && (
          <p className="line-clamp-2 text-xs text-[hsl(var(--muted-foreground))]">
            « {comment.post.content} »
          </p>
        )}

        <p className="whitespace-pre-wrap break-words text-sm">
          <HashtagText content={comment.content} />
        </p>
      </CardContent>
    </Card>
  );
}