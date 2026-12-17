import { Card, CardContent } from "@/components/ui/card";
import { PostCard } from "@/components/post-card";
import { ProfileCommentCard } from "@/components/profile-comment-card";
import { getCommentsByAuthor, getPostsByAuthor, getPostsByFollowing } from "@/lib/feed";

export async function ProfileActivity({
  userId,
  currentUserId,
  canInteract,
  canCommentToday,
}: {
  userId: string;
  currentUserId?: string;
  canInteract: boolean;
  canCommentToday: boolean;
}) {
  const isOwnProfile = !!currentUserId && currentUserId === userId;
  const [posts, comments, followedPosts] = await Promise.all([
    getPostsByAuthor(userId, currentUserId).catch(() => []),
    getCommentsByAuthor(userId).catch(() => []),
    isOwnProfile ? getPostsByFollowing(userId, currentUserId) : Promise.resolve([]),
  ]);
  const canDelete = canInteract && currentUserId === userId;

  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">Messages</h2>
          <span className="text-xs text-[hsl(var(--muted-foreground))]">{posts.length}</span>
        </div>
        {posts.length === 0 ? (
          <Card>
            <CardContent className="p-5 text-sm text-[hsl(var(--muted-foreground))]">
              Aucun message publié.
            </CardContent>
          </Card>
        ) : (
          posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              canInteract={canInteract}
              canCommentToday={canCommentToday}
              currentUserId={currentUserId}
            />
          ))
        )}
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">Commentaires</h2>
          <span className="text-xs text-[hsl(var(--muted-foreground))]">{comments.length}</span>
        </div>
        {comments.length === 0 ? (
          <Card>
            <CardContent className="p-5 text-sm text-[hsl(var(--muted-foreground))]">
              Aucun commentaire publié.
            </CardContent>
          </Card>
        ) : (
          comments.map((comment) => (
            <ProfileCommentCard key={comment.id} comment={comment} canDelete={canDelete} />
          ))
        )}
      </section>

      {isOwnProfile && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold">Messages de mes abonnements</h2>
            <span className="text-xs text-[hsl(var(--muted-foreground))]">{followedPosts.length}</span>
          </div>
          {followedPosts.length === 0 ? (
            <Card>
              <CardContent className="p-5 text-sm text-[hsl(var(--muted-foreground))]">
                Aucun message de vos abonnements pour le moment.
              </CardContent>
            </Card>
          ) : (
            followedPosts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                canInteract={canInteract}
                canCommentToday={canCommentToday}
                currentUserId={currentUserId}
              />
            ))
          )}
        </section>
      )}
    </div>
  );
}
