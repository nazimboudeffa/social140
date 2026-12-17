import { notFound } from "next/navigation";
import { auth } from "@/auth";
import Link from "next/link";
import { Header } from "@/components/header";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ProfileActivity } from "@/components/profile-activity";
import { canUserPostToday } from "@/lib/daily-limit";
import { getPublicProfileByHandleOrId } from "@/lib/users";

export const dynamic = "force-dynamic";

export default async function UserProfilePage({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  const user = await getPublicProfileByHandleOrId(handle).catch(() => null);
  if (!user) notFound();

  const session = await auth();
  const currentUserId = session?.user?.id;
  const userId = (user as any)._id?.toString() ?? "";
  const isOwnProfile = currentUserId === userId;
  const canCommentToday = currentUserId ? await canUserPostToday(currentUserId) : false;

  const displayHandle = (user.handle as string | undefined) || "profil";
  const bio = (user.bio as string | undefined) || "";

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-6">
        <Card>
          <CardHeader className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-semibold">@{displayHandle}</h1>
              </div>
              {isOwnProfile && (
                <Link href="/profile">
                  <Button size="sm" variant="outline">Modifier</Button>
                </Link>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {bio ? (
              <p className="whitespace-pre-wrap break-words text-sm leading-6">{bio}</p>
            ) : (
              <p className="text-sm text-[hsl(var(--muted-foreground))]">Aucune bio pour le moment.</p>
            )}
          </CardContent>
        </Card>

        <ProfileActivity
          userId={userId}
          currentUserId={currentUserId}
          canInteract={!!currentUserId}
          canCommentToday={canCommentToday}
        />
      </main>
    </div>
  );
}
