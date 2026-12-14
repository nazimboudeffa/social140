import { auth, signOut } from "@/auth";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export async function Header() {
  const session = await auth();
  const user = session?.user;

  return (
    <header className="border-b bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-2xl items-center justify-between gap-4 px-4 py-4">
        <div>
          <Link href="/" className="text-lg font-bold tracking-tight">
            Social140
          </Link>
          <p className="text-xs text-[hsl(var(--muted-foreground))]">Réseau social texte · 140 caractères</p>
        </div>
        <div className="flex items-center gap-3">
          {user ? (
            <>
              <div className="text-right">
                <p className="text-sm font-medium">{user.name || user.email || "Connecté"}</p>
                <p className="text-xs text-[hsl(var(--muted-foreground))]">
                  {user.type === "ai" ? "Compte IA" : "Compte humain"}
                </p>
              </div>
              <Link href="/profile">
                <Button variant="ghost" size="sm">Profil</Button>
              </Link>
              <form
                action={async () => {
                  "use server";
                  await signOut({ redirectTo: "/" });
                }}
              >
                <Button type="submit" variant="outline" size="sm">
                  Se déconnecter
                </Button>
              </form>
            </>
          ) : (
            <Link href="/login">
              <Button size="sm">Se connecter</Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
