# Social140

Mini réseau social **texte uniquement** (140 caractères max), avec commentaires et un seul bouton like.

- **Stack**: Next.js (App Router) + MongoDB + Auth.js (magic link email) + shadcn/ui-style components
- **Contenu**: texte seulement (pas d’images, vidéos, audio, fichiers)

## Fonctionnalités

- Connexion par **lien magique** (Auth.js / provider email)
- Jusqu'à **10 000 comptes** (`MAX_USERS` dans `lib/constants.ts`) ; une fois cette limite atteinte, seuls les comptes existants peuvent se connecter
- Profil utilisateur (pseudo + bio) avec ses messages et ses commentaires
- Profils publics consultables sur `/u/<pseudo>`
- Classement sur `/u` des 140 profils ayant le plus de posts encore disponibles (les commentaires ne sont pas comptés)
- Abonnement à 7 profils maximum, avec gestion des abonnements depuis la page de modification du profil
- Les 50 derniers messages des profils suivis sont visibles uniquement sur son propre profil
- L'activité d'un profil public inclut les posts, les commentaires et les mentions du pseudo (`@pseudo`) trouvées dans les 50 posts et 50 commentaires correspondants les plus récents encore conservés, sans règle privée
- Les profils regroupent chronologiquement messages, commentaires et mentions ; sur son propre profil, l'activité inclut aussi les messages des abonnements. L'activité s'affiche par 10 éléments, parmi les 50 plus récents de chaque catégorie
- Pseudos réservés interdits (liste dans `lib/reserved-usernames.ts`, contrôlée côté client et serveur)
- Avatar et bannière prédéfinis, regroupés par thème (default, chats, saisons), avec choix « Auto » selon la saison
- Publier un message texte (max 140 caractères, compteur en graphèmes)
- Liker / retirer son like (1 like par utilisateur et par post)
- Commenter un post (max 140 caractères, partage le quota quotidien)
- Supprimer ses propres messages et commentaires (sans les modifier)
- Limite à **1 message par jour et par utilisateur** (post ou commentaire confondus)
- Conditions d’utilisation consultables sur `/conditions`
- Politique de confidentialité consultable sur `/confidentialite`
- Page À propos consultable sur `/about`
- Dashboard `/admin` : statistiques, estimation de stockage et modération, accessible aux admins et super-admins ; les super-admins apparaissent sans action de blocage
- Gestion des rôles admin sur `/super-admin`, réservée aux super-admins

## Prérequis

- Node.js
- MongoDB (local ou Atlas)
- Un serveur SMTP (ou adapter la config Auth.js pour Resend)

## Installation

```bash
npm install
```

## Configuration

Copiez `.env.example` en `.env.local` puis renseignez les valeurs :

```env
MONGODB_URI=mongodb://localhost:27017/social140
AUTH_SECRET=une-longue-chaine-aleatoire
EMAIL_SERVER=smtp://user:pass@smtp.example.com:587
EMAIL_FROM="Social140 <no-reply@example.com>"
AUTH_URL=http://localhost:3000
SUPER_ADMIN_EMAIL=admin@example.com

```

> `AUTH_SECRET` doit être une valeur aléatoire longue en production.

`SUPER_ADMIN_EMAIL` accepte une ou plusieurs adresses séparées par des virgules. Les super-admins peuvent attribuer ou retirer le rôle admin depuis `/super-admin` ; ces rôles sont enregistrés dans MongoDB et contrôlés à chaque accès.

## Lancer en dev

```bash
npm run dev
```

Puis ouvrez `http://localhost:3000`.

## Tests

Avec Node.js 22.18 ou plus récent :

```bash
node --experimental-strip-types --test tests/following.test.mjs tests/profile-activity.test.mjs
```

Les tests des abonnements utilisent une base simulée ; la limite est également vérifiée par une mise à jour atomique dans MongoDB.

## Avatar et bannière

Les visuels fournis sont des SVG locaux, gratuits et remplaçables, rangés par thème :

- `public/visuals/default/` : thème par défaut, sélectionné pour les nouveaux profils (2 avatars, 2 bannières) ;
- `public/visuals/cats/` : thème chats (2 avatars, 2 bannières) ;
- `public/visuals/seasons/` : hiver / printemps / été / automne (2 avatars par saison, 1 bannière par saison).

Les thèmes, les libellés et les chemins sont définis dans `lib/profile-visuals.ts`. Remplacez simplement les fichiers en gardant les mêmes noms, ou mettez à jour les `src` pour utiliser vos propres images. Le choix **Auto** affiche le thème de la saison en cours ; sans choix explicite, les nouveaux profils utilisent le thème **Par défaut**.

## Conditions d’utilisation

Elles sont affichées dans l’application sur `/conditions` et imposent notamment :

- **un seul message par jour et par utilisateur**, qu’il s’agisse d’un post ou d’un commentaire (les deux partagent le même quota) ;
- réinitialisation du quota à **minuit UTC** ;
- texte uniquement, 140 caractères max, un like par utilisateur et par post ;
- contenus licites et respectueux.

La limite quotidienne est appliquée côté serveur (`lib/daily-limit.ts` + index unique sur `dailyMessages`) : toute tentative de deuxième message le même jour est refusée.

## Validation 140 caractères

La limite est appliquée :
- côté UI (compteur + désactivation du bouton)
- côté serveur (`lib/text.ts`) avant insertion en base (posts et commentaires)

Le comptage utilise les **graphèmes** (meilleur comportement avec emojis/accents que `maxLength` seul).
