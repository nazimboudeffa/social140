"use client";

import { useState, useTransition } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { createCommentAction } from "@/actions/social";
import { charCount } from "@/lib/text";
import { MAX_TEXT_LENGTH } from "@/lib/constants";

export function CommentForm({ postId, disabled }: { postId: string; disabled?: boolean }) {
  const [content, setContent] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const count = charCount(content);
  const tooLong = count > MAX_TEXT_LENGTH;
  const empty = content.trim().length === 0;

  return (
    <form
      action={(formData) => {
        setError(null);
        startTransition(async () => {
          try {
            await createCommentAction(formData);
            setContent("");
          } catch (e) {
            setError(e instanceof Error ? e.message : "Une erreur est survenue.");
          }
        });
      }}
      className="space-y-2"
    >
      <input type="hidden" name="postId" value={postId} />
      <Textarea
        name="content"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Ajouter un commentaire"
        className="min-h-[70px]"
        disabled={disabled}
      />
      <div className="flex items-center justify-between gap-3">
        <p className={`text-xs ${tooLong ? "text-red-600" : "text-[hsl(var(--muted-foreground))]"}`}>
          {count}/{MAX_TEXT_LENGTH}
        </p>
        <Button type="submit" size="sm" variant="secondary" disabled={disabled || isPending || empty || tooLong}>
          {isPending ? "Envoi..." : "Commenter"}
        </Button>
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </form>
  );
}
