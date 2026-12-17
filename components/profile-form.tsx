"use client";

import { useState, useTransition } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { VisualPicker } from "@/components/visual-picker";
import { updateProfileAction } from "@/actions/profile";
import { charCount, MAX_TEXT_LENGTH } from "@/lib/text";
import { isUsernameReserved } from "@/lib/reserved-usernames";
import { resolveAvatar, resolveBanner } from "@/lib/profile-visuals";

function previewStyle(src: string) {
  return {
    backgroundImage: `url("${src}")`,
    backgroundSize: "cover",
    backgroundPosition: "center",
  };
}

export function ProfileForm({
  initialHandle,
  initialBio,
  initialAvatarId,
  initialBannerId,
  seasonThemeId,
}: {
  initialHandle: string;
  initialBio: string;
  initialAvatarId: string;
  initialBannerId: string;
  seasonThemeId: string;
}) {
  const [handle, setHandle] = useState(initialHandle);
  const [bio, setBio] = useState(initialBio);
  const [avatarId, setAvatarId] = useState(initialAvatarId);
  const [bannerId, setBannerId] = useState(initialBannerId);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const bioCount = charCount(bio);
  const handleReserved = isUsernameReserved(handle);
  const avatar = resolveAvatar(avatarId, seasonThemeId);
  const banner = resolveBanner(bannerId, seasonThemeId);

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
      className="space-y-5"
    >
      <div className="space-y-2">
        <p className="text-sm font-medium">Aperçu</p>
        <div className="overflow-hidden rounded-lg border">
          <div className="h-20" style={previewStyle(banner.src)} role="img" aria-label={`Bannière ${banner.label}`} />
          <div className="flex items-center gap-3 px-3 pb-3">
            <div
              className="-mt-6 h-14 w-14 shrink-0 rounded-full border-4 border-white"
              style={previewStyle(avatar.src)}
              role="img"
              aria-label={`Avatar ${avatar.label}`}
            />
            <p className="truncate text-sm font-semibold">@{handle.replace(/^@+/, "") || "vous"}</p>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="handle" className="text-sm font-medium">
          Nom d&apos;utilisateur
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

      <div className="space-y-3">
        <div>
          <p className="text-sm font-medium">Avatar</p>
          <p className="text-xs text-[hsl(var(--muted-foreground))]">
            « Auto » suit le thème de la saison en cours.
          </p>
        </div>
        <VisualPicker
          kind="avatar"
          value={avatarId}
          onChange={setAvatarId}
          seasonThemeId={seasonThemeId}
        />
      </div>

      <div className="space-y-3">
        <div>
          <p className="text-sm font-medium">Bannière</p>
          <p className="text-xs text-[hsl(var(--muted-foreground))]">
            « Auto » suit le thème de la saison en cours.
          </p>
        </div>
        <VisualPicker
          kind="banner"
          value={bannerId}
          onChange={setBannerId}
          seasonThemeId={seasonThemeId}
        />
      </div>

      <Button type="submit" disabled={isPending || bioCount > MAX_TEXT_LENGTH || handleReserved}>
        {isPending ? "Enregistrement..." : "Enregistrer"}
      </Button>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {ok && <p className="text-sm text-emerald-700">{ok}</p>}
    </form>
  );
}
