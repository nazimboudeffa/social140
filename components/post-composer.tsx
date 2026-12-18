"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Info } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { createPostAction } from "@/actions/social";
import { charCount } from "@/lib/text";
import { MAX_TEXT_LENGTH } from "@/lib/constants";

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
        <p className="text-sm text-amber-700">
          Vous ne pouvez pas publier (message ou commentaire) pour le moment
          <Link
            href="/conditions"
            aria-label="Voir les conditions"
            title="Voir les conditions"
            className="mx-1 inline-flex translate-y-0.5 text-gray-400 hover:text-gray-600"
          >
            <Info className="h-4 w-4" />
          </Link>
          <br />
          {limit === "total-limit"
            ? "Limite de 140 messages au total atteinte."
            : "Limite de 1 message par jour, réinitialisé à minuit UTC."}
        </p>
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
