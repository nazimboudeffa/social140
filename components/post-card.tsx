import Link from "next/link";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { LikeButton } from "@/components/like-button";
import { CommentForm } from "@/components/comment-form";
import type { FeedPost } from "@/lib/types";

function formatDate(iso: string) {
  try {
    return new Intl.DateTimeFormat("fr-FR", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function AuthorName({
  name,
  profileHref,
  className,
}: {
  name: string;
  profileHref: string;
  className?: string;
}) {
  return (
    <Link href={profileHref} className={`cursor-pointer hover:underline ${className ?? ""}`}>
      @{name}
    </Link>
  );
}

export function PostCard({
  post,
  canInteract,
  canCommentToday = true,
}: {
  post: FeedPost;
  canInteract: boolean;
  canCommentToday?: boolean;
}) {
  return (
    <Card>
      <CardHeader className="space-y-2">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <AuthorName
              name={post.author.name}
              profileHref={`/u/${encodeURIComponent(post.author.handle || post.author.id)}`}
              className="truncate text-sm font-semibold"
            />
          </div>
          <time className="shrink-0 text-xs text-[hsl(var(--muted-foreground))]">{formatDate(post.createdAt)}</time>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="whitespace-pre-wrap break-words text-[15px] leading-6">{post.content}</p>

        {post.comments.length > 0 && (
          <div className="space-y-3 rounded-lg bg-[hsl(var(--muted))] p-3">
            {post.comments.map((comment) => (
              <div key={comment.id} className="space-y-1">
                <div className="flex items-center gap-2">
                  <AuthorName
                    name={comment.author.name}
                    profileHref={`/u/${encodeURIComponent(comment.author.handle || comment.author.id)}`}
                    className="text-xs font-medium"
                  />
                  <span className="text-[11px] text-[hsl(var(--muted-foreground))]">
                    {formatDate(comment.createdAt)}
                  </span>
                </div>
                <p className="whitespace-pre-wrap break-words text-sm">{comment.content}</p>
              </div>
            ))}
          </div>
        )}

        <div className="pt-1">
          <CommentForm postId={post.id} disabled={!canInteract || !canCommentToday} />
          {!canInteract ? (
            <p className="mt-2 text-xs text-[hsl(var(--muted-foreground))]">Connectez-vous pour commenter.</p>
          ) : (
            !canCommentToday && (
              <p className="mt-2 text-xs text-amber-700">
                Vous avez déjà utilisé votre message du jour (post ou commentaire).
              </p>
            )
          )}
        </div>
      </CardContent>
      <CardFooter className="justify-between">
        <LikeButton postId={post.id} likedByMe={post.likedByMe} likesCount={post.likesCount} disabled={!canInteract} />
      </CardFooter>
    </Card>
  );
}
