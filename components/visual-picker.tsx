"use client";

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
  return `flex flex-col items-center gap-1 rounded-lg border p-2 transition ${
    selected
      ? "border-[hsl(var(--primary))] bg-[hsl(var(--muted))]"
      : "border-transparent hover:bg-[hsl(var(--muted))]"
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
  const shape = kind === "avatar" ? "h-12 w-12 rounded-full" : "h-12 w-20 rounded-md";
  const seasonTheme = VISUAL_THEMES.find((theme) => theme.id === seasonThemeId) ?? VISUAL_THEMES[0];
  const autoPreview =
    kind === "avatar"
      ? resolveAvatar(AUTO_CHOICE, seasonTheme.id)
      : resolveBanner(AUTO_CHOICE, seasonTheme.id);

  const optionsFor = (theme: VisualTheme) => (kind === "avatar" ? theme.avatars : [theme.banner]);

  return (
    <div className="space-y-3">
      <input type="hidden" name={inputName} value={value} />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="space-y-2">
          <p className="text-xs font-semibold">Auto</p>
          <button
            type="button"
            onClick={() => onChange(AUTO_CHOICE)}
            aria-pressed={value === AUTO_CHOICE}
            className={optionClass(value === AUTO_CHOICE)}
          >
            <span
              className={shape}
              style={thumbStyle(autoPreview.src)}
              role="img"
              aria-label={`Aperçu ${autoPreview.label}`}
            />
            <span className="text-[11px] text-[hsl(var(--muted-foreground))]">Saison actuelle</span>
          </button>
        </div>

        {VISUAL_THEMES.map((theme) => (
          <div key={theme.id} className="space-y-2">
            <div>
              <p className="text-xs font-semibold">{theme.label}</p>
              <p className="text-[11px] text-[hsl(var(--muted-foreground))]">{theme.period}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {optionsFor(theme).map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => onChange(option.id)}
                  aria-pressed={value === option.id}
                  aria-label={option.label}
                  title={option.label}
                  className={optionClass(value === option.id)}
                >
                  <span className={shape} style={thumbStyle(option.src)} role="img" aria-label={option.label} />
                  <span className="text-[11px] text-[hsl(var(--muted-foreground))]">{option.label}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
