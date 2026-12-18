import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { Header } from "@/components/header";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { FollowingGraphView } from "@/components/following-graph";
import { getDb } from "@/lib/db";
import { getFollowingGraph } from "@/lib/graph";
import { GRAPH_MAX_NODES } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function GraphPage() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) redirect("/login");

  const graph = await getFollowingGraph(await getDb(), userId);

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-6">
        <Card>
          <CardHeader className="pb-3">
            <h1 className="text-lg font-semibold">Mon réseau</h1>
            <p className="text-sm text-[hsl(var(--muted-foreground))]">
              Le graphe des abonnements atteignables depuis votre profil, de
              proche en proche. Chaque flèche va du suiveur au profil suivi.
              Cliquez sur un profil pour le visiter.
            </p>
          </CardHeader>
          <CardContent>
            <FollowingGraphView graph={graph} />
            <p className="mt-2 text-xs text-[hsl(var(--muted-foreground))]">
              {graph.nodes.length} profil{graph.nodes.length > 1 ? "s" : ""},{" "}
              {graph.edges.length} abonnement{graph.edges.length > 1 ? "s" : ""}.
              {graph.truncated &&
                ` Le graphe est limité à ${GRAPH_MAX_NODES} profils.`}
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
