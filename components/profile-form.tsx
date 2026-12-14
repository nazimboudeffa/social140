"use client";

import { useState, useTransition } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { updateProfileAction } from "@/actions/profile";

export function ProfileForm({ initialHandle }: { initialHandle: string }) {
  const [handle, setHandle] = useState(initialHandle);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <form
      action={(formData) => {
        setError(null);
        setOk(null);
        startTransition(async () => {
          try {
            await updateProfileAction(formData);
            setOk("Pseudo mis à jour.");
          } catch (e) {
            setError(e instanceof Error ? e.message : "Une erreur est survenue.");
          }
        });
      }}
      className="space-y-4"
    >
      <div className="space-y-2">
        <label htmlFor="handle" className="text-sm font-medium">
          Nom d'utilisateur
        </label>
        <Input
          id="handle"
          name="handle"
          value={handle}
          onChange={(e) => setHandle(e.target.value)}
          placeholder="ex: nazim_140"
          minLength={2}
          maxLength={20}
          required
        />
        <p className="text-xs text-[hsl(var(--muted-foreground))]">2-20 caractères : lettres, chiffres, underscore.</p>
      </div>
      <Button type="submit" disabled={isPending}>
        {isPending ? "Enregistrement..." : "Enregistrer"}
      </Button>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {ok && <p className="text-sm text-emerald-700">{ok}</p>}
    </form>
  );
}
