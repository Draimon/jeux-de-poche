# Jeux de poche
Tous les jeux de l'iPhone à la même adresse, une seule icône. L'accueil est le menu (`JEUX_MENU` dans app.js). Premier jeu : Lire, dès 4 ans. JavaScript simple, sans compilation ni serveur.
- `app.js` : tout le jeu. Contenu en tête (MOTS, LETTRES, ILES, CLIPS), jeux dans `JEUX`.
- Règles : jamais d'échec, aucune consigne à lire, le micro ne juge jamais, une erreur fait revenir la question.
- Vie privée : prénom, progression et voix restent dans le téléphone. Ne jamais les mettre dans ce dossier.
- Nouvelle version : augmenter `VERSION` (app.js), `version.json` et `?v=` (index.html), tous les trois.
- `window.__vite = true` dans la console supprime les attentes (tests).

## Voix douce
`voix-douce.bin` : toutes les phrases du jeu, fabriquées par `C:\Claude\jeux-de-poche-outils` (syllabes.py, reprise.py, puis phrases.py). Une phrase changée dans app.js doit être ajoutée dans phrases.py, sinon la voix du téléphone la dit ; augmenter alors `voix-douce.bin?v=` dans app.js.
Voix : Kokoro-82M (Apache 2.0), dont la voix française vient du corpus SIWIS (CC BY 4.0).
