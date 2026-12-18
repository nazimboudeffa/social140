import { auth } from "@/auth";
import { getFeed, getRecentComments } from "@/lib/feed";
import { mergeProfileActivity } from "@/lib/profile-activity";
import { getPostingStatus } from "@/lib/daily-limit";
import { Header } from "@/components/header";
import { PostComposer } from "@/components/post-composer";
import { PostCard } from "@/components/post-card";
import { ProfileCommentCard } from "@/components/profile-comment-card";
import { ShowMore } from "@/components/show-more";
import { FEED_LIMIT } from "@/lib/constants";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await auth();
  const userId = session?.user?.id;
  const [posts, comments] = await Promise.all([
    getFeed(userId).catch(() => []),
    getRecentComments().catch(() => []),
  ]);
  const feed = mergeProfileActivity(posts, comments, []).slice(0, FEED_LIMIT);
  const signedIn = !!userId;

  const postingStatus = userId ? await getPostingStatus(userId) : "ok";
  const canPostToday = !!userId && postingStatus === "ok";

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
              <PostComposer limit={postingStatus === "ok" ? undefined : postingStatus} />
            ) : (
              <p className="text-sm text-[hsl(var(--muted-foreground))]">
                Connectez-vous avec un lien magique pour publier, liker et commenter.
              </p>
            )}
          </CardContent>
        </Card>

        <div className="space-y-4">
          {feed.length === 0 ? (
            <Card>
              <CardContent className="p-6 text-sm text-[hsl(var(--muted-foreground))]">
                Aucun message pour le moment. Soyez le premier à publier.
              </CardContent>
            </Card>
          ) : (
            <ShowMore label="messages du fil">
              {feed.map(({ kind, item }) =>
                kind === "post" ? (
                  <PostCard
                    key={`post-${item.id}`}
                    post={item}
                    canInteract={signedIn}
                    canCommentToday={canPostToday}
                    currentUserId={userId}
                  />
                ) : (
                  <ProfileCommentCard
                    key={`comment-${item.id}`}
                    comment={item}
                    canDelete={signedIn && userId === item.author.id}
                  />
                )
              )}
            </ShowMore>
          )}
        </div>
      </main>
    </div>
  );
}
