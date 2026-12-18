# Feuille de route

Cette feuille de route décrit les évolutions possibles pour Social140. Elle sert de repère et peut évoluer selon les retours et les priorités. L'esprit du produit reste volontairement simple : texte court, peu de mécanismes, publication sobre.

## Priorité haute

- **Modération et signalement** : ajouter un moyen simple de signaler un contenu abusif et un flux de traitement côté administration.
- **Gestion de compte** : permettre l'export des données personnelles et, à terme, la suppression du compte (avec impact clair sur les messages/commentaires).
- **Robustesse des limites** : renforcer les tests automatisés autour des quotas (quotidien/total), de la rétention, des abonnements et des mentions.
- **Gestion d'erreurs et feedback** : messages d'erreur plus explicites côté interface (échec d'envoi, quota atteint, pseudo invalide, problème réseau).

## Priorité moyenne

- **Notifications légères** : signaler les mentions et interactions importantes sans introduire de mécanique invasive.
- **Amélioration des profils** : meilleure navigation dans l'activité, pagination/chargement progressif plus clair, aperçu public fidèle.
- **Découverte** : améliorer la navigation par hashtags/personnes actives (contexte, compteurs, liens cohérents).
- **Accessibilité et qualité UI** : audit clavier/lecteur d'écran, contrastes, libellés, états focus et confirmations de suppression.
- **Sécurité applicative** : durcissement des contrôles serveur, limitation de débit sur les actions sensibles, journalisation minimale des abus.

## Priorité basse

- **Personnalisation sobre** : ajouter quelques thèmes visuels supplémentaires sans alourdir l'interface.
- **Outillage d'exploitation** : scripts de maintenance (vérification d'index, nettoyage, contrôles d'intégrité) et documentation d'exploitation.
- **Internationalisation** : préparer la traduction de l'interface si le besoin apparaît.

## Idées à valider

- **Recherche simple** : recherche par pseudo ou par mot/hashtag, dans le respect de la rétention du contenu.
- **Messages épinglés / présentation de profil** : uniquement si cela reste compatible avec la contrainte des 140 messages.
- **API publique en lecture** : exposer certaines vues publiques (profils, hashtags) avec des limites strictes.

## Hors périmètre (pour l'instant)

- Médias (images, vidéo, audio, fichiers).
- Messagerie privée.
- Algorithme de recommandation opaque ou fil infini optimisé pour l'engagement.
- Édition des messages après publication (la suppression reste possible).
