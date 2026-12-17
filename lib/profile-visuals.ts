export const AUTO_CHOICE = "auto";

type BaseOption = {
  id: string;
  label: string;
  src: string;
};

export type VisualOption = BaseOption & {
  themeId: string;
  themeLabel: string;
};

export type VisualTheme = {
  id: string;
  label: string;
  period: string;
  avatars: BaseOption[];
  banner: BaseOption;
};

/**
 * Thèmes saisonniers. Les fichiers pointent vers des SVG de démonstration
 * dans /public/visuals : remplacez-les par vos propres images en gardant
 * les mêmes noms de fichiers (ou mettez à jour les `src` ici).
 */
export const VISUAL_THEMES: VisualTheme[] = [
  {
    id: "hiver",
    label: "Hiver",
    period: "Décembre – Février",
    avatars: [
      { id: "hiver-1", label: "Flocon", src: "/visuals/avatars/hiver-1.svg" },
      { id: "hiver-2", label: "Bonhomme", src: "/visuals/avatars/hiver-2.svg" },
    ],
    banner: { id: "hiver", label: "Hiver", src: "/visuals/banners/hiver.svg" },
  },
  {
    id: "printemps",
    label: "Printemps",
    period: "Mars – Mai",
    avatars: [
      { id: "printemps-1", label: "Floraison", src: "/visuals/avatars/printemps-1.svg" },
      { id: "printemps-2", label: "Papillon", src: "/visuals/avatars/printemps-2.svg" },
    ],
    banner: { id: "printemps", label: "Printemps", src: "/visuals/banners/printemps.svg" },
  },
  {
    id: "ete",
    label: "Été",
    period: "Juin – Août",
    avatars: [
      { id: "ete-1", label: "Soleil", src: "/visuals/avatars/ete-1.svg" },
      { id: "ete-2", label: "Vague", src: "/visuals/avatars/ete-2.svg" },
    ],
    banner: { id: "ete", label: "Été", src: "/visuals/banners/ete.svg" },
  },
  {
    id: "automne",
    label: "Automne",
    period: "Septembre – Novembre",
    avatars: [
      { id: "automne-1", label: "Feuille", src: "/visuals/avatars/automne-1.svg" },
      { id: "automne-2", label: "Citrouille", src: "/visuals/avatars/automne-2.svg" },
    ],
    banner: { id: "automne", label: "Automne", src: "/visuals/banners/automne.svg" },
  },
];

export const ALL_AVATARS: VisualOption[] = VISUAL_THEMES.flatMap((theme) =>
  theme.avatars.map((avatar) => ({ ...avatar, themeId: theme.id, themeLabel: theme.label }))
);

export const ALL_BANNERS: VisualOption[] = VISUAL_THEMES.map((theme) => ({
  ...theme.banner,
  themeId: theme.id,
  themeLabel: theme.label,
}));

export function getCurrentTheme(now = new Date()) {
  const month = now.getMonth();
  if (month === 11 || month <= 1) return VISUAL_THEMES[0]; // hiver
  if (month <= 4) return VISUAL_THEMES[1]; // printemps
  if (month <= 7) return VISUAL_THEMES[2]; // été
  return VISUAL_THEMES[3]; // automne
}

function themeById(themeId: string) {
  return VISUAL_THEMES.find((theme) => theme.id === themeId) ?? getCurrentTheme();
}

function withTheme(option: BaseOption, theme: VisualTheme): VisualOption {
  return { ...option, themeId: theme.id, themeLabel: theme.label };
}

export function resolveAvatar(choice?: string, themeId = getCurrentTheme().id): VisualOption {
  if (choice && choice !== AUTO_CHOICE) {
    const found = ALL_AVATARS.find((avatar) => avatar.id === choice);
    if (found) return found;
  }
  const theme = themeById(themeId);
  return withTheme(theme.avatars[0], theme);
}

export function resolveBanner(choice?: string, themeId = getCurrentTheme().id): VisualOption {
  if (choice && choice !== AUTO_CHOICE) {
    const found = ALL_BANNERS.find((banner) => banner.id === choice);
    if (found) return found;
  }
  const theme = themeById(themeId);
  return withTheme(theme.banner, theme);
}

/** Whitelist serveur : empêche d'enregistrer un chemin d'image arbitraire. */
export function normalizeVisualChoice(input: unknown, kind: "avatar" | "banner") {
  const raw = typeof input === "string" ? input.trim().toLowerCase() : "";
  if (!raw || raw === AUTO_CHOICE) return AUTO_CHOICE;

  const options = kind === "avatar" ? ALL_AVATARS : ALL_BANNERS;
  if (!options.some((option) => option.id === raw)) {
    throw new Error(`Choix de ${kind === "avatar" ? "avatar" : "bannière"} invalide.`);
  }
  return raw;
}
