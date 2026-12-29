# L'île aux sons
Appli web iPhone (icône sur l'écran d'accueil) pour apprendre à lire dès 4 ans. JavaScript simple, sans compilation ni serveur.
- `app.js` : tout le jeu. Contenu en tête (MOTS, LETTRES, ILES, CLIPS), jeux dans `JEUX`.
- Règles : jamais d'échec, aucune consigne à lire, le micro ne juge jamais, une erreur fait revenir la question.
- Vie privée : prénom, progression et voix restent dans le téléphone. Ne jamais les mettre dans ce dossier.
- Nouvelle version : augmenter `VERSION` (app.js), `version.json` et `?v=` (index.html), tous les trois.
- `window.__vite = true` dans la console supprime les attentes (tests).
