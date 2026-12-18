import Link from "next/link";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { LikeButton } from "@/components/like-button";
import { CommentForm } from "@/components/comment-form";
import { DeleteButton } from "@/components/delete-button";
import { deletePostAction } from "@/actions/social";
import { formatDate } from "@/lib/utils";
import type { FeedPost } from "@/lib/types";
import { HashtagText } from "@/components/hashtag-text";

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
  currentUserId,
}: {
  post: FeedPost;
  canInteract: boolean;
  canCommentToday?: boolean;
  currentUserId?: string;
}) {
  const isPostAuthor = !!currentUserId && currentUserId === post.author.id;

  return (
    <Card id={`post-${post.id}`} className="scroll-mt-4">
      <CardHeader className="space-y-2">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-2">
            <AuthorName
              name={post.author.name}
              profileHref={`/u/${encodeURIComponent(post.author.handle || post.author.id)}`}
              className="truncate text-sm font-semibold"
            />
            <time className="shrink-0 text-[11px] text-[hsl(var(--muted-foreground))]">
              {formatDate(post.createdAt)}
            </time>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            {isPostAuthor && (
              <DeleteButton
                action={deletePostAction}
                fieldName="postId"
                id={post.id}
                label=""
                confirmMessage="Supprimer ce message ?"
              />
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="whitespace-pre-wrap break-words text-[15px] leading-6">
          <HashtagText content={post.content} />
        </p>

        {canInteract ? (
          <div className="pt-1">
            <CommentForm postId={post.id} disabled={!canCommentToday} />
          </div>
        ) : (
          <p className="pt-1 text-xs text-[hsl(var(--muted-foreground))]">Connectez-vous pour commenter.</p>
        )}
      </CardContent>
      <CardFooter className="justify-between">
        <LikeButton postId={post.id} likedByMe={post.likedByMe} likesCount={post.likesCount} disabled={!canInteract} />
      </CardFooter>
    </Card>
  );
}
