import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { Header } from "@/components/header";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ProfileForm } from "@/components/profile-form";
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

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-6">
        <Card>
          <CardHeader>
            <h1 className="text-lg font-semibold">
              Profil de {user?.email || session.user?.email || ""}
            </h1>
            <p className="text-sm text-[hsl(var(--muted-foreground))]">
              Modifiez votre nom d'utilisateur et votre bio (texte uniquement, 140 caractères).
            </p>
          </CardHeader>
          <CardContent>
            <ProfileForm initialHandle={initialHandle} initialBio={initialBio} />
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
