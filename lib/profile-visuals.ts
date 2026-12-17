export const AUTO_CHOICE = "auto";
export const DEFAULT_AVATAR_ID = "default-1";
export const DEFAULT_BANNER_ID = "default-1";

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
  banners: BaseOption[];
};

/**
 * Source unique des thèmes visuels. Les fichiers sont des SVG de démonstration
 * rangés dans /public/visuals/{default,cats,seasons}. Remplacez-les par vos
 * images en gardant les mêmes noms, ou mettez à jour les `src` ici.
 */
export const VISUAL_THEMES: VisualTheme[] = [
  {
    id: "default",
    label: "Par défaut",
    period: "Toute l'année · choisi pour les nouveaux profils",
    avatars: [
      { id: "default-1", label: "Profil", src: "/visuals/default/avatars/default-1.svg" },
      { id: "default-2", label: "Étoile", src: "/visuals/default/avatars/default-2.svg" },
    ],
    banners: [
      { id: "default-1", label: "Social140", src: "/visuals/default/banners/default-1.svg" },
      { id: "default-2", label: "Bienvenue", src: "/visuals/default/banners/default-2.svg" },
    ],
  },
  {
    id: "cats",
    label: "Chats",
    period: "Toute l'année",
    avatars: [
      { id: "cats-1", label: "Chat", src: "/visuals/cats/avatars/cats-1.svg" },
      { id: "cats-2", label: "Chat joyeux", src: "/visuals/cats/avatars/cats-2.svg" },
    ],
    banners: [
      { id: "cats-1", label: "Chats", src: "/visuals/cats/banners/cats-1.svg" },
      { id: "cats-2", label: "Miaou", src: "/visuals/cats/banners/cats-2.svg" },
    ],
  },
  {
    id: "hiver",
    label: "Hiver",
    period: "Décembre – Février",
    avatars: [
      { id: "hiver-1", label: "Flocon", src: "/visuals/seasons/avatars/hiver-1.svg" },
      { id: "hiver-2", label: "Bonhomme", src: "/visuals/seasons/avatars/hiver-2.svg" },
    ],
    banners: [{ id: "hiver", label: "Hiver", src: "/visuals/seasons/banners/hiver.svg" }],
  },
  {
    id: "printemps",
    label: "Printemps",
    period: "Mars – Mai",
    avatars: [
      { id: "printemps-1", label: "Floraison", src: "/visuals/seasons/avatars/printemps-1.svg" },
      { id: "printemps-2", label: "Papillon", src: "/visuals/seasons/avatars/printemps-2.svg" },
    ],
    banners: [{ id: "printemps", label: "Printemps", src: "/visuals/seasons/banners/printemps.svg" }],
  },
  {
    id: "ete",
    label: "Été",
    period: "Juin – Août",
    avatars: [
      { id: "ete-1", label: "Soleil", src: "/visuals/seasons/avatars/ete-1.svg" },
      { id: "ete-2", label: "Vague", src: "/visuals/seasons/avatars/ete-2.svg" },
    ],
    banners: [{ id: "ete", label: "Été", src: "/visuals/seasons/banners/ete.svg" }],
  },
  {
    id: "automne",
    label: "Automne",
    period: "Septembre – Novembre",
    avatars: [
      { id: "automne-1", label: "Feuille", src: "/visuals/seasons/avatars/automne-1.svg" },
      { id: "automne-2", label: "Citrouille", src: "/visuals/seasons/avatars/automne-2.svg" },
    ],
    banners: [{ id: "automne", label: "Automne", src: "/visuals/seasons/banners/automne.svg" }],
  },
];

export const ALL_AVATARS: VisualOption[] = VISUAL_THEMES.flatMap((theme) =>
  theme.avatars.map((avatar) => ({ ...avatar, themeId: theme.id, themeLabel: theme.label }))
);

export const ALL_BANNERS: VisualOption[] = VISUAL_THEMES.flatMap((theme) =>
  theme.banners.map((banner) => ({ ...banner, themeId: theme.id, themeLabel: theme.label }))
);

export function getCurrentTheme(now = new Date()) {
  const month = now.getMonth();
  const id = month === 11 || month <= 1 ? "hiver" : month <= 4 ? "printemps" : month <= 7 ? "ete" : "automne";
  return VISUAL_THEMES.find((theme) => theme.id === id) ?? VISUAL_THEMES[0];
}

function themeById(themeId: string) {
  return VISUAL_THEMES.find((theme) => theme.id === themeId) ?? VISUAL_THEMES[0];
}

function defaultTheme() {
  return VISUAL_THEMES.find((theme) => theme.id === "default") ?? VISUAL_THEMES[0];
}

function withTheme(option: BaseOption, theme: VisualTheme): VisualOption {
  return { ...option, themeId: theme.id, themeLabel: theme.label };
}

export function resolveAvatar(choice?: string, themeId = getCurrentTheme().id): VisualOption {
  if (choice === AUTO_CHOICE) {
    const theme = themeById(themeId);
    return withTheme(theme.avatars[0], theme);
  }
  if (choice) {
    const found = ALL_AVATARS.find((avatar) => avatar.id === choice);
    if (found) return found;
  }
  const fallback = defaultTheme();
  return withTheme(fallback.avatars[0], fallback);
}

export function resolveBanner(choice?: string, themeId = getCurrentTheme().id): VisualOption {
  if (choice === AUTO_CHOICE) {
    const theme = themeById(themeId);
    return withTheme(theme.banners[0], theme);
  }
  if (choice) {
    const found = ALL_BANNERS.find((banner) => banner.id === choice);
    if (found) return found;
  }
  const fallback = defaultTheme();
  return withTheme(fallback.banners[0], fallback);
}

/** Whitelist serveur : empêche d'enregistrer un chemin d'image arbitraire. */
export function normalizeVisualChoice(input: unknown, kind: "avatar" | "banner") {
  const raw = typeof input === "string" ? input.trim().toLowerCase() : "";
  if (!raw) return kind === "avatar" ? DEFAULT_AVATAR_ID : DEFAULT_BANNER_ID;
  if (raw === AUTO_CHOICE) return AUTO_CHOICE;

  const options = kind === "avatar" ? ALL_AVATARS : ALL_BANNERS;
  if (!options.some((option) => option.id === raw)) {
    throw new Error(`Choix de ${kind === "avatar" ? "avatar" : "bannière"} invalide.`);
  }
  return raw;
}
