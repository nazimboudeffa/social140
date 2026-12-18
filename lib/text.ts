import { MAX_TEXT_LENGTH } from "./constants.ts";

export function charCount(text: string) {
  return [...new Intl.Segmenter("fr", { granularity: "grapheme" }).segment(text)].length;
}

export function validateText(input: unknown): string {
  const raw = typeof input === "string" ? input : "";
  // Texte uniquement: on normalise les espaces, pas de HTML interprété.
  const text = raw.replace(/\s+/g, " ").trim();
  const count = charCount(text);

  if (!text) {
    throw new Error("Le message est vide.");
  }
  if (count > MAX_TEXT_LENGTH) {
    throw new Error(`Le message dépasse ${MAX_TEXT_LENGTH} caractères.`);
  }

  return text;
}
