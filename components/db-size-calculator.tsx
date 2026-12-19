"use client";

import { useState } from "react";
import {
  MAX_FOLLOWING,
  MAX_TEXT_LENGTH,
  PAGE_SIZE,
  TOTAL_MESSAGE_LIMIT,
} from "@/lib/constants";

// Estimations tout compris, index MongoDB inclus (voir l'article Substack).
const BYTES_PER_MESSAGE = 500;
const BYTES_PER_PROFILE = 1024;
const BYTES_PER_LIKE = 150;
const LIKES_PER_ACTIVE_USER = 100;

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${Math.round(bytes)} o`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} Ko`;
  if (bytes < 1024 * 1024 * 1024) {
    const mo = bytes / (1024 * 1024);
    return `${mo < 10 ? mo.toFixed(1).replace(".", ",") : Math.round(mo)} Mo`;
  }
  const go = bytes / (1024 * 1024 * 1024);
  return `${go < 10 ? go.toFixed(1).replace(".", ",") : Math.round(go)} Go`;
}

const PRESETS = [10, 100, 1000, 10000, 100000, 1000000];

export function DbSizeCalculator() {
  const [activeUsers, setActiveUsers] = useState(1000);
  const [messagesPerUser, setMessagesPerUser] = useState(TOTAL_MESSAGE_LIMIT);

  const messagesBytes = activeUsers * messagesPerUser * BYTES_PER_MESSAGE;
  const profilesBytes = activeUsers * BYTES_PER_PROFILE;
  const likesBytes = activeUsers * LIKES_PER_ACTIVE_USER * BYTES_PER_LIKE;
  const totalBytes = messagesBytes + profilesBytes + likesBytes;
  const perUserBytes = totalBytes / Math.max(activeUsers, 1);
  const weeklyBackupsBytes = totalBytes * 4;

  return (
    <div className="space-y-4 rounded-lg border p-4">
      <div className="space-y-2">
        <label htmlFor="active-users" className="text-sm font-medium">
          Utilisateurs actifs : {activeUsers.toLocaleString("fr-FR")}
        </label>
        <input
          id="active-users"
          type="range"
          min={1}
          max={1000000}
          step={1}
          value={activeUsers}
          onChange={(event) => setActiveUsers(Number(event.target.value))}
          className="w-full"
        />
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setActiveUsers(preset)}
              className={`rounded-full border px-3 py-1 text-xs ${
                activeUsers === preset ? "bg-[hsl(var(--primary))] text-white" : ""
              }`}
            >
              {preset.toLocaleString("fr-FR")}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="messages-per-user" className="text-sm font-medium">
          Messages présents par utilisateur : {messagesPerUser} /{" "}
          {TOTAL_MESSAGE_LIMIT}
        </label>
        <input
          id="messages-per-user"
          type="range"
          min={1}
          max={TOTAL_MESSAGE_LIMIT}
          step={1}
          value={messagesPerUser}
          onChange={(event) => setMessagesPerUser(Number(event.target.value))}
          className="w-full"
        />
        <p className="text-xs text-[hsl(var(--muted-foreground))]">
          Atteindre {TOTAL_MESSAGE_LIMIT} messages présents demande au moins{" "}
          {TOTAL_MESSAGE_LIMIT} jours de publication quotidienne : en pratique,
          la base réelle est plusieurs fois plus petite.
        </p>
      </div>

      <dl className="space-y-1 text-sm">
        <div className="flex justify-between">
          <dt>Messages ({MAX_TEXT_LENGTH} caractères max, ~0,5 Ko tout compris)</dt>
          <dd className="font-medium">{formatSize(messagesBytes)}</dd>
        </div>
        <div className="flex justify-between">
          <dt>Profils (bio, avatar, {MAX_FOLLOWING} abonnements max)</dt>
          <dd className="font-medium">{formatSize(profilesBytes)}</dd>
        </div>
        <div className="flex justify-between">
          <dt>Likes (~{LIKES_PER_ACTIVE_USER} présents par actif)</dt>
          <dd className="font-medium">{formatSize(likesBytes)}</dd>
        </div>
        <div className="flex justify-between border-t pt-2 text-base">
          <dt className="font-semibold">Base de données, au maximum</dt>
          <dd className="font-semibold">{formatSize(totalBytes)}</dd>
        </div>
      </dl>

      <p className="text-xs text-[hsl(var(--muted-foreground))]">
        Soit moins de {formatSize(perUserBytes)} par utilisateur actif. Quatre
        sauvegardes hebdomadaires tiendraient en {formatSize(weeklyBackupsBytes)}.
        Les paramètres d’affichage — {PAGE_SIZE} messages à la fois — ne changent
        rien au stockage : la taille dépend des utilisateurs actifs, pas du
        temps, et elle diminue quand les gens partent.
      </p>
    </div>
  );
}
