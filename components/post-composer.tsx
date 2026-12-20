"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Info } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { createPostAction } from "@/actions/social";
import { charCount } from "@/lib/text";
import {
  DAILY_MESSAGE_LIMIT,
  MAX_TEXT_LENGTH,
  TOTAL_MESSAGE_LIMIT,
} from "@/lib/constants";

export function PostComposer({ limit }: { limit?: "daily-limit" | "total-limit" }) {
  const disabled = !!limit;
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
            await createPostAction(formData);
            setContent("");
          } catch (e) {
            setError(e instanceof Error ? e.message : "Une erreur est survenue.");
          }
        });
      }}
      className="space-y-3"
    >
      {disabled && (
        <div
          role="status"
          className="flex items-start justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-3 text-sm text-amber-900"
        >
          <div className="min-w-0">
            <p className="font-medium">
              Vous ne pouvez pas publier (message ou commentaire) pour le moment.
            </p>
            <p className="mt-1 text-amber-800">
              {limit === "total-limit"
                ? `Limite de ${TOTAL_MESSAGE_LIMIT} posts au total atteinte.`
                : `Limite de ${DAILY_MESSAGE_LIMIT} message(s) par jour (posts et commentaires), réinitialisée à minuit UTC.`}
            </p>
          </div>
          <Link
            href="/conditions"
            aria-label="Voir les conditions"
            title="Voir les conditions"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-amber-300 bg-white text-amber-700 transition-colors hover:bg-amber-100 hover:text-amber-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2"
          >
            <Info aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      )}
      <Textarea
        name="content"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Quoi de neuf ?"
        maxLength={280} // garde-fou souple côté saisie; la vraie limite est 140 caractères (graphemes) côté serveur
        disabled={disabled}
      />
      <div className="flex items-center justify-between gap-3">
        <p className={`text-sm ${tooLong ? "text-red-600" : "text-[hsl(var(--muted-foreground))]"}`}>
          {count}/{MAX_TEXT_LENGTH}
        </p>
        <Button type="submit" disabled={disabled || isPending || empty || tooLong}>
          {isPending ? "Publication..." : "Publier"}
        </Button>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </form>
  );
}
