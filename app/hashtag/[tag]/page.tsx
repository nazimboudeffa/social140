import { auth } from "@/auth";
import { Header } from "@/components/header";
import { PostCard } from "@/components/post-card";
import { Card, CardContent } from "@/components/ui/card";
import { canUserPostToday } from "@/lib/daily-limit";
import { getPostsByHashtag } from "@/lib/feed";
import { isValidHashtag } from "@/lib/hashtags";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function HashtagPage({ params }: { params: Promise<{ tag: string }> }) {
  const { tag } = await params;
  if (!isValidHashtag(tag)) notFound();

  const session = await auth();
  const currentUserId = session?.user?.id;
  const [posts, canCommentToday] = await Promise.all([
    getPostsByHashtag(tag, currentUserId),
    currentUserId ? canUserPostToday(currentUserId) : false,
  ]);

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-6">
        <h1 className="text-xl font-semibold">#{tag}</h1>
        {posts.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-sm text-[hsl(var(--muted-foreground))]">
              Aucun message pour ce hashtag.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                canInteract={!!currentUserId}
                canCommentToday={canCommentToday}
                currentUserId={currentUserId}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
