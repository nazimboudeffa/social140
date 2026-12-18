"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export function HeaderMenu({
  logoutAction,
  profileHref,
}: {
  logoutAction: () => Promise<void>;
  profileHref?: string;
}) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: PointerEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div className="relative" ref={menuRef}>
      <Button
        type="button"
        variant="outline"
        size="sm"
        aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="h-9 w-9 px-0"
      >
        {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
      </Button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-48 rounded-lg border bg-white p-2 shadow-lg">
          {profileHref && (
            <Link href={profileHref} onClick={() => setOpen(false)}>
              <Button variant="ghost" size="sm" className="w-full justify-start">
                Voir mon profil
              </Button>
            </Link>
          )}
          <Link href="/hashtag" onClick={() => setOpen(false)}>
            <Button variant="ghost" size="sm" className="w-full justify-start">
              Hashtags
            </Button>
          </Link>
          <Link href="/u" onClick={() => setOpen(false)}>
            <Button variant="ghost" size="sm" className="w-full justify-start">
              Personnes
            </Button>
          </Link>
          <Link href="/graphe" onClick={() => setOpen(false)}>
            <Button variant="ghost" size="sm" className="w-full justify-start">
              Mon réseau
            </Button>
          </Link>
          <Link href="/profile" onClick={() => setOpen(false)}>
            <Button variant="ghost" size="sm" className="w-full justify-start">
              Modifier mon profil
            </Button>
          </Link>
          <Link href="/conditions" onClick={() => setOpen(false)}>
            <Button variant="ghost" size="sm" className="w-full justify-start">
              Conditions
            </Button>
          </Link>
          <form
            action={async () => {
              setOpen(false);
              await logoutAction();
            }}
          >
            <Button type="submit" variant="outline" size="sm" className="mt-1 w-full justify-start">
              Se déconnecter
            </Button>
          </form>
        </div>
      )}
    </div>
  );
}
