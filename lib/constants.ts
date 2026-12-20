/**
 * Paramètres du produit Social140, centralisés.
 *
 * Toutes les valeurs qui définissent les règles du jeu vivent ici.
 * Après un changement, mettre à jour les textes affichés à l'utilisateur
 * (conditions, libellés, README) et doc/PARAMETRES.md pour rester cohérent.
 */

/** Longueur maximale d'un post ou commentaire, en graphèmes. */
export const MAX_TEXT_LENGTH = 140;

/** Longueur maximale de la bio du profil, en graphèmes. */
export const MAX_BIO_LENGTH = 140;

/** Messages par jour et par utilisateur, post ou commentaire confondus. */
export const DAILY_MESSAGE_LIMIT = 1;

/** Messages présents maximum par utilisateur, posts et commentaires confondus. */
export const TOTAL_MESSAGE_LIMIT = 140;

/** Nombre maximum de comptes inscrits. */
export const MAX_USERS = 10000;

/** Nombre maximum de profils suivis. */
export const MAX_FOLLOWING = 7;

/** Fenêtre d'activité, en jours, pour la rétention du fil. */
export const ACTIVE_WINDOW_DAYS = 28;

/** Éléments affichés à la fois, comme le nombre de profils suivis. */
export const PAGE_SIZE = 7;

/** Éléments récupérés pour le fil, l'activité et les mentions. */
export const FEED_LIMIT = 21;

/** Entrées affichées dans les classements (hashtags, profils actifs). */
export const TOP_LIMIT = 140;

/** Nœuds maximum dans le graphe des abonnements. */
export const GRAPH_MAX_NODES = 140;

/** Longueur du pseudo : minimum et maximum, en caractères. */
export const HANDLE_MIN_LENGTH = 2;
export const HANDLE_MAX_LENGTH = 20;
