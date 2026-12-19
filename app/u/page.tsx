import Link from "next/link";
import { Header } from "@/components/header";
import { Card, CardContent } from "@/components/ui/card";
import { getMostActiveUsers } from "@/lib/active-users";
import { getDb } from "@/lib/db";
import { TOP_LIMIT } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function UsersPage() {
  const users = await getMostActiveUsers(await getDb());

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-6">
        <div>
          <h1 className="text-xl font-semibold">Personnes les plus actives</h1>
          <p className="mt-1 text-sm text-[hsl(var(--muted-foreground))]">
            Classement des {TOP_LIMIT} profils, du plus actif au moins actif, selon le nombre de
            messages encore disponibles.
          </p>
        </div>
        {users.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-sm text-[hsl(var(--muted-foreground))]">
              Aucun profil actif pour le moment.
            </CardContent>
          </Card>
        ) : (
          <ol className="grid grid-cols-1 gap-3">
            {users.map((user, index) => (
              <li key={user.id}>
                <Link
                  href={`/u/${encodeURIComponent(user.handle || user.id)}`}
                  className="flex h-full items-center justify-between gap-3 rounded-xl border bg-[hsl(var(--card))] p-4 shadow-sm hover:border-blue-300 hover:bg-blue-50"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[hsl(var(--muted))] text-sm font-semibold text-[hsl(var(--foreground))]">
                      {index + 1}
                    </span>
                    <span className="truncate font-medium text-blue-600">
                      @{user.handle || user.name || "profil"}
                    </span>
                  </span>
                  <span className="shrink-0 text-xs text-[hsl(var(--muted-foreground))]">
                    {user.count} {user.count === 1 ? "post" : "posts"}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        )}
      </main>
    </div>
  );
}
