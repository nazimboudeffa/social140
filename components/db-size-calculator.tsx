"use client";

import { useState } from "react";
import {
  MAX_FOLLOWING,
  MAX_TEXT_LENGTH,
  PAGE_SIZE,
  TOTAL_MESSAGE_LIMIT,
} from "@/lib/constants";
import { estimateDbSize, formatSize } from "@/lib/db-size";

const LIKES_PER_ACTIVE_USER = 100;

const PRESETS = [10, 100, 1000, 10000, 100000, 1000000];

export function DbSizeCalculator() {
  const [activeUsers, setActiveUsers] = useState(10000);
  const [messagesPerUser, setMessagesPerUser] = useState(TOTAL_MESSAGE_LIMIT);

  const { messages: messagesBytes, profiles: profilesBytes, likes: likesBytes, total: totalBytes } = estimateDbSize({
    profiles: activeUsers,
    messages: activeUsers * messagesPerUser,
    likes: activeUsers * LIKES_PER_ACTIVE_USER,
  });
  const perUserBytes = totalBytes / Math.max(activeUsers, 1);
  const weeklyBackupsBytes = totalBytes * 4;

  return (
    <div className="w-full min-w-0 space-y-4 rounded-lg border p-3 sm:p-4">
      <div className="space-y-2">
        <label htmlFor="active-users" className="block text-sm font-medium leading-5">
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
        <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap">
          {PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setActiveUsers(preset)}
              className={`min-h-10 rounded-full border px-2 py-1 text-xs sm:px-3 ${
                activeUsers === preset ? "bg-[hsl(var(--primary))] text-white" : ""
              }`}
            >
              {preset.toLocaleString("fr-FR")}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="messages-per-user" className="block text-sm font-medium leading-5">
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

      <dl className="space-y-3 text-sm sm:space-y-1">
        <div className="grid min-w-0 grid-cols-1 gap-1 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-4">
          <dt className="break-words">Messages ({MAX_TEXT_LENGTH} caractères max, ~0,5 Ko tout compris)</dt>
          <dd className="font-medium">{formatSize(messagesBytes)}</dd>
        </div>
        <div className="grid min-w-0 grid-cols-1 gap-1 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-4">
          <dt className="break-words">Profils (bio, avatar, {MAX_FOLLOWING} abonnements max)</dt>
          <dd className="font-medium">{formatSize(profilesBytes)}</dd>
        </div>
        <div className="grid min-w-0 grid-cols-1 gap-1 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-4">
          <dt className="break-words">Likes (~{LIKES_PER_ACTIVE_USER} présents par actif)</dt>
          <dd className="font-medium">{formatSize(likesBytes)}</dd>
        </div>
        <div className="grid min-w-0 grid-cols-1 gap-1 border-t pt-2 text-base sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-4">
          <dt className="break-words font-semibold">Base de données, au maximum</dt>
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
