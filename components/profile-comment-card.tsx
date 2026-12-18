import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { DeleteButton } from "@/components/delete-button";
import { deleteCommentAction } from "@/actions/social";
import { formatDate } from "@/lib/utils";
import type { ProfileComment } from "@/lib/feed";

export function ProfileCommentCard({
  comment,
  canDelete = false,
  showAuthor = false,
}: {
  comment: ProfileComment;
  canDelete?: boolean;
  showAuthor?: boolean;
}) {
  return (
    <Card id={`comment-${comment.id}`} className="scroll-mt-4">
      <CardContent className="space-y-2 pt-5">
        {showAuthor && (
          <div className="flex items-center gap-2">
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
        )}
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-[hsl(var(--muted-foreground))]">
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
          {!showAuthor && (
            <time className="shrink-0 text-xs text-[hsl(var(--muted-foreground))]">
              {formatDate(comment.createdAt)}
            </time>
          )}
        </div>

        {comment.post && (
          <p className="line-clamp-2 text-xs text-[hsl(var(--muted-foreground))]">
            « {comment.post.content} »
          </p>
        )}

        <p className="whitespace-pre-wrap break-words text-sm">{comment.content}</p>

        {canDelete && (
          <div className="flex justify-end pt-1">
            <DeleteButton
              action={deleteCommentAction}
              fieldName="commentId"
              id={comment.id}
              label=""
              confirmMessage="Supprimer ce commentaire ?"
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
