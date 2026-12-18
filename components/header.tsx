import { auth, signOut } from "@/auth";
import { Button } from "@/components/ui/button";
import { HeaderMenu } from "@/components/header-menu";
import Link from "next/link";

export async function Header() {
  const session = await auth();
  const user = session?.user;

  const logoutAction = async () => {
    "use server";
    await signOut({ redirectTo: "/" });
  };

  return (
    <header className="relative z-20 border-b bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-2xl items-center justify-between gap-4 px-4 py-4">
        <Link href="/" className="text-lg font-bold tracking-tight">
          Social140
        </Link>

        <div className="flex items-center gap-4">
          {user ? (
            <HeaderMenu
              logoutAction={logoutAction}
              profileHref={user.id ? `/u/${encodeURIComponent(user.handle || user.id)}` : undefined}
            />
          ) : (
            <>
              <Link href="/about" className="text-sm font-medium hover:underline">
                À propos
              </Link>
              <Link href="/login">
                <Button size="sm">Se connecter</Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
