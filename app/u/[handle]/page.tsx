import { notFound } from "next/navigation";
import { auth } from "@/auth";
import Link from "next/link";
import { Header } from "@/components/header";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ProfileActivity } from "@/components/profile-activity";
import { FollowButton } from "@/components/follow-button";
import { canUserPostToday } from "@/lib/daily-limit";
import { getDb } from "@/lib/db";
import { getFollowingIds } from "@/lib/following";
import { getCurrentTheme, resolveAvatar, resolveBanner } from "@/lib/profile-visuals";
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
  const isFollowing = currentUserId && !isOwnProfile
    ? (await getFollowingIds(await getDb(), currentUserId)).includes(userId)
    : false;

  const displayHandle =
    (user.handle as string | undefined) ||
    (user.name as string | undefined) ||
    ((user.email as string | undefined)?.split("@")[0] ?? "") ||
    "profil";
  const bio = (user.bio as string | undefined) || "";

  const seasonThemeId = getCurrentTheme().id;
  const avatar = resolveAvatar((user as any).avatarId, seasonThemeId);
  const banner = resolveBanner((user as any).bannerId, seasonThemeId);
  const bannerStyle = {
    backgroundImage: `url("${banner.src}")`,
    backgroundSize: "cover",
    backgroundPosition: "center",
  };
  const avatarStyle = {
    backgroundImage: `url("${avatar.src}")`,
    backgroundSize: "cover",
    backgroundPosition: "center",
  };

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-6">
        <Card>
          <div
            className="h-28 rounded-t-xl"
            style={bannerStyle}
            role="img"
            aria-label={`Bannière ${banner.label}`}
          />
          <CardHeader className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <div
                  className="-mt-10 h-16 w-16 shrink-0 rounded-full border-4 border-white"
                  style={avatarStyle}
                  role="img"
                  aria-label={`Avatar ${avatar.label}`}
                />
                <h1 className="text-xl font-semibold">@{displayHandle}</h1>
              </div>
              {isOwnProfile ? (
                <Link href="/profile">
                  <Button size="sm" variant="outline">Modifier</Button>
                </Link>
              ) : currentUserId ? (
                <FollowButton userId={userId} following={isFollowing} />
              ) : (
                <Link href="/login">
                  <Button size="sm">S&apos;abonner</Button>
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
          handle={typeof user.handle === "string" && user.handle ? user.handle : undefined}
          canInteract={!!currentUserId}
          canCommentToday={canCommentToday}
        />
      </main>
    </div>
  );
}
