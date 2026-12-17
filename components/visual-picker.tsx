"use client";

import { useState } from "react";
import {
  AUTO_CHOICE,
  resolveAvatar,
  resolveBanner,
  VISUAL_THEMES,
  type VisualTheme,
} from "@/lib/profile-visuals";

function thumbStyle(src: string) {
  return {
    backgroundImage: `url("${src}")`,
    backgroundSize: "cover",
    backgroundPosition: "center",
  };
}

function optionClass(selected: boolean) {
  return `relative flex flex-col items-center gap-2 rounded-xl border p-3 transition ${
    selected
      ? "border-[hsl(var(--primary))] bg-[hsl(var(--muted))] ring-2 ring-[hsl(var(--primary))]/20"
      : "border-[hsl(var(--border))] hover:border-[hsl(var(--primary))]/50 hover:bg-[hsl(var(--muted))]"
  }`;
}

export function VisualPicker({
  kind,
  value,
  onChange,
  seasonThemeId,
}: {
  kind: "avatar" | "banner";
  value: string;
  onChange: (id: string) => void;
  seasonThemeId: string;
}) {
  const inputName = kind === "avatar" ? "avatarId" : "bannerId";
  const shape = kind === "avatar" ? "h-16 w-16 rounded-full" : "h-16 w-28 rounded-lg";
  const seasonTheme = VISUAL_THEMES.find((theme) => theme.id === seasonThemeId) ?? VISUAL_THEMES[0];
  const autoPreview =
    kind === "avatar"
      ? resolveAvatar(AUTO_CHOICE, seasonTheme.id)
      : resolveBanner(AUTO_CHOICE, seasonTheme.id);

  const optionsFor = (theme: VisualTheme) => (kind === "avatar" ? theme.avatars : theme.banners);
  const initialTheme =
    value === AUTO_CHOICE
      ? seasonTheme
      : VISUAL_THEMES.find((theme) =>
          optionsFor(theme).some((option) => option.id === value)
        ) ?? VISUAL_THEMES[0];
  const [activeThemeId, setActiveThemeId] = useState(initialTheme.id);
  const activeTheme = VISUAL_THEMES.find((theme) => theme.id === activeThemeId) ?? VISUAL_THEMES[0];
  const activeOptions = optionsFor(activeTheme);

  return (
    <div className="space-y-4">
      <input type="hidden" name={inputName} value={value} />

      <button
        type="button"
        onClick={() => onChange(AUTO_CHOICE)}
        aria-pressed={value === AUTO_CHOICE}
        className={`${optionClass(value === AUTO_CHOICE)} w-full flex-row justify-start sm:w-auto sm:min-w-64`}
      >
        <span
          className={shape}
          style={thumbStyle(autoPreview.src)}
          role="img"
          aria-label={`Aperçu automatique ${autoPreview.label}`}
        />
        <span className="text-left">
          <span className="block text-sm font-semibold">Automatique</span>
          <span className="block text-xs text-[hsl(var(--muted-foreground))]">
            {seasonTheme.label} · saison actuelle
          </span>
        </span>
      </button>

      <div>
        <p className="mb-2 text-xs font-medium text-[hsl(var(--muted-foreground))]">Collections</p>
        <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Collections de visuels">
        {VISUAL_THEMES.map((theme) => (
          <button
            key={theme.id}
            type="button"
            role="tab"
            aria-selected={activeThemeId === theme.id}
            onClick={() => setActiveThemeId(theme.id)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition ${
              activeThemeId === theme.id
                ? "bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]"
                : "bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]"
            }`}
            title={theme.period}
          >
            {theme.label}
          </button>
        ))}
        </div>
      </div>

      <div
        className={`grid gap-3 ${kind === "avatar" ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-1 sm:grid-cols-2"}`}
        role="tabpanel"
        aria-label={`Collection ${activeTheme.label}`}
      >
        {activeOptions.map((option) => {
          const selected = value === option.id;
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onChange(option.id)}
              aria-pressed={selected}
              aria-label={option.label}
              className={optionClass(selected)}
            >
              {selected && (
                <span className="absolute right-2 top-2 rounded-full bg-[hsl(var(--primary))] px-1.5 py-0.5 text-[9px] font-semibold text-[hsl(var(--primary-foreground))]">
                  Choisi
                </span>
              )}
              <span className={shape} style={thumbStyle(option.src)} role="img" aria-label={option.label} />
              <span className="text-xs font-medium">{option.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
