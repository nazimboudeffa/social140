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
import { getFollowedProfiles, getFollowingIds } from "@/lib/following";
import { MAX_FOLLOWING } from "@/lib/constants";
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
  const db = await getDb();
  const [canCommentToday, isFollowing, following] = await Promise.all([
    currentUserId ? canUserPostToday(currentUserId) : Promise.resolve(false),
    currentUserId && !isOwnProfile
      ? getFollowingIds(db, currentUserId).then((ids) => ids.includes(userId))
      : Promise.resolve(false),
    getFollowedProfiles(db, userId),
  ]);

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
          <CardContent className="space-y-5">
            {bio ? (
              <p className="whitespace-pre-wrap break-words text-sm leading-6">{bio}</p>
            ) : (
              <p className="text-sm text-[hsl(var(--muted-foreground))]">Aucune bio pour le moment.</p>
            )}

            <section className="space-y-3 border-t pt-4">
              <h2 className="text-sm font-semibold">
                Abonnements ({following.length}/{MAX_FOLLOWING})
              </h2>
              {following.length === 0 ? (
                <p className="text-sm text-[hsl(var(--muted-foreground))]">
                  Aucun abonnement pour le moment.
                </p>
              ) : (
                <ul className="flex flex-wrap gap-x-3 gap-y-2">
                  {following.map((profile) => (
                    <li key={profile.id}>
                      {profile.available ? (
                        <Link
                          href={`/u/${encodeURIComponent(profile.handle || profile.id)}`}
                          className="text-sm font-medium text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] hover:underline"
                        >
                          @{profile.name}
                        </Link>
                      ) : (
                        <span className="text-sm text-[hsl(var(--muted-foreground))]">
                          {profile.name}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>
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
