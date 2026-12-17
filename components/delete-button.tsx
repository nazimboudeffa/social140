"use client";

import { useState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

type DeleteAction = (formData: FormData) => Promise<void>;

export function DeleteButton({
  action,
  fieldName,
  id,
  label = "Supprimer",
  confirmMessage = "Supprimer ?",
}: {
  action: DeleteAction;
  fieldName: string;
  id: string;
  label?: string;
  confirmMessage?: string;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      action={(formData) => {
        if (!window.confirm(confirmMessage)) return;
        setError(null);
        startTransition(async () => {
          try {
            await action(formData);
          } catch (e) {
            setError(e instanceof Error ? e.message : "Suppression impossible.");
          }
        });
      }}
      className="inline-flex items-center gap-2"
    >
      <input type="hidden" name={fieldName} value={id} />
      <Button
        type="submit"
        size="sm"
        variant="ghost"
        disabled={isPending}
        aria-label={label || (isPending ? "Suppression..." : "Supprimer")}
        title={label || "Supprimer"}
        className="h-8 gap-1 px-2 text-xs text-red-600 hover:bg-red-50 hover:text-red-700"
      >
        <Trash2 className="h-3.5 w-3.5" />
        {label && <span>{isPending ? "..." : label}</span>}
      </Button>
      {error && <span className="text-xs text-red-600">{error}</span>}
    </form>
  );
}
