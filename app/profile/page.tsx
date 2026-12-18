import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/auth";
import { Header } from "@/components/header";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ProfileForm } from "@/components/profile-form";
import { FollowButton } from "@/components/follow-button";
import { getDb } from "@/lib/db";
import { getFollowedProfiles } from "@/lib/following";
import { MAX_FOLLOWING } from "@/lib/constants";
import { DEFAULT_AVATAR_ID, DEFAULT_BANNER_ID, getCurrentTheme } from "@/lib/profile-visuals";
import { getUserById } from "@/lib/users";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) redirect("/login");

  const user = await getUserById(userId);
  const following = await getFollowedProfiles(await getDb(), userId);
  const initialHandle =
    (user?.handle as string | undefined) ||
    session.user?.name ||
    (session.user?.email ? session.user.email.split("@")[0] : "");
  const initialBio = (user?.bio as string | undefined) || "";
  const initialAvatarId = (user?.avatarId as string | undefined) || DEFAULT_AVATAR_ID;
  const initialBannerId = (user?.bannerId as string | undefined) || DEFAULT_BANNER_ID;
  const seasonThemeId = getCurrentTheme().id;

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-6">
        <Card>
          <CardHeader>
            <h1 className="break-all text-lg font-semibold sm:break-normal">
              {user?.email || session.user?.email || ""}
            </h1>
            <p className="text-sm text-[hsl(var(--muted-foreground))]">
              Modifiez votre nom d&apos;utilisateur, votre bio, votre avatar et votre bannière.
            </p>
          </CardHeader>
          <CardContent>
            <ProfileForm
              initialHandle={initialHandle}
              initialBio={initialBio}
              initialAvatarId={initialAvatarId}
              initialBannerId={initialBannerId}
              seasonThemeId={seasonThemeId}
            />
            <section className="mt-8 space-y-3 border-t pt-5">
              <h2 className="text-sm font-semibold">Abonnements ({following.length}/{MAX_FOLLOWING})</h2>
              {following.length === 0 ? (
                <p className="text-sm text-[hsl(var(--muted-foreground))]">
                  Vous ne suivez encore aucun profil.
                </p>
              ) : (
                <ul className="space-y-3">
                  {following.map((profile) => (
                    <li key={profile.id} className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
                      {profile.available ? (
                        <Link
                          href={`/u/${encodeURIComponent(profile.handle || profile.id)}`}
                          className="min-w-0 flex-1 truncate text-sm font-medium hover:underline"
                        >
                          @{profile.name}
                        </Link>
                      ) : (
                        <span className="min-w-0 flex-1 truncate text-sm text-[hsl(var(--muted-foreground))]">{profile.name}</span>
                      )}
                      <div className="shrink-0">
                        <FollowButton userId={profile.id} following />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
