import { auth } from "@/auth";
import { getFeed } from "@/lib/feed";
import { canUserPostToday } from "@/lib/daily-limit";
import { Header } from "@/components/header";
import { PostComposer } from "@/components/post-composer";
import { PostCard } from "@/components/post-card";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await auth();
  const userId = session?.user?.id;
  const posts = await getFeed(userId).catch(() => []);
  const signedIn = !!userId;

  const canPostToday = userId ? await canUserPostToday(userId) : false;

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-6">
        <Card>
          <CardHeader className="pb-3">
            <h2 className="text-base font-semibold">Publier un message</h2>
          </CardHeader>
          <CardContent>
            {signedIn ? (
              <PostComposer disabled={!canPostToday} />
            ) : (
              <p className="text-sm text-[hsl(var(--muted-foreground))]">
                Connectez-vous avec un lien magique pour publier, liker et commenter.
              </p>
            )}
          </CardContent>
        </Card>

        <div className="space-y-4">
          {posts.length === 0 ? (
            <Card>
              <CardContent className="p-6 text-sm text-[hsl(var(--muted-foreground))]">
                Aucun message pour le moment. Soyez le premier à publier.
              </CardContent>
            </Card>
          ) : (
            posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                canInteract={signedIn}
                canCommentToday={canPostToday}
                currentUserId={userId}
              />
            ))
          )}
        </div>
      </main>
    </div>
  );
}
