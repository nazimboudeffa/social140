import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { ObjectId } from "mongodb";
import Link from "next/link";
import { auth } from "@/auth";
import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { getDb } from "@/lib/db";
import { getRecentAdminUsers, hasAdminAccess, updateBlock } from "@/lib/admin";
import { ACTIVE_WINDOW_DAYS } from "@/lib/constants";
import { estimateDbSize, formatSize } from "@/lib/db-size";

export const dynamic = "force-dynamic";

async function requireAdmin() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const db = await getDb();
  if (!(await hasAdminAccess(db, session.user.id, session.user.email))) notFound();
  return session;
}

async function deleteMessage(formData: FormData) {
  "use server";
  await requireAdmin();
  const kind = String(formData.get("kind") ?? "");
  const id = String(formData.get("id") ?? "");
  if (!ObjectId.isValid(id)) return;
  const db = await getDb();
  if (kind === "post") {
    await Promise.all([
      db.collection("comments").deleteMany({ postId: new ObjectId(id) }),
      db.collection("likes").deleteMany({ postId: new ObjectId(id) }),
    ]);
    await db.collection("posts").deleteOne({ _id: new ObjectId(id) });
  } else if (kind === "comment") {
    await db.collection("comments").deleteOne({ _id: new ObjectId(id) });
  }
  revalidatePath("/admin");
  revalidatePath("/");
}

async function changeBlock(formData: FormData) {
  "use server";
  await requireAdmin();
  const db = await getDb();
  await updateBlock(db, formData.get("id"), formData.get("action"));
  revalidatePath("/admin");
}

export default async function AdminPage() {
  await requireAdmin();
  const db = await getDb();
  const since = new Date(Date.now() - ACTIVE_WINDOW_DAYS * 24 * 60 * 60 * 1000);

  const [userCount, postCount, commentCount, likeCount, activeAuthors, recentUsers, recentPosts, recentComments] =
    await Promise.all([
      db.collection("users").countDocuments(),
      db.collection("posts").countDocuments(),
      db.collection("comments").countDocuments(),
      db.collection("likes").countDocuments(),
      db
        .collection("posts")
        .distinct("authorId", { createdAt: { $gte: since } })
        .then(async (postAuthors) => {
          const commentAuthors = await db
            .collection("comments")
            .distinct("authorId", { createdAt: { $gte: since } });
          return new Set([...postAuthors, ...commentAuthors].map(String)).size;
        }),
      getRecentAdminUsers(db),
      db.collection("posts").find({}).sort({ createdAt: -1 }).limit(20).toArray(),
      db.collection("comments").find({}).sort({ createdAt: -1 }).limit(20).toArray(),
    ]);

  const blocked = await db.collection("blockedUsers").find({}, { projection: { _id: 1 } }).toArray();
  const blockedIds = new Set(blocked.map((entry) => entry._id.toString()));

  const authorIds = [
    ...new Set(
      [...recentPosts, ...recentComments]
        .map((message) => String(message.authorId))
        .filter((id) => ObjectId.isValid(id))
    ),
  ];
  const authors = await db
    .collection("users")
    .find(
      { _id: { $in: authorIds.map((id) => new ObjectId(id)) } },
      { projection: { handle: 1 } }
    )
    .toArray();
  const handleById = new Map(authors.map((author) => [author._id.toString(), author.handle]));

  const stats: Array<[string, number]> = [
    ["Utilisateurs", userCount],
    [`Actifs (${ACTIVE_WINDOW_DAYS} jours)`, activeAuthors],
    ["Messages", postCount],
    ["Commentaires", commentCount],
    ["Likes", likeCount],
  ];

  const estimatedSize = estimateDbSize({
    profiles: userCount,
    messages: postCount + commentCount,
    likes: likeCount,
  });

  const messageRow = (kind: "post" | "comment", message: any) => (
    <li key={`${kind}-${message._id}`} className="flex items-start justify-between gap-3 border-t py-2 first:border-t-0">
      <div className="min-w-0 text-sm">
        <p className="break-words">{String(message.content ?? "")}</p>
        <p className="text-xs text-[hsl(var(--muted-foreground))]">
          @{handleById.get(String(message.authorId)) ?? "?"} ·{" "}
          {new Date(message.createdAt).toLocaleString("fr-FR")}
        </p>
      </div>
      <form action={deleteMessage}>
        <input type="hidden" name="kind" value={kind} />
        <input type="hidden" name="id" value={String(message._id)} />
        <Button type="submit" size="sm" variant="outline">
          Supprimer
        </Button>
      </form>
    </li>
  );

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-6">
        <Card>
          <CardHeader className="pb-3">
            <h1 className="text-lg font-semibold">Dashboard</h1>
            <p className="text-sm text-[hsl(var(--muted-foreground))]">
              Réservé aux administrateurs et aux super-admins.
            </p>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {stats.map(([label, value]) => (
                <div key={label} className="rounded-lg border p-3 text-center">
                  <dd className="text-xl font-semibold">{value.toLocaleString("fr-FR")}</dd>
                  <dt className="text-xs text-[hsl(var(--muted-foreground))]">{label}</dt>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <h2 className="font-semibold">Taille estimée de la base de données</h2>
          </CardHeader>
          <CardContent className="space-y-3">
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between gap-3">
                <dt>Profils</dt><dd>{formatSize(estimatedSize.profiles)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt>Messages et commentaires</dt><dd>{formatSize(estimatedSize.messages)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt>Likes</dt><dd>{formatSize(estimatedSize.likes)}</dd>
              </div>
              <div className="flex justify-between gap-3 border-t pt-2 font-semibold">
                <dt>Total estimé</dt><dd>{formatSize(estimatedSize.total)}</dd>
              </div>
            </dl>
            <p className="text-xs text-[hsl(var(--muted-foreground))]">
              Estimation basée sur les nombres actuels de profils, messages, commentaires et likes,
              avec une approximation des index. Les autres données et les sauvegardes ne sont pas incluses ;
              la taille réelle peut différer.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <h2 className="font-semibold">Derniers utilisateurs</h2>
          </CardHeader>
          <CardContent>
            <ul>
              {recentUsers.map((user) => {
                const isUserBlocked = blockedIds.has(String(user._id));
                return (
                  <li key={String(user._id)} className="flex items-center justify-between gap-3 border-t py-2 text-sm first:border-t-0">
                    <Link href={`/u/${encodeURIComponent(user.handle ?? String(user._id))}`} className="underline">
                      @{user.handle ?? "?"}
                    </Link>
                    <span className="flex items-center gap-2">
                      {user.isSuperAdmin ? (
                        <span className="text-xs text-[hsl(var(--muted-foreground))]">Super-admin</span>
                      ) : (
                        <>
                          {isUserBlocked && (
                            <span className="text-xs text-[hsl(var(--muted-foreground))]">Bloqué</span>
                          )}
                          <form action={changeBlock}>
                            <input type="hidden" name="id" value={String(user._id)} />
                            <input type="hidden" name="action" value={isUserBlocked ? "unblock" : "block"} />
                            <Button type="submit" size="sm" variant="outline">
                              {isUserBlocked ? "Débloquer" : "Bloquer"}
                            </Button>
                          </form>
                        </>
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <h2 className="font-semibold">Derniers messages</h2>
          </CardHeader>
          <CardContent>
            <ul>{recentPosts.map((post) => messageRow("post", post))}</ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <h2 className="font-semibold">Derniers commentaires</h2>
          </CardHeader>
          <CardContent>
            <ul>{recentComments.map((comment) => messageRow("comment", comment))}</ul>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
