import Link from "next/link";
import { Header } from "@/components/header";
import { Card, CardContent } from "@/components/ui/card";
import { getPopularHashtags } from "@/lib/feed";
import { TOP_LIMIT } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function HashtagsPage() {
  const hashtags = await getPopularHashtags(TOP_LIMIT);

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-6">
        <div>
          <h1 className="text-xl font-semibold">Hashtags populaires</h1>
          <p className="mt-1 text-sm text-[hsl(var(--muted-foreground))]">
            Classement des {TOP_LIMIT} hashtags, du plus utilisé au moins utilisé dans les
            publications.
          </p>
        </div>
        {hashtags.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-sm text-[hsl(var(--muted-foreground))]">
              Aucun hashtag pour le moment.
            </CardContent>
          </Card>
        ) : (
          <ol className="grid grid-cols-1 gap-3">
            {hashtags.map(({ tag, count }, index) => (
              <li key={tag}>
                <Link
                  href={`/hashtag/${encodeURIComponent(tag)}`}
                  className="flex h-full items-center justify-between gap-3 rounded-xl border bg-[hsl(var(--card))] p-4 shadow-sm hover:border-blue-300 hover:bg-blue-50"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[hsl(var(--muted))] text-sm font-semibold text-[hsl(var(--foreground))]">
                      {index + 1}
                    </span>
                    <span className="truncate font-medium text-blue-600">#{tag}</span>
                  </span>
                  <span className="shrink-0 text-xs text-[hsl(var(--muted-foreground))]">
                    {count} {count === 1 ? "mention" : "mentions"}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        )}
      </main>
    </div>
  );
}
