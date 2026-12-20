# Paramètres du produit

Ce document indique où modifier les principaux paramètres de Social140 (limites, quotas, règles de profil). **Toutes les valeurs sont centralisées dans `lib/constants.ts`** ; après modification, il faut aussi mettre à jour les textes affichés à l'utilisateur (conditions, libellés, README) pour rester cohérent.

## Référence rapide

| Paramètre | Valeur actuelle | Fichier(s) principal(aux) | À mettre à jour aussi |
|---|---:|---|---|
| Nombre max de comptes | 10 000 | `lib/constants.ts` (`MAX_USERS`), appliquée par `auth.ts` et `lib/user-limit.ts` | `README.md` |
| Longueur max d'un post/commentaire | 140 caractères (graphèmes) | `lib/constants.ts` (`MAX_TEXT_LENGTH`), appliquée par `lib/text.ts` | `components/post-composer.tsx` (texte/garde-fou), `components/comment-form.tsx`, `app/conditions/page.tsx`, `README.md` |
| Longueur max de la bio | 140 caractères (graphèmes) | `lib/constants.ts` (`MAX_BIO_LENGTH`), appliquée par `lib/users.ts` (`normalizeBio`) | `components/profile-form.tsx` (compteur utilise `MAX_BIO_LENGTH`), `app/conditions/page.tsx` si mentionné |
| Messages par jour (post ou commentaire) | 1 / jour / utilisateur | `lib/constants.ts` (`DAILY_MESSAGE_LIMIT`), appliquée par `lib/daily-limit.ts` | `app/conditions/page.tsx`, `components/post-composer.tsx` (message), `README.md` |
| Total max de messages présents par utilisateur | 140 (posts + commentaires) | `lib/constants.ts` (`TOTAL_MESSAGE_LIMIT`), appliquée par `lib/daily-limit.ts` | `app/conditions/page.tsx`, `components/post-composer.tsx` (message), `lib/retention.ts` (utilise cette constante), `README.md` |
| Nombre max d'abonnements | 7 profils | `lib/constants.ts` (`MAX_FOLLOWING`), appliquée par `lib/following.ts` | `app/conditions/page.tsx`, `app/profile/page.tsx` (affichage), message d'erreur dans `lib/following.ts`, `README.md` |
| Fenêtre « utilisateur actif » | 30 jours | `lib/constants.ts` (`ACTIVE_WINDOW_DAYS`), appliquée par `lib/retention.ts` | `app/conditions/page.tsx`, `README.md` |
| Capacité du fil global | `max(140, 140 * utilisateurs actifs)` | `lib/retention.ts` (`getFeedCapacity`) | `app/conditions/page.tsx`, `README.md` |
| Nombre de posts récupérés pour le fil | 50 | `lib/constants.ts` (`FEED_LIMIT`), appliquée par `lib/feed.ts` (`getFeed`) | `app/page.tsx` (`slice(0, FEED_LIMIT)`) selon le rendu voulu |
| Nombre d'éléments d'activité par catégorie (profil/mentions) | 50 | `lib/constants.ts` (`FEED_LIMIT`), appliquée par `lib/feed.ts`, `lib/following.ts` et `lib/mentions.ts` | `README.md` (texte « 50 plus récents ») |
| Pagination « Afficher plus » | 7 éléments affichés, +7 par clic (fil et profil) | `lib/constants.ts` (`PAGE_SIZE`), appliquée par `components/show-more.tsx` | Texte du bouton/UX si besoin |
| Nombre de profils « actifs » affichés | 140 | `lib/constants.ts` (`TOP_LIMIT`), appliquée par `lib/active-users.ts` | `app/u/page.tsx` (texte), `app/hashtag/page.tsx` par cohérence si souhaité |
| Nombre de hashtags populaires affichés | 140 | `lib/constants.ts` (`TOP_LIMIT`), appliquée par `app/hashtag/page.tsx` | `lib/feed.ts` (`getPopularHashtags`, limite par défaut `TOP_LIMIT`), texte de page |
| Règles de pseudo | 2-20 caractères, `[a-zA-Z0-9_]`, minuscules | `lib/constants.ts` (`HANDLE_MIN_LENGTH`/`HANDLE_MAX_LENGTH`), appliquées par `lib/users.ts` (`normalizeHandle`) | `components/profile-form.tsx`, `lib/mentions.ts` (`mentionSearchPattern`), `README.md` |
| Nœuds max du graphe des abonnements | 140 | `lib/constants.ts` (`GRAPH_MAX_NODES`), appliquée par `lib/graph.ts` | `app/graphe/page.tsx`, `app/conditions/page.tsx` |
| Pseudos réservés | liste statique | `lib/reserved-usernames.ts` (`RESERVED_USERNAMES`) | `app/conditions/page.tsx` (exemples) |

## Détails par paramètre

### Nombre maximal de comptes

- **Constante** : `MAX_USERS` dans `lib/constants.ts`.
- Les comptes existants peuvent toujours se connecter lorsque le plafond est atteint ; les nouvelles inscriptions sont refusées.
- Le nombre comprend les comptes déjà présents. Un index unique sur `users.registrationSlot` empêche les créations simultanées de dépasser le plafond. La suppression de comptes n'est pas proposée par l'application.

### 1. Longueur des messages (posts et commentaires)

- **Constante** : `lib/constants.ts`. **Validation serveur** : `lib/text.ts`
  - `MAX_TEXT_LENGTH = 140` : limite.
  - `charCount()` compte les **graphèmes** (pas les octets ni les `UTF-16` code units), ce qui gère correctement emojis/accents.
  - `validateText()` normalise les espaces, refuse le vide et refuse au-delà de la limite.
- **UI** :
  - `components/post-composer.tsx` : compteur, désactivation du bouton, garde-fou `maxLength={280}` sur le textarea (souple) ; la vraie limite reste serveur.
  - `components/comment-form.tsx` : compteur + désactivation.
  - `components/profile-form.tsx` : le compteur bio réutilise `MAX_TEXT_LENGTH` importé depuis `lib/text.ts` (voir point bio).

> La bio a sa propre constante, `MAX_BIO_LENGTH` (voir ci-dessous) : changer la limite des messages ne change pas celle de la bio.

### 2. Bio du profil

- **Constante** : `lib/constants.ts`, `MAX_BIO_LENGTH = 140`.
- **Validation serveur** : `lib/users.ts`, fonction `normalizeBio()`, qui utilise `MAX_BIO_LENGTH` et `charCount()` (graphèmes).
- **UI** : `components/profile-form.tsx` utilise la même constante pour le compteur/bouton.

Le serveur et le formulaire partagent donc une seule source de vérité.

### 3. Quota quotidien (1 message par jour)

- **Constante** : `lib/constants.ts`, `DAILY_MESSAGE_LIMIT = 1`, appliquée par `lib/daily-limit.ts`.
- **Logique** :
  - `getUtcDayKey()` calcule la clé de jour en UTC (`YYYY-MM-DD`).
  - `reserveDailyMessage()` vérifie le total, puis incrémente atomiquement un compteur dans `dailyMessages` sans dépasser `DAILY_MESSAGE_LIMIT`.
  - L'index unique `{ userId, day }` sur `dailyMessages` (défini dans `lib/indexes.ts`) garantit un seul compteur par utilisateur et par jour.
  - Les anciens marqueurs et messages sont pris en compte lors de l'initialisation du compteur. Un marqueur existant représente au moins une publication, même si celle-ci a été supprimée.
  - `releaseDailyMessage()` décrémente le compteur si l'insertion du post/commentaire échoue ; supprimer une publication réussie ne libère pas le quota quotidien.
- **Application** : `actions/social.ts` appelle `reserveDailyMessage()` avant la création d'un post ou d'un commentaire.
- **UI** : `components/post-composer.tsx` affiche le message de blocage ; `app/page.tsx` calcule le statut via `getPostingStatus()`.

> Le quota est partagé entre posts et commentaires. Le message utilisateur et la page conditions doivent refléter ce comportement.

### 4. Limite totale par utilisateur (messages présents)

- **Constante** : `lib/constants.ts`, `TOTAL_MESSAGE_LIMIT = 140`, appliquée par `lib/daily-limit.ts`.
- **Logique** : `hasReachedTotalLimit()` compte les documents dans `posts` + `comments` pour l'auteur. Les suppressions libèrent donc de la place.
- **Effet** : `reserveDailyMessage()` refuse la publication quand le total est atteint (`TotalLimitError`).
- **Couplage** : `lib/retention.ts` réutilise `TOTAL_MESSAGE_LIMIT` comme plancher/capacité par utilisateur actif.

Si vous changez cette valeur, vérifiez aussi la cohérence avec la rétention globale (voir ci-dessous) et les textes produit (« 140 messages présents »).

### 5. Rétention du fil / « le fil oublie »

- **Constante** : `lib/constants.ts`, `ACTIVE_WINDOW_DAYS = 30`. **Logique** : `lib/retention.ts` : fenêtre pour considérer un utilisateur comme actif.
  - `getFeedCapacity()` : capacité = `max(TOTAL_MESSAGE_LIMIT, TOTAL_MESSAGE_LIMIT * utilisateursActifs)`.
  - `pruneOldMessages()` : supprime les messages les plus anciens (post ou commentaire) jusqu'à revenir sous la capacité. La suppression d'un post supprime aussi ses commentaires et likes.
- **Déclenchement** : `actions/social.ts` appelle `pruneOldMessages()` après création d'un post ou d'un commentaire (best-effort, erreur seulement loggée).
- **Texte produit** : la règle est expliquée dans `app/conditions/page.tsx` et `README.md`.

### 6. Abonnements (follow)

- **Constante** : `lib/constants.ts`, `MAX_FOLLOWING = 7`, appliquée par `lib/following.ts`.
- **Logique** :
  - `setFollowing()` empêche de se suivre soi-même, vérifie l'existence de la cible, et impose la limite via une mise à jour atomique MongoDB.
  - `getFollowedPosts()` ne renvoie les posts suivis que pour le propriétaire du profil (`currentUserId === userId`) et limite à 50.
- **UI** :
  - `app/profile/page.tsx` affiche `Abonnements (n/MAX_FOLLOWING)`.
  - `components/follow-button.tsx` + `actions/following.ts` déclenchent l'action.

### 7. Limites d'affichage / lecture

Ces limites influencent le volume chargé/affiché (pas les règles métier de quota).

- `app/page.tsx` : récupère le fil puis affiche `slice(0, FEED_LIMIT)` éléments.
- `lib/feed.ts` : `getFeed()`, `getPostsByAuthor()`, `getPostsByHashtag()`, `getCommentsByAuthor()` et `getRecentComments()` utilisent `FEED_LIMIT` (50) ; `getPopularHashtags()` utilise `TOP_LIMIT` (140).
- `lib/following.ts` : `getFollowedPosts()` limite à `FEED_LIMIT`.
- `lib/mentions.ts` : `FEED_LIMIT` posts + `FEED_LIMIT` commentaires de mentions.
- `components/show-more.tsx` : `PAGE_SIZE = 7` (constante dans `lib/constants.ts`) (affichage progressif côté client, utilisé sur le fil et l'activité du profil).
- `app/u/page.tsx` + `lib/active-users.ts` : top `TOP_LIMIT` profils actifs.
- `app/hashtag/page.tsx` : top `TOP_LIMIT` hashtags.

### 8. Pseudo et pseudos réservés

- **Règles de format** : `lib/users.ts`, `normalizeHandle()`, longueurs dans `lib/constants.ts`.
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

1. Modifier la constante dans `lib/constants.ts`.
2. Mettre à jour les messages d'erreur et l'UI (composeur, formulaires, pages).
3. Mettre à jour `app/conditions/page.tsx` (contrat utilisateur).
4. Mettre à jour `README.md` si la fonctionnalité est documentée.
5. Vérifier les tests existants (`tests/`) et en ajouter si la règle change.
6. Vérifier les pages/pages statiques qui contiennent la valeur en texte (ex. `140`, `7 profils`, `30 jours`).
