import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { Header } from "@/components/header";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ProfileForm } from "@/components/profile-form";
import { DEFAULT_AVATAR_ID, DEFAULT_BANNER_ID, getCurrentTheme } from "@/lib/profile-visuals";
import { getUserById } from "@/lib/users";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) redirect("/login");

  const user = await getUserById(userId);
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
            <h1 className="text-lg font-semibold">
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
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
