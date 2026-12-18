"use client";

import { useMemo } from "react";
import type { FollowingGraph, GraphNode } from "@/lib/graph";
import { resolveAvatar } from "@/lib/profile-visuals";

const WIDTH = 800;
const HEIGHT = 600;

type PlacedNode = GraphNode & { x: number; y: number };

/**
 * Placement par simulation physique simple et déterministe : les nœuds se
 * repoussent, les flèches agissent comme des ressorts, le centre attire
 * doucement. L'utilisateur de départ reste au centre.
 */
function layout(graph: FollowingGraph): PlacedNode[] {
  const nodes: PlacedNode[] = graph.nodes.map((node, index) => {
    if (node.isSelf) return { ...node, x: WIDTH / 2, y: HEIGHT / 2 };
    const angle = (index / Math.max(graph.nodes.length, 1)) * Math.PI * 2;
    const radius = 90 + node.depth * 80;
    return {
      ...node,
      x: WIDTH / 2 + Math.cos(angle) * radius,
      y: HEIGHT / 2 + Math.sin(angle) * radius,
    };
  });
  const byId = new Map(nodes.map((node) => [node.id, node]));

  for (let iteration = 0; iteration < 300; iteration += 1) {
    const forces = new Map(nodes.map((node) => [node.id, { x: 0, y: 0 }]));

    for (let i = 0; i < nodes.length; i += 1) {
      for (let j = i + 1; j < nodes.length; j += 1) {
        const a = nodes[i];
        const b = nodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const distanceSq = Math.max(dx * dx + dy * dy, 100);
        const force = 9000 / distanceSq;
        const distance = Math.sqrt(distanceSq);
        const fx = (dx / distance) * force;
        const fy = (dy / distance) * force;
        forces.get(a.id)!.x += fx;
        forces.get(a.id)!.y += fy;
        forces.get(b.id)!.x -= fx;
        forces.get(b.id)!.y -= fy;
      }
    }

    for (const edge of graph.edges) {
      const a = byId.get(edge.from);
      const b = byId.get(edge.to);
      if (!a || !b) continue;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const distance = Math.max(Math.hypot(dx, dy), 1);
      const force = (distance - 130) * 0.02;
      const fx = (dx / distance) * force;
      const fy = (dy / distance) * force;
      forces.get(a.id)!.x += fx;
      forces.get(a.id)!.y += fy;
      forces.get(b.id)!.x -= fx;
      forces.get(b.id)!.y -= fy;
    }

    for (const node of nodes) {
      if (node.isSelf) continue;
      const force = forces.get(node.id)!;
      force.x += (WIDTH / 2 - node.x) * 0.01;
      force.y += (HEIGHT / 2 - node.y) * 0.01;
      node.x = Math.min(WIDTH - 40, Math.max(40, node.x + force.x));
      node.y = Math.min(HEIGHT - 40, Math.max(40, node.y + force.y));
    }
  }

  return nodes;
}

export function FollowingGraphView({ graph }: { graph: FollowingGraph }) {
  const placed = useMemo(() => layout(graph), [graph]);
  const byId = new Map(placed.map((node) => [node.id, node]));

  if (graph.nodes.length <= 1) {
    return (
      <p className="text-sm text-[hsl(var(--muted-foreground))]">
        Votre graphe est encore vide : suivez un premier profil, et le réseau
        apparaîtra ici, de proche en proche.
      </p>
    );
  }

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className="h-auto w-full"
      role="img"
      aria-label="Graphe des abonnements atteignables depuis votre profil"
    >
      <defs>
        <marker
          id="graph-arrow"
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 0 L 10 5 L 0 10 z" fill="hsl(var(--muted-foreground))" />
        </marker>
        {placed.map((node) => (
          <clipPath key={node.id} id={`graph-clip-${node.id}`}>
            <circle cx={node.x} cy={node.y} r={node.isSelf ? 26 : 20} />
          </clipPath>
        ))}
      </defs>

      {graph.edges.map((edge) => {
        const from = byId.get(edge.from);
        const to = byId.get(edge.to);
        if (!from || !to) return null;
        const dx = to.x - from.x;
        const dy = to.y - from.y;
        const distance = Math.max(Math.hypot(dx, dy), 1);
        const trim = (to.isSelf ? 30 : 24) / distance;
        return (
          <line
            key={`${edge.from}-${edge.to}`}
            x1={from.x}
            y1={from.y}
            x2={to.x - dx * trim}
            y2={to.y - dy * trim}
            stroke="hsl(var(--muted-foreground))"
            strokeOpacity="0.45"
            strokeWidth="1.5"
            markerEnd="url(#graph-arrow)"
          />
        );
      })}

      {placed.map((node) => {
        const radius = node.isSelf ? 26 : 20;
        const avatar = resolveAvatar(node.avatarId ?? undefined);
        return (
          <a key={node.id} href={`/u/${encodeURIComponent(node.handle)}`}>
            <title>@{node.handle}</title>
            <circle
              cx={node.x}
              cy={node.y}
              r={radius + 2}
              fill="white"
              stroke={node.isSelf ? "hsl(var(--primary))" : "hsl(var(--border))"}
              strokeWidth={node.isSelf ? 3 : 1.5}
            />
            <image
              href={avatar.src}
              x={node.x - radius}
              y={node.y - radius}
              width={radius * 2}
              height={radius * 2}
              clipPath={`url(#graph-clip-${node.id})`}
            />
            <text
              x={node.x}
              y={node.y + radius + 16}
              textAnchor="middle"
              fontSize="12"
              fontWeight={node.isSelf ? 700 : 400}
              fill="hsl(var(--foreground))"
            >
              @{node.handle}
            </text>
          </a>
        );
      })}
    </svg>
  );
}
