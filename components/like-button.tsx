"use client";

import { useTransition, useState } from "react";
import { ThumbsUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toggleLikeAction } from "@/actions/social";

export function LikeButton({
  postId,
  likedByMe,
  likesCount,
  disabled,
}: {
  postId: string;
  likedByMe: boolean;
  likesCount: number;
  disabled?: boolean;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="flex items-center gap-2">
      <form
        action={(formData) => {
          setError(null);
          startTransition(async () => {
            try {
              await toggleLikeAction(formData);
            } catch (e) {
              setError(e instanceof Error ? e.message : "Erreur");
            }
          });
        }}
      >
        <input type="hidden" name="postId" value={postId} />
        <Button
          type="submit"
          variant={likedByMe ? "default" : "outline"}
          size="sm"
          disabled={disabled || isPending}
          aria-pressed={likedByMe}
          aria-label={likedByMe ? "Retirer mon j’aime" : "J’aime"}
          className="gap-2"
        >
          <ThumbsUp className={`h-4 w-4 ${likedByMe ? "fill-current" : ""}`} />
          <span>{likesCount}</span>
        </Button>
      </form>
      {error && <span className="text-xs text-red-600">{error}</span>}
    </div>
  );
}
