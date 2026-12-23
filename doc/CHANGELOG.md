# Changelog

Historique des changements notables de Social140. Le projet n'a pas encore de version publiée ; les entrées sont regroupées par date à partir de l'historique Git.

## 2026-12-23

### Ajouté
- Mesure d’audience avec Plausible (`next/script` en `defer` sur `plausible.codewithadu.de`, domaine `social140.com`), sans cookie ; politique de confidentialité mise à jour.

## 2026-12-19

### Ajouté
- Logo SVG « 140 et points » en favicon (`app/icon.svg`), pas dans l'en-tête.

### Modifié
- Le dashboard `/admin` n'affiche plus les emails des utilisateurs, seulement leur pseudo, et permet de bloquer ou débloquer un compte : un compte bloqué ne peut plus publier, commenter, liker ni s'abonner.
- Le dashboard de modération `/admin` est accessible aux admins nommés par un super-admin ; `/super-admin` permet d'attribuer ou retirer ces rôles.

## 2026-12-18

### Ajouté
- Dashboard super-admin (`/admin`) : statistiques, derniers utilisateurs et messages, suppression de messages. Accès par la variable d'environnement `SUPER_ADMIN_EMAIL`, bouton Dashboard à côté de Modifier sur son profil public.
- Calculateur de taille de la base de données sur la page À propos, selon le nombre d'utilisateurs actifs et de messages présents.
- Page Politique de confidentialité (`/confidentialite`), lien en bas de la page À propos et sur l'écran de connexion.
- Page À propos (`/about`) : présentation du concept, du fil qui oublie et de l'expérience personnelle.
- Page « Mon réseau » (`/graphe`) : graphe des abonnements atteignables depuis son profil, de proche en proche, limité à 140 nœuds.
- Page des personnes actives et affichage des mentions de pseudo sur le profil concerné (`@pseudo`) dans les posts/commentaires récents conservés.
- Pages hashtags : consultation des messages par hashtag (`/hashtag/[tag]`) et classement des hashtags populaires (`/hashtag`).
- Limite totale de 140 messages par utilisateur (posts et commentaires confondus), avec distinction claire entre limite quotidienne et limite totale dans l'interface.
- Affichage des commentaires comme cartes séparées dans le fil et sur les profils.
- Rétention du fil : capacité de 140 messages par utilisateur actif (activité sur les 30 derniers jours), avec suppression des messages les plus anciens au-delà du plafond.

### Modifié
- Affichage par paquets de 7 : le fil et l'activité du profil montrent 7 éléments, le bouton « Afficher plus » en révèle 7 de plus à chaque clic.
- Mise à jour des conditions d'utilisation pour refléter les règles de quota, de rétention et de visibilité.
- Affichage de la raison de blocage de publication sur sa propre ligne dans le composeur.
- Le bouton de suppression d'un commentaire est déplacé dans l'en-tête de la carte.
- Date du post affichée à côté du nom d'utilisateur ; bouton de suppression en icône seule.
- Génération d'un pseudo aléatoire pour les utilisateurs sans identifiant.

### Corrigé
- Limite de bio : constante partagée `MAX_BIO_LENGTH` (`lib/text.ts`) utilisée par le serveur et le formulaire, au lieu d'un 140 en dur côté serveur.
- Le formulaire de commentaire est masqué pour les utilisateurs non connectés.
- Correction de l'empilement du menu de navigation au-dessus de l'icône d'information.

### Technique
- Constantes du produit centralisées dans `lib/constants.ts` (limites, quotas, rétention, affichage, pseudo).
- Suppression de `lib/config.ts` et de l'ancien réglage `MAX_FEED_POSTS` devenu inutile.

## 2026-12-17

### Ajouté
- Abonnements à des profils (jusqu'à 7), avec gestion depuis la modification du profil et affichage privé des messages des abonnements sur son propre profil.
- Activité de profil regroupée chronologiquement (messages et commentaires).
- Sélection d'avatar et de bannière prédéfinis, organisés par thèmes (`default`, `cats`, `seasons`) avec option automatique selon la saison.
- Pseudos réservés interdits (contrôle côté client et serveur).
- Suppression par l'auteur de ses propres messages et commentaires.
- Affichage des posts et commentaires créés sur les profils publics.
- Page des conditions d'utilisation (`/conditions`) et règle « 1 message par jour » (post ou commentaire, remise à zéro à minuit UTC).
- Icône pouce pour les likes (remplacement du cœur).
- Menu burger en en-tête pour les utilisateurs connectés.

### Modifié
- Simplification du choix d'avatar/bannière et amélioration de la sélection visuelle.
- Les comptes ne sont pas supprimables depuis l'application.

### Corrigé
- Liens de profil dans le menu d'en-tête.

## 2026-12-15

### Modifié
- Nettoyage des libellés liés à l'IA et du type utilisateur.
