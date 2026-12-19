import { Card, CardContent } from "@/components/ui/card";
import { PostCard } from "@/components/post-card";
import { ProfileCommentCard } from "@/components/profile-comment-card";
import { ShowMore } from "@/components/show-more";
import { getCommentsByAuthor, getCommentsOnPostsByAuthor, getPostsByAuthor, getPostsByFollowing, getProfileMentions } from "@/lib/feed";
import { mergeProfileActivity } from "@/lib/profile-activity";

export async function ProfileActivity({
  userId,
  currentUserId,
  handle,
  canInteract,
  canCommentToday,
}: {
  userId: string;
  currentUserId?: string;
  handle?: string;
  canInteract: boolean;
  canCommentToday: boolean;
}) {
  const isOwnProfile = !!currentUserId && currentUserId === userId;
  const [posts, comments, receivedComments, followedPosts, mentions] = await Promise.all([
    getPostsByAuthor(userId, currentUserId).catch(() => []),
    getCommentsByAuthor(userId).catch(() => []),
    getCommentsOnPostsByAuthor(userId).catch(() => []),
    isOwnProfile ? getPostsByFollowing(userId, currentUserId) : Promise.resolve([]),
    handle ? getProfileMentions(handle, currentUserId).catch(() => ({ posts: [], comments: [] })) : Promise.resolve({ posts: [], comments: [] }),
  ]);
  const activity = mergeProfileActivity(posts, [...comments, ...receivedComments], followedPosts, mentions.posts, mentions.comments);

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold">Activité</h2>
        <span className="text-xs text-[hsl(var(--muted-foreground))]">{activity.length}</span>
      </div>
      {activity.length === 0 ? (
        <Card>
          <CardContent className="p-5 text-sm text-[hsl(var(--muted-foreground))]">
            Aucune activité pour le moment.
          </CardContent>
        </Card>
      ) : (
        <ShowMore key={`activity-${userId}-${isOwnProfile}`} label="publications et commentaires">
          {activity.map(({ kind, item }) =>
            kind === "post" ? (
              <PostCard
                key={`post-${item.id}`}
                post={item}
                canInteract={canInteract}
                canCommentToday={canCommentToday}
                currentUserId={currentUserId}
              />
            ) : (
              <ProfileCommentCard
                key={`comment-${item.id}`}
                comment={item}
                canDelete={!!currentUserId && item.author.id === currentUserId}
              />
            )
          )}
        </ShowMore>
      )}
    </section>
  );
}
