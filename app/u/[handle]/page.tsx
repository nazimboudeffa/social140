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
import { DEFAULT_BANNER_ID, getCurrentTheme, resolveAvatar, resolveBanner } from "@/lib/profile-visuals";
import { getPublicProfileByHandleOrId } from "@/lib/users";
import { isSuperAdminEmail } from "@/lib/super-admin";
import { hasAdminAccess } from "@/lib/admin";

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
  const [canCommentToday, isFollowing, following, isAdmin] = await Promise.all([
    currentUserId ? canUserPostToday(currentUserId) : Promise.resolve(false),
    currentUserId && !isOwnProfile
      ? getFollowingIds(db, currentUserId).then((ids) => ids.includes(userId))
      : Promise.resolve(false),
    getFollowedProfiles(db, userId),
    currentUserId ? hasAdminAccess(db, currentUserId, session?.user?.email) : Promise.resolve(false),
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
    backgroundPosition: banner.id === DEFAULT_BANNER_ID ? "left center" : "center",
  };
  const avatarStyle = {
    backgroundImage: `url("${avatar.src}")`,
    backgroundSize: "cover",
    backgroundPosition: "center",
  };

  const action = isOwnProfile ? (
    <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
      <Link href="/profile" className="inline-flex w-full sm:w-auto">
        <Button size="sm" variant="outline" className="w-full sm:w-auto">Modifier</Button>
      </Link>
    </div>
  ) : currentUserId ? (
    <FollowButton userId={userId} following={isFollowing} className="w-full sm:w-auto" />
  ) : (
    <Link href="/login" className="inline-flex w-full sm:w-auto">
      <Button size="sm" className="w-full sm:w-auto">S&apos;abonner</Button>
    </Link>
  );

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-4 sm:py-6">
        <Card className="overflow-hidden">
          {isAdmin && (
            <div className="flex flex-col gap-2 p-3 sm:flex-row">
              <Link href="/admin" className="inline-flex w-full sm:w-auto">
                <Button size="sm" className="w-full sm:w-auto">Admin Dashboard</Button>
              </Link>
              {isSuperAdminEmail(session?.user?.email) && (
                <Link href="/super-admin" className="inline-flex w-full sm:w-auto">
                  <Button size="sm" className="w-full sm:w-auto">Super Admin Dashboard</Button>
                </Link>
              )}
            </div>
          )}
          <div
            className="h-24 rounded-t-xl sm:h-32"
            style={bannerStyle}
            role="img"
            aria-label={`Bannière ${banner.label}`}
          />
          <CardHeader className="space-y-3 p-4 sm:p-5">
            <div className="flex items-start gap-3 sm:gap-4">
              <div
                className="-mt-9 h-14 w-14 shrink-0 rounded-full border-4 border-white shadow-sm sm:-mt-12 sm:h-20 sm:w-20"
                style={avatarStyle}
                role="img"
                aria-label={`Avatar ${avatar.label}`}
              />
              <div className="min-w-0 flex-1 pt-1 sm:pt-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h1 className="break-words font-semibold leading-tight sm:text-xl">@{displayHandle}</h1>
                  </div>
                  <div className="hidden shrink-0 sm:block">{action}</div>
                </div>
              </div>
            </div>
            <div className="sm:hidden">{action}</div>
          </CardHeader>
          <CardContent className="space-y-5 px-4 sm:px-5">
            {bio ? (
              <p className="whitespace-pre-wrap break-words text-sm leading-6">{bio}</p>
            ) : (
              <p className="text-sm text-[hsl(var(--muted-foreground))]">Aucune bio pour le moment.</p>
            )}

            <section className="space-y-3 border-t pt-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-sm font-semibold">Abonnements</h2>
                <span className="text-xs text-[hsl(var(--muted-foreground))]">{following.length}/{MAX_FOLLOWING}</span>
              </div>
              {following.length === 0 ? (
                <p className="text-sm text-[hsl(var(--muted-foreground))]">
                  Aucun abonnement pour le moment.
                </p>
              ) : (
                <ul className="flex flex-wrap gap-2">
                  {following.map((profile) => (
                    <li key={profile.id}>
                      {profile.available ? (
                        <Link
                          href={`/u/${encodeURIComponent(profile.handle || profile.id)}`}
                          className="inline-flex max-w-full rounded-full bg-[hsl(var(--muted))] px-2.5 py-1 text-xs font-medium text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] hover:underline"
                        >
                          <span className="truncate">@{profile.name}</span>
                        </Link>
                      ) : (
                        <span className="inline-flex max-w-full rounded-full bg-[hsl(var(--muted))] px-2.5 py-1 text-xs text-[hsl(var(--muted-foreground))]">
                          <span className="truncate">{profile.name}</span>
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
