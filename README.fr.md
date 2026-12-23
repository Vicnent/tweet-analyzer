# Fréquence

[English](README.md) · **Français** · [简体中文](README.zh-CN.md)

**As-tu déjà tweeté à 05 h 17 ?** Et si tu passais en revue chacune des 1 440 minutes de la journée, combien resteraient vides ?

Fréquence transforme ton archive Twitter / X en une carte de tes habitudes. Clique sur une minute pour retrouver ce que tu écrivais à cette heure-là, ou sur ta semaine record pour te rappeler ce qui se passait.

[**Essayer la démo**](https://vicnent.github.io/tweet-analyzer/?lang=fr&demo=1) · [Ouvrir le tableau de bord](https://vicnent.github.io/tweet-analyzer/?lang=fr) · [Télécharger le HTML hors ligne](https://vicnent.github.io/tweet-analyzer/download.html?lang=fr)

[![Données fictives, une ligne par heure et une colonne par minute. 1 157 minutes sur 1 440 comptent au moins un tweet.](assets/minutes.svg)](https://vicnent.github.io/tweet-analyzer/?lang=fr&demo=1)

*Les 20 251 tweets fictifs de la démo couvrent 1 157 minutes distinctes de la journée. La case de 05 h 17 est vide.*

## Explorer ton archive

1. Ouvre le tableau de bord en ligne ou [télécharge Frequence.html](https://vicnent.github.io/tweet-analyzer/download.html?lang=fr) et ouvre-le dans un navigateur récent sur ordinateur. Si le téléchargement ne démarre pas, clique sur le bouton de la page. Tu peux aussi [télécharger le ZIP du projet](https://github.com/Vicnent/tweet-analyzer/archive/refs/heads/main.zip), le décompresser, puis ouvrir `docs/index.html`.
2. Choisis le ZIP de X. Si tu as déjà décompressé l’archive, sélectionne le dossier `data` ou le fichier `tweets.js` avec toutes les parties `tweets-part*.js`.
3. Vérifie le fuseau horaire. Paris est sélectionné par défaut. Dans **Heures et minutes**, clique sur une case puis sur **Relire** pour retrouver les tweets de cette minute.

## Qu’aimerais-tu savoir ?

| Question | Vue |
| --- | --- |
| Quels sont mes mois et mes semaines les plus actifs ? | Vue d’ensemble |
| Combien de temps m’a-t-il fallu pour couvrir la moitié du cadran ? | Heures et minutes |
| Quelle a été mon heure la plus dense ? Ma plus longue pause ? | Records |
| Quelle part des likes revient au premier 1 % de mes tweets ? | Réactions |
| Comment la part de mes réponses a-t-elle évolué ? | Au fil des ans |
| Qu’ai-je écrit sur un sujet précis ? | Explorer |

Les filtres s’appliquent à toutes les vues. Chaque identifiant de tweet compte une fois. Le classement des réactions reçues exclut les tweets que tu as retweetés. Les compteurs datent de l’export.

## Confidentialité et exports

Le navigateur lit les tweets sur ton appareil et ignore les fichiers de messages privés. Fréquence ne contient aucun outil de suivi ni script tiers. La version en ligne contacte son hébergeur pour charger la page. Le fichier téléchargé fonctionne aussi hors connexion. Un clic sur le lien externe d’un tweet ouvre X.

La synthèse JSON exclut le texte, les noms de comptes et les identifiants des tweets. Les horaires et les habitudes peuvent rester personnels. Le CSV des tweets contient les textes et les identifiants. Conserve tes archives et tes exports hors du dépôt.

[Développement et tests](DEVELOPMENT.md) · Projet indépendant de X.
