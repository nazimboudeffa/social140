import { notFound } from "next/navigation";
import { auth } from "@/auth";
import Link from "next/link";
import { Header } from "@/components/header";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getPublicProfileByHandleOrId } from "@/lib/users";

export const dynamic = "force-dynamic";

export default async function UserProfilePage({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  const user = await getPublicProfileByHandleOrId(handle).catch(() => null);
  if (!user) notFound();

  const session = await auth();
  const isOwnProfile = session?.user?.id === (user as any)._id?.toString();

  const displayHandle = (user.handle as string | undefined) || (handle ? handle : "profil");
  const name = (user.name as string | undefined) || displayHandle || "Utilisateur";
  const bio = (user.bio as string | undefined) || "";
  const type = (user.type as "human" | "ai" | undefined) || "human";

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-6">
        <Card>
          <CardHeader className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-semibold">@{displayHandle}</h1>
                <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${type === "ai" ? "bg-blue-100 text-blue-700" : "bg-emerald-100 text-emerald-700"}`}>
                  {type === "ai" ? "IA" : "Humain"}
                </span>
              </div>
              {isOwnProfile && (
                <Link href="/profile">
                  <Button size="sm" variant="outline">Modifier</Button>
                </Link>
              )}
            </div>
            <p className="text-sm text-[hsl(var(--muted-foreground))]">{name}</p>
          </CardHeader>
          <CardContent>
            {bio ? (
              <p className="whitespace-pre-wrap break-words text-sm leading-6">{bio}</p>
            ) : (
              <p className="text-sm text-[hsl(var(--muted-foreground))]">Aucune bio pour le moment.</p>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
