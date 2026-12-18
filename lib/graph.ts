import { ObjectId, type Db } from "mongodb";
import { GRAPH_MAX_NODES } from "./constants.ts";

export type GraphNode = {
  id: string;
  handle: string;
  name: string | null;
  avatarId: string | null;
  depth: number;
  isSelf: boolean;
};

export type GraphEdge = { from: string; to: string };

export type FollowingGraph = {
  nodes: GraphNode[];
  edges: GraphEdge[];
  truncated: boolean;
};

type UserRecord = {
  _id: ObjectId;
  handle?: string;
  name?: string | null;
  avatarId?: string | null;
  followingIds?: string[];
};

/**
 * Graphe des abonnements atteignable depuis un utilisateur, en largeur :
 * lui, les profils qu'il suit, ceux qu'ils suivent, et ainsi de suite,
 * jusqu'à GRAPH_MAX_NODES nœuds. Les flèches vont du suiveur au suivi.
 */
export async function getFollowingGraph(db: Db, userId: string): Promise<FollowingGraph> {
  const nodes = new Map<string, GraphNode>();
  const edges: GraphEdge[] = [];
  let truncated = false;

  let frontier = [userId];
  let depth = 0;

  while (frontier.length > 0) {
    const objectIds = frontier.filter((id) => ObjectId.isValid(id)).map((id) => new ObjectId(id));
    const users = await db
      .collection<UserRecord>("users")
      .find(
        { _id: { $in: objectIds } },
        { projection: { handle: 1, name: 1, avatarId: 1, followingIds: 1 } }
      )
      .toArray();
    const byId = new Map(users.map((user) => [user._id.toString(), user]));

    const next: string[] = [];
    for (const id of frontier) {
      const user = byId.get(id);
      if (!user || nodes.has(id)) continue;
      if (nodes.size >= GRAPH_MAX_NODES) {
        truncated = true;
        continue;
      }
      nodes.set(id, {
        id,
        handle: user.handle || id,
        name: user.name ?? null,
        avatarId: user.avatarId ?? null,
        depth,
        isSelf: id === userId,
      });
      for (const targetId of user.followingIds ?? []) {
        edges.push({ from: id, to: targetId });
        if (!nodes.has(targetId) && !next.includes(targetId)) next.push(targetId);
      }
    }

    frontier = next;
    depth += 1;
  }

  return {
    nodes: [...nodes.values()],
    edges: edges.filter((edge) => nodes.has(edge.from) && nodes.has(edge.to)),
    truncated,
  };
}
