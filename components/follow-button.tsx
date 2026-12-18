"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { setFollowingAction } from "@/actions/following";

export function FollowButton({
  userId,
  following,
  className,
}: {
  userId: string;
  following: boolean;
  className?: string;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <div className={`flex flex-col gap-1 ${className ? "w-full items-stretch sm:w-auto sm:items-end" : "items-end"}`}>
      <Button
        type="button"
        size="sm"
        variant={following ? "outline" : "default"}
        disabled={isPending}
        aria-pressed={following}
        className={className}
        onClick={() => {
          setError(null);
          startTransition(async () => {
            try {
              const result = await setFollowingAction(userId, !following);
              if (result.error) setError(result.error);
            } catch (error) {
              console.error("Erreur lors de la mise à jour des abonnements :", error);
              setError("Impossible de modifier l'abonnement. Réessayez.");
            }
          });
        }}
      >
        {isPending ? "Patientez..." : following ? "Se désabonner" : "S'abonner"}
      </Button>
      {error && <p role="alert" className={`${className ? "sm:max-w-60 sm:text-right" : "max-w-60 text-right"} text-xs text-red-600`}>{error}</p>}
    </div>
  );
}
