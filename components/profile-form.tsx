"use client";

import { useState, useTransition } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { updateProfileAction } from "@/actions/profile";
import { charCount, MAX_TEXT_LENGTH } from "@/lib/text";
import { isUsernameReserved } from "@/lib/reserved-usernames";

export function ProfileForm({ initialHandle, initialBio }: { initialHandle: string; initialBio: string }) {
  const [handle, setHandle] = useState(initialHandle);
  const [bio, setBio] = useState(initialBio);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const bioCount = charCount(bio);
  const handleReserved = isUsernameReserved(handle);

  return (
    <form
      action={(formData) => {
        setError(null);
        setOk(null);
        if (handleReserved) {
          setError("Ce nom d'utilisateur est réservé, choisissez-en un autre.");
          return;
        }
        startTransition(async () => {
          try {
            await updateProfileAction(formData);
            setOk("Profil mis à jour.");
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
        {handleReserved ? (
          <p className="text-xs text-red-600">Ce nom d&apos;utilisateur est réservé, choisissez-en un autre.</p>
        ) : (
          <p className="text-xs text-[hsl(var(--muted-foreground))]">
            2-20 caractères : lettres, chiffres, underscore.
          </p>
        )}
      </div>

      <div className="space-y-2">
        <label htmlFor="bio" className="text-sm font-medium">
          Bio
        </label>
        <Textarea
          id="bio"
          name="bio"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Quelques mots sur vous (texte seulement)"
          className="min-h-[90px]"
        />
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-[hsl(var(--muted-foreground))]">Texte uniquement.</p>
          <p className={`text-xs ${bioCount > MAX_TEXT_LENGTH ? "text-red-600" : "text-[hsl(var(--muted-foreground))]"}`}>
            {bioCount}/{MAX_TEXT_LENGTH}
          </p>
        </div>
      </div>

      <Button type="submit" disabled={isPending || bioCount > MAX_TEXT_LENGTH || handleReserved}>
        {isPending ? "Enregistrement..." : "Enregistrer"}
      </Button>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {ok && <p className="text-sm text-emerald-700">{ok}</p>}
    </form>
  );
}
