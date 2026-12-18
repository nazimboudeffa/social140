# Paramètres du produit

Ce document indique où modifier les principaux paramètres de Social140 (limites, quotas, règles de profil). Les valeurs sont définies dans le code ; après modification, il faut aussi mettre à jour les textes affichés à l'utilisateur (conditions, libellés, README) pour rester cohérent.

## Référence rapide

| Paramètre | Valeur actuelle | Fichier(s) principal(aux) | À mettre à jour aussi |
|---|---:|---|---|
| Longueur max d'un post/commentaire | 140 caractères (graphèmes) | `lib/text.ts` (`MAX_TEXT_LENGTH`) | `components/post-composer.tsx` (texte/garde-fou), `components/comment-form.tsx`, `app/conditions/page.tsx`, `README.md` |
| Longueur max de la bio | 140 caractères (graphèmes) | `lib/users.ts` (`normalizeBio`) | `components/profile-form.tsx` (compteur utilise `MAX_TEXT_LENGTH` de `lib/text.ts`), `app/conditions/page.tsx` si mentionné |
| Messages par jour (post ou commentaire) | 1 / jour / utilisateur | `lib/daily-limit.ts` (`DAILY_MESSAGE_LIMIT`) | `app/conditions/page.tsx`, `components/post-composer.tsx` (message), `README.md` |
| Total max de messages présents par utilisateur | 140 (posts + commentaires) | `lib/daily-limit.ts` (`TOTAL_MESSAGE_LIMIT`) | `app/conditions/page.tsx`, `components/post-composer.tsx` (message), `lib/retention.ts` (utilise cette constante), `README.md` |
| Nombre max d'abonnements | 7 profils | `lib/following.ts` (`MAX_FOLLOWING`) | `app/conditions/page.tsx`, `app/profile/page.tsx` (affichage), message d'erreur dans `lib/following.ts`, `README.md` |
| Fenêtre « utilisateur actif » | 30 jours | `lib/retention.ts` (`ACTIVE_WINDOW_DAYS`) | `app/conditions/page.tsx`, `README.md` |
| Capacité du fil global | `max(140, 140 * utilisateurs actifs)` | `lib/retention.ts` (`getFeedCapacity`) | `app/conditions/page.tsx`, `README.md` |
| Nombre de posts récupérés pour le fil | 50 | `lib/feed.ts` (`getFeed`, `.limit(50)`) | `app/page.tsx` (`slice(0, 50)`) selon le rendu voulu |
| Nombre d'éléments d'activité par catégorie (profil/mentions) | 50 | `lib/feed.ts` (valeurs par défaut `limit = 50`), `lib/following.ts` (`getFollowedPosts` limite 50), `lib/mentions.ts` (limite 50) | `README.md` (texte « 50 plus récents ») |
| Pagination « Afficher plus » | 10 éléments par clic | `components/show-more.tsx` (`PAGE_SIZE`) | Texte du bouton/UX si besoin |
| Nombre de profils « actifs » affichés | 140 | `lib/active-users.ts` (`$limit: 140`) | `app/u/page.tsx` (texte), `app/hashtag/page.tsx` par cohérence si souhaité |
| Nombre de hashtags populaires affichés | 140 | `app/hashtag/page.tsx` (`getPopularHashtags(140)`) | `lib/feed.ts` (`getPopularHashtags` limite par défaut 140), texte de page |
| Règles de pseudo | 2-20 caractères, `[a-zA-Z0-9_]`, minuscules | `lib/users.ts` (`normalizeHandle`) | `components/profile-form.tsx`, `lib/mentions.ts` (`mentionSearchPattern`), `README.md` |
| Pseudos réservés | liste statique | `lib/reserved-usernames.ts` (`RESERVED_USERNAMES`) | `app/conditions/page.tsx` (exemples) |

## Détails par paramètre

### 1. Longueur des messages (posts et commentaires)

- **Source de vérité (validation serveur)** : `lib/text.ts`
  - `MAX_TEXT_LENGTH = 140` : limite.
  - `charCount()` compte les **graphèmes** (pas les octets ni les `UTF-16` code units), ce qui gère correctement emojis/accents.
  - `validateText()` normalise les espaces, refuse le vide et refuse au-delà de la limite.
- **UI** :
  - `components/post-composer.tsx` : compteur, désactivation du bouton, garde-fou `maxLength={280}` sur le textarea (souple) ; la vraie limite reste serveur.
  - `components/comment-form.tsx` : compteur + désactivation.
  - `components/profile-form.tsx` : le compteur bio réutilise `MAX_TEXT_LENGTH` importé depuis `lib/text.ts` (voir point bio).

> Si vous changez la limite des messages, décidez si la bio doit suivre la même valeur. Aujourd'hui la bio réutilise `MAX_TEXT_LENGTH` côté formulaire, mais sa validation serveur dans `lib/users.ts` a aussi la valeur `140` en dur.

### 2. Bio du profil

- **Validation serveur** : `lib/users.ts`, fonction `normalizeBio()`.
  - La limite est actuellement écrite en dur (`> 140`).
  - Le comptage utilise aussi les graphèmes.
- **UI** : `components/profile-form.tsx` utilise `MAX_TEXT_LENGTH` (`lib/text.ts`) pour le compteur/bouton.

Pour un changement propre, aligner `normalizeBio()` et la constante utilisée par le formulaire (idéalement une constante partagée dédiée).

### 3. Quota quotidien (1 message par jour)

- **Constante** : `lib/daily-limit.ts`, `DAILY_MESSAGE_LIMIT = 1`.
- **Logique** :
  - `getUtcDayKey()` calcule la clé de jour en UTC (`YYYY-MM-DD`).
  - `reserveDailyMessage()` vérifie le total puis le quota quotidien, puis insère un marqueur dans la collection `dailyMessages`.
  - L'index unique `{ userId, day }` sur `dailyMessages` (défini dans `lib/indexes.ts`) protège contre les doublons concurrents.
  - `releaseDailyMessage()` libère la réservation si l'insertion du post/commentaire échoue.
- **Application** : `actions/social.ts` appelle `reserveDailyMessage()` avant la création d'un post ou d'un commentaire.
- **UI** : `components/post-composer.tsx` affiche le message de blocage ; `app/page.tsx` calcule le statut via `getPostingStatus()`.

> Le quota est partagé entre posts et commentaires. Le message utilisateur et la page conditions doivent refléter ce comportement.

### 4. Limite totale par utilisateur (messages présents)

- **Constante** : `lib/daily-limit.ts`, `TOTAL_MESSAGE_LIMIT = 140`.
- **Logique** : `hasReachedTotalLimit()` compte les documents dans `posts` + `comments` pour l'auteur. Les suppressions libèrent donc de la place.
- **Effet** : `reserveDailyMessage()` refuse la publication quand le total est atteint (`TotalLimitError`).
- **Couplage** : `lib/retention.ts` réutilise `TOTAL_MESSAGE_LIMIT` comme plancher/capacité par utilisateur actif.

Si vous changez cette valeur, vérifiez aussi la cohérence avec la rétention globale (voir ci-dessous) et les textes produit (« 140 messages présents »).

### 5. Rétention du fil / « le fil oublie »

- **Fichier** : `lib/retention.ts`
  - `ACTIVE_WINDOW_DAYS = 30` : fenêtre pour considérer un utilisateur comme actif.
  - `getFeedCapacity()` : capacité = `max(TOTAL_MESSAGE_LIMIT, TOTAL_MESSAGE_LIMIT * utilisateursActifs)`.
  - `pruneOldMessages()` : supprime les messages les plus anciens (post ou commentaire) jusqu'à revenir sous la capacité. La suppression d'un post supprime aussi ses commentaires et likes.
- **Déclenchement** : `actions/social.ts` appelle `pruneOldMessages()` après création d'un post ou d'un commentaire (best-effort, erreur seulement loggée).
- **Texte produit** : la règle est expliquée dans `app/conditions/page.tsx` et `README.md`.

### 6. Abonnements (follow)

- **Constante** : `lib/following.ts`, `MAX_FOLLOWING = 7`.
- **Logique** :
  - `setFollowing()` empêche de se suivre soi-même, vérifie l'existence de la cible, et impose la limite via une mise à jour atomique MongoDB.
  - `getFollowedPosts()` ne renvoie les posts suivis que pour le propriétaire du profil (`currentUserId === userId`) et limite à 50.
- **UI** :
  - `app/profile/page.tsx` affiche `Abonnements (n/MAX_FOLLOWING)`.
  - `components/follow-button.tsx` + `actions/following.ts` déclenchent l'action.

### 7. Limites d'affichage / lecture

Ces limites influencent le volume chargé/affiché (pas les règles métier de quota).

- `app/page.tsx` : récupère le fil puis affiche `slice(0, 50)` éléments.
- `lib/feed.ts` :
  - `getFeed()` : 50 posts.
  - `getPostsByAuthor()` : 50 par défaut.
  - `getPostsByHashtag()` : 50 par défaut.
  - `getCommentsByAuthor()` / `getRecentComments()` : 50 par défaut.
  - `getPopularHashtags()` : 140 par défaut.
- `lib/following.ts` : `getFollowedPosts()` limite à 50.
- `lib/mentions.ts` : 50 posts + 50 commentaires de mentions.
- `components/show-more.tsx` : `PAGE_SIZE = 10` (affichage progressif côté client).
- `app/u/page.tsx` + `lib/active-users.ts` : top 140 profils actifs.
- `app/hashtag/page.tsx` : top 140 hashtags.

### 8. Pseudo et pseudos réservés

- **Règles de format** : `lib/users.ts`, `normalizeHandle()`.
  - 2-20 caractères, lettres/chiffres/underscore, normalisé en minuscules.
  - La même contrainte est dupliquée dans `lib/mentions.ts` (`mentionSearchPattern`) pour la sécurité des regex de mention.
- **Pseudos réservés** : `lib/reserved-usernames.ts` contient la liste `RESERVED_USERNAMES` et la fonction de test utilisée côté serveur.
- **Profil public** : `getPublicProfileByHandleOrId()` accepte un handle ou un id MongoDB.

### 9. Index MongoDB liés aux limites

- **Fichier** : `lib/indexes.ts`.
- Index importants :
  - `dailyMessages` unique `{ userId, day }` : garantit le quota quotidien.
  - index sur `posts`/`comments` (`authorId`, `createdAt`) : utilisés par les comptages, profils et rétention.

Si vous ajoutez une nouvelle règle de quota/unicité, ajoutez l'index correspondant dans `ensureIndexes()`.

## Checklist après un changement de paramètre

1. Modifier la constante/fonction source.
2. Mettre à jour les messages d'erreur et l'UI (composeur, formulaires, pages).
3. Mettre à jour `app/conditions/page.tsx` (contrat utilisateur).
4. Mettre à jour `README.md` si la fonctionnalité est documentée.
5. Vérifier les tests existants (`tests/`) et en ajouter si la règle change.
6. Vérifier les pages/pages statiques qui contiennent la valeur en texte (ex. `140`, `7 profils`, `30 jours`).
