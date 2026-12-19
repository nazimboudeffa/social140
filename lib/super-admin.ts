/**
 * Super-admins, comme sur Roll6 : définis par la variable d'environnement
 * SUPER_ADMIN_EMAIL (un email, ou plusieurs séparés par des virgules),
 * hors base de données. Aucun champ du profil ne peut donner cet accès.
 */
export function isSuperAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const allowed = (process.env.SUPER_ADMIN_EMAIL ?? "")
    .split(",")
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);
  return allowed.includes(email.trim().toLowerCase());
}
