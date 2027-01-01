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

## Oreille (jeu Parler)
`oreille.js` + `oreille.bin` (650 Ko) : reconnaît la lettre, la syllabe ou le mot attendu, dans le téléphone. Fabriqué par `jeux-de-poche-outils` : donnees4.py (exemples coupés proprement ; donnees2 et donnees3 étaient mal coupés, ne servent plus que pour « autre chose »), puis `entraine2.py` (mesure) et `entraine2.py final` ; `parite.py` vérifie que le calcul JS égale le Python. Seuil : `SEUIL` dans app.js. Mots à lire : LUS (app.js), MOTS (donnees_listes.py) et LUS (phrases.py).

## Marches de Parler (version 10)
Sept marches (MARCHES dans app.js) : lettres, syllabes à répéter, syllabes à lire, mots (LUS), plus de mots (LUS2), sons à deux lettres (SONS2, LUS3), phrases (PHR). Dans les phrases, l'oreille ne vérifie que la présence d'une voix : c'est l'image choisie qui compte.
Le « chant » des lettres (clés `chant:a`…) est fabriqué par `chants.py` ; les parents n'enregistrent plus rien.

## Compter (version 10)
Six marches (CMARCHES) : compter en touchant, dire le chiffre, donner, coup d'oeil, plus / moins / après, additions. Nombres jusqu'à 3, puis 5, 10, 20 (`cchoix`) quand 70 % du palier est su. Monte avec 8 sur 10, comme Parler. Sans micro, elle touche le chiffre.
Voix des nombres : `nombres.py` ; reconnaissance : groupe `n` (n0 à n20) de `donnees_listes3.py`.
Mesure du 29/12/2026 (version 10), par essai, voix de synthèse jamais entendues : lettres 96 %, syllabes 97 %, mots 98 à 100 %, nombres 98 % ; mauvaises réponses acceptées : 5 à 10 %, 16 % pour les syllabes. Toujours contrôler aussi avec la voix douce du jeu (ligne « voix douce ») : c'est elle qui a révélé le mauvais découpage. Pas encore mesuré avec une voix d'enfant.

## Version 11 : tout au doigt, le micro à part
Elle se lassait du micro (bonnes réponses refusées). Lire, Lettres, Écrire et Compter se jouent au doigt ; seul le jeu Micro (lettres, chiffres, compter) écoute, et il rejoue toujours sa voix (`rejoue`) avant la réponse.
- Lettres (LMARCHES) : trouver la lettre, accrocher deux lettres, fabriquer un mot, lire un mot, sons à deux lettres, phrases.
- Écrire (EMARCHES) : majuscules, minuscules, sur les lignes, toute seule, des mots (prénom d'abord). Tracés dans MAJ et MIN, joués par `feuille`. « Toute seule » : `ressemble` compare le dessin à tout l'alphabet, réglage indulgent.
- Félicitations des parents (CLIPS, espace Parents) : une fois sur deux, gardées dans le téléphone.
- SEUIL du micro abaissé de .05 à .008 : accepter plutôt que refuser à tort.
- Test : `jeux-de-poche-outils/robot.js` joue toutes les marches au doigt.

## Version 13 : écrire plus en douceur
Écrire a huit marches : majuscules, majuscules en pointillés, points à relier (`reperes`), minuscules, minuscules en pointillés, sur les lignes, des mots, toute seule. Montée plus lente (9 sur 10 et 10 lettres sues). « Toute seule » : un gribouillage s'efface et le modèle apparaît ; au deuxième raté on suit le trait. Espace Parents : code à quatre chiffres (`empreinte`, jamais en clair ici).
Tester toujours en 390 x 844 avec 62 px de marge en haut et 34 en bas.

## Version 14 : Lumi, l'aventure
Tout est dans `lumi.js`, chargé après app.js (il lance `depart()`). Huit niveaux de 5 ou 6 obstacles (`UPLAN`), six tours de difficulté (`UTOURS`, indice `d` de 0 à 5) ; les questions sont tirées au hasard dans `UQ`.
- Progression dans `D.lumi` : tour ouvert, tour affiché, niveaux finis, reprise au milieu d'un niveau. Le tour suivant s'ouvre après les huit niveaux ; réglable dans Parents.
- Aide en trois temps : indice sonore ou recomptage, puis deux choix, puis la réponse s'allume. Tracé : retour au gros trait après 40 secondes.
- Décor animé : `Monde`. Personnages originaux, dessins repris du jeu Lumi du PC.
- Voix : `voix-lumi.bin`, fabriquée par `node liste_lumi.js` puis `voix_lumi.py` (dossier outils). Augmenter `voix-lumi.bin?v=` à la fin de lumi.js si elle change.
- Test : `await __lumi()` du robot joue les 48 parties, sans et avec erreurs.

## Version 15 : la pêche
`peche.js`, chargé avant lumi.js. Trois quarts d'adresse, un quart de questions : Lumi, tout en questions, la lassait vite.
- Partie (`ppartie`) : six poissons, trois petites questions (une avant les poissons 2, 4 et 6, prises dans `UQ`).
- Lancer : rester appuyée, lâcher dans le vert. Remonter : taper vite, toucher la couleur de la bulle, ou tirer et lâcher quand le poisson se fâche. On ne perd jamais un poisson.
- Huit coins (`PLIEUX`, difficulté `PNIV`), six prises par coin (`PESPECES`), poissons en or plus fréquents après une question réussie.
- Progression dans `D.peche` ; dessins dans `Etang` ; coin ouvert réglable dans Parents.
- Voix : `node liste_peche.js` puis `voix_peche.py`. Test : `await __peche()` du robot.

## Version 16 : Lumi plus joueur
`neige.js` : six mini-jeux d'adresse (`Adresse`) : attrape, saute, touche, boules, memoire, frotte. Chaque niveau (`uplan`) enchaîne trois mini-jeux (`UJEUX`) et deux questions tirées de `UPLAN`. On ne perd jamais. Chaque mini-jeu a un joueur automatique (`robot`) pour les tests.

## Version 17 : Pitou l'ours
`pitou.js`, repris des deux jeux du PC (le village et la maison). Progression dans `D.pitou`.
- Le village : une journée = quatre quêtes (`BQUETES`), dont une seule avec une question ; les autres sont des trajets et des mini-jeux de `neige.js`. Une saison par journée.
- La maison : cinq pièces, sept objets cachés à une place différente à chaque partie (`bneuve`), le grenier à éclairer au doigt, le trésor. `bbut()` donne la prochaine chose à faire : c'est elle que montre le doigt 👇. Deux meubles à secret posent une petite question.
- Voix : `bphrases()` liste les phrases, `voix-pitou.bin` les contient.

## Version 18 : la pêche refaite, vue derrière la canne
Remplace la pêche de la version 15 (dont la description plus haut n'est plus valable, sauf la liste des coins et des prises). Aucune question ni lecture demandée.
- Le jeu : toucher un poisson pour lancer, toucher quand ça mord, rester appuyée pour mouliner, lâcher quand le poisson saute. On ne perd jamais ; dans la mare, le poisson ne se débat pas.
- `Etang.partie(c, lieu, o)` est le moteur (états `S.e` : pret, vise, vol, attend, mord, combat, sort, montre) ; `S.robot(faux)` joue seul pour les tests.
- Un coin s'ouvre après cinq poissons dans le précédent (`POUVRE`), une canne se gagne tous les quelques poissons (`PSEUILS`). Les prises déjà faites sont gardées.

## Version 19 : le Bâtisseur (jeu pour adulte)
Bouton « Bâtisseur » du menu, derrière le même code que Parents (`porte(suite, titre)`). Les fichiers `batisseur*.js` ne sont chargés qu'à l'ouverture.
- Terrain, murs, portes et fenêtres, toits, quatre niveaux, 171 meubles et plantes, piscine, jour / soir / nuit, photo, visite à pied. Budget illimité : la somme affichée n'est que la valeur de la maison.
- Moteur 3D fait main en WebGL2, sans bibliothèque. Formes dans `Geo`, motifs des matières dans `FS` (un numéro par motif), murs coupés devant la caméra dans `VS`.
- Une maison `H` : `lv[n].f` (sols), `lv[n].w` (murs, clé `x,z,o`), `o` (objets), `r` (toits). `H.auto` : le toit automatique se refait tout seul tant qu'aucun toit n'est retouché à la main.
- Ajouter un meuble : une ligne `a(...)` dans `batisseur-meubles.js`. Ne jamais changer un identifiant existant (les maisons enregistrées s'en servent).
- Maisons gardées dans le téléphone (`batisseur` et `bat-…` dans localStorage) ; elles ne sont pas dans la copie de la page Parents.

## Version 20 : le Bâtisseur devient une simulation de vie
Dessins, noms et sons sont originaux : ne jamais reprendre ceux d'un jeu existant.
- `batisseur-vie.js` (`BatVie(B)`) : personnes, huit besoins, caractère, talents, métiers, relations, couple, bébé, téléphone, journal, factures, voleur, pompiers, plantes. Une seconde = une minute du jeu. Chaque action est un générateur, qui se nettoie dans `finally` si on l'annule (places occupées : `lacheO`). Actions d'un meuble : une ligne `u('ids', [nom, icône, options])` dans USA. L'amour ne concerne que des adultes qui ne sont pas de la même famille.
- `batisseur-ville.js` (`BatVille(B)`) : la carte (PARC, PLACES), les maisons prêtes (MODELES) et les sorties (LIEUX). En ville, `H` est un terrain provisoire jamais enregistré ; la maison attend dans `chezMoi`. La boîte de nuit est réservée aux adultes.
- Caméra : vue classique (de biais, quarts de tour, `iso`) ou libre, gardée dans `batcam`. Le catalogue se range par pièce ou par fonction, avec les notes calculées par `notes(id)`.
- La famille est dans `H.vie` ; annuler une construction ne la fait pas reculer. « Vraie vie » : ce qu'on pose se paie, ce qu'on enlève se revend (`paie`).
- Après l'ajout d'une maison ou d'un lieu : vérifier que chaque meuble est atteignable (`abords` puis `chemin`).

## Version 21 : deux modes, piscines libres, routes et voisins
- Vivre et Construire sont deux modes séparés (`versMode`) ; en construction le temps est toujours arrêté. Un outil se relâche après usage, sauf avec « Répéter » (`encore`).
- Pièces, piscines et terrasses se retouchent (`zone`, `zmode`, `appliqueZone`). Bassins arrondis : cases dans `H.pr`, contour par `champ`/`eaux()` ; toujours tester l'eau avec `eauA(x, z)`, jamais par la case seule.
- `batisseur-objets.js`, chargé avant les meubles : second catalogue (`BatObjets`), ses actions (`BatGestes`, `F` = geste spécial défini dans SPE de la vie) et ses sièges (`BatSieges`). Options : `bord` (au bord du bassin), `flot` (sur l'eau), `vif` (bête qui se promène), `auto` (se conduit).
- Carte : `RUES`, `AVENUES`, `BOUTS`, `MERS` forment le réseau ; `trajet` cherche la route, `voyage` l'anime (voiture, taxi, bac ou bateau). Déplacer une parcelle est sans risque, changer son identifiant ne l'est pas.
- `HABITES` : familles fixes (identifiants `h..0`, `h..1`), ajoutées à chaque maison par `habitants()`. Chez elles, elles portent `chezlui` et ne repartent pas.
- Voiture de la maison : `sortAuto`/`rentreAuto`, marque `o.parti` pendant le trajet. Garage : outil pièce avec `k:'garage'` (`finGarage`).

## Version 22 : tout ce qui est construit se reprend
- `zone` porte aussi un mur ou une clôture (`t:'trace'` : sens `o`, ligne `c`, de `a` à `b`) et une porte ou une fenêtre (`t:'ouv'`). Dessin `dessineTrace`, calcul `planTrace` (sans rien modifier), application `appliqueTrace`.
- Un mur qui borde une pièce se déplace en tirant ce côté de la pièce (`versPiece`). `bougePiece` déplace une pièce avec murs, meubles et toit.
- Après toute retouche des murs : `finMurs(l)`, qui répare les ouvertures coupées (`reparOuv`), décroche les objets sans mur et refait le toit.
- Toit choisi : quatre boules (`boulesToit`) pour tirer ses bords. Le prix s'affiche pendant le geste (`signe`).

## Version 23 : murs en biais, sons et personnages
- Murs et clôtures à 45° : rangés à part dans `H.lv[l].d['x,z,o']` (o = 2 ou 3, un seul par case). Une case traversée a deux moitiés (0 au nord, 1 au sud) : `inonde`, `piece(...).demi`, `dedM`, `dedB`, `cotesDed`. `tousW(l)` donne les murs droits et en biais ensemble ; `kS` et `lgO` servent aux portes et fenêtres.
- Pièce à angles coupés (`coinsDe`) : pour la retoucher on remet les angles droits (`remplitAngles`), on déforme, on recoupe (`recoupe`). Mode « Couper un angle » dans le panneau d'une pièce. Une cloison en biais entre deux pièces se déplace seule, pas avec la pièce. Le toit couvre l'angle coupé.
- `batisseur-son.js` (`BatSon`) : tout est calculé dans le téléphone, aucun fichier son. Musiques originales composées par des règles (construction, meubles, carte, vie, 5 radios), moments forts, langue inventée (`LEX`, `HUM`), bruitages et ambiances. Réglages dans `batson` (bouton 🎵). `BatSon._.mesure` rend un son hors ligne pour le contrôler.
- Personnages : corps en anneaux (`tube`), visage modelé, clignement, bouche qui bouge quand il parle (`parleA`). Cristal au-dessus de la tête : couleur continue selon l'humeur (`teinteH`).

## Version 24 : goûts, imprévus, visiteurs et accidents
- Goûts : douze sujets (`SUJETS`, note de 0 à 10 dans `p.go`, tirée de l'identifiant). « Discuter » et « Parler de ses passions » comparent les goûts ; un sujet qui déplaît s'affiche barré (`s.bu.x`).
- Jauge bleue au-dessus de la tête pendant qu'un talent progresse (`s.app`) ; flèches à côté des besoins (`fleches`).
- `reclame` : besoin au plus bas et rien pour le combler (ou autonomie coupée) → la personne fait signe au joueur et dit ce qui manque.
- Accidents graves (`grave()`) : actifs d'office en « Vraie vie », coupés en budget illimité, réglage dans ⚙️. Faim, noyade, décharge, incendie → `peril` (la Faucheuse, pierre-feuille-ciseaux) → `meurt` (tombe `o.nom`, `v.morts`) → `fantome` la nuit. Jamais les enfants. Depuis un geste en cours, poser `s.danger` : ne pas appeler `peril` directement.
- Visiteurs : `raton`, `clown` (portrait `tabclown`), `noel` (sapin + cheminée). Rhume : `enrhume`, soigné par le repos ou l'armoire à pharmacie.
- Imprévus à choix : `CARTES` (téléphone) et `BOULOT` (retour du travail). `question` arrête le temps jusqu'à la réponse.
- En ville : `commande` (serveur, dîner à deux). Action réservée aux sorties : `ville:1`.

## Version 25

- Bouton « Jeux parents » au menu ; le jeu s'appelle « Les Similis ».
- `batisseur-ligne.js` : parties nommées, chacune avec sa liste de maisons (`batpart`, puis `batisseur@<id>`). Les maisons d'avant la version 25 deviennent « Ancienne partie ». La copie en ligne (toutes les 2 min et en quittant l'application, code de 16 caractères, conflit entre deux téléphones) est écrite et testée, mais éteinte tant que `SERVICE` est vide.
- Vie : envies et craintes facultatives avec récompenses, goûts et lassitude appris à l'usage, album photo, vieillissement (éteint au départ), détail de la note d'une pièce.
- Animaux (`ani` sur l'objet) : refuge, caractère, repas, jeu, propreté, dressage et tours, promenade, bain, bêtises, chien qui fait fuir un voleur.
- Mer (`large`, `fonds`) : jet-ski, kayak, paddle, planche à voile, masque et tuba, dauphins ; à la Plage du Phare ou sur un terrain au bord de l'eau.

## Version 26

- Corrections trouvées par un robot qui appuie au hasard, en portrait et en paysage : perdre son emploi pendant la journée de travail, faire partir quelqu'un en pleine conversation. `depanne` ramène à la maison toute personne dont l'action échoue.

## Version 27

- Sauvegarde en ligne allumée (`SERVICE` dans `batisseur-ligne.js`) : toutes les 2 min si la partie a changé, et en quittant l'application, après la sauvegarde locale. Sans réseau, le jeu continue et réessaie. Un conflit entre deux téléphones est annoncé en pleine partie.
- Le code du service n'est pas dans ce dépôt. Sur `localhost`, le jeu vise `http://localhost:8773` ; ajouter `?hors` pour jouer sans service.

## Version 28

- Terrains agrandis (`LOTS` : `w`, `d` ; `v` garde l'ancienne taille, utilisée par les lieux de la ville). Une maison existante garde sa taille tant qu'on ne touche pas à Construire › Terrain : `grandLot` passe à la nouvelle taille, `changeLot(fond, rue, gauche, droite)` ajoute ou retire des mètres, de 12 à 64 m de côté.
- Ajouter au fond ou à gauche décale tout : murs, sols, objets, toits, bassins, famille. Tout nouvel élément enregistré avec des coordonnées doit être ajouté à `changeLot` et à `occupe` (maison) ou à `decale` (vie). `H.ox`, `H.oz` : décalage total, lu par « annuler ».
- En construction : bande orange et blanche autour du terrain (`geoBord`), extérieur assombri (`uLot`), quadrillage de 1 m avec un trait fort tous les 5 m, aussi aux étages (`planM`, motif 90). Bouton ▦ pour le cacher ; caché d'office dans Revêtements.
- 216 revêtements (100 murs, 92 sols, 24 toits) rangés par rayon (`rayons`). Une maison garde « motif_couleur » : ne jamais changer le numéro d'un motif.
- Motifs 39 à 86 : préparés en arrière-plan à l'ouverture (`prepare`, `bascule`) ; en attendant, ils s'affichent unis. Dans ces motifs, utiliser `lj` (largeur de pixel donnée) plutôt que `li`.
