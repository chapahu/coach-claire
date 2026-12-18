# Connecter ton Strava à ton coach

Ton coach lit tes courses sur Strava : la montre enregistre, Strava reçoit, le coach analyse.
Il te faut environ 10 minutes, une seule fois. **C'est toi qui te connectes et qui autorises** :
personne d'autre ne tape ton mot de passe Strava.

Il y a 3 étapes :
1. sur ton iPhone, tes courses de la montre partent dans Strava ;
2. sur strava.com, tu crées ta petite « application » (c'est ce qui donne une clé à ton coach) ;
3. sur le PC de Hugo, tu colles cette clé et tu autorises l'accès.

---

## 1. Tes courses de la montre vont dans Strava (iPhone)

Tu lances tes courses avec l'appli **Exercice** de ta montre. Pour qu'elles arrivent toutes seules dans Strava :

1. Ouvre l'appli **Strava** sur ton iPhone.
2. Touche **Toi** (en bas à droite), puis la roue des **Réglages** (en haut).
3. Touche **Applications, services et appareils**, puis **Santé**.
4. Touche **Se connecter**, puis autorise Strava à lire tes **Entraînements** (et la fréquence cardiaque si on te la propose).
5. Vérifie que **Synchronisation automatique** est activée.

Pour vérifier : après ta prochaine course, elle doit apparaître dans Strava dans les minutes qui suivent.

---

## 2. Créer ton application sur strava.com

À faire **sur un ordinateur** (la page n'existe pas dans l'appli Strava). Ça peut être le PC de Hugo.

1. Va sur **https://www.strava.com/settings/api** et connecte-toi avec **ton** compte Strava.
2. Strava te montre le formulaire « Mon application API ». Remplis :

   | Champ | Ce que tu mets |
   |---|---|
   | Nom de l'application | `Coach Claire` |
   | Catégorie | `Entraînement` (Training) |
   | Club | rien |
   | Site Web | `https://chapahu.github.io/coach-claire/` |
   | Description de l'application | `Mon coach pour le Semi de Paris` |
   | Domaine du rappel d'autorisation | `localhost` |

3. Coche la case qui accepte le contrat de l'API, puis clique sur **Créer**.
4. Strava demande une **icône** : télécharge celle de ton coach
   (https://chapahu.github.io/coach-claire/icon-512.png, clic droit → « Enregistrer l'image »), puis envoie-la.
5. Tu arrives sur la page de ton application. Tu y vois :
   - **ID client** : un nombre (par exemple `123456`) ;
   - **Secret client** : clique sur **Afficher** pour voir une suite de 40 lettres et chiffres.

   Garde cette page ouverte pour l'étape 3. **Le secret client ne s'envoie à personne** (ni par mail, ni par message).

Note : Strava ne permet qu'une application par compte, et elle ne lit que **ton** compte.

---

## 3. Donner la clé au coach (sur le PC de Hugo)

Hugo ouvre un terminal dans le dossier `Coach-Claire` du PC. Ensuite :

1. Hugo tape : `node routine/strava.js setup`
2. Le terminal demande **Client ID** : tu colles ton ID client et tu appuies sur Entrée.
3. Il demande **Client Secret** : tu colles ton secret client (des étoiles s'affichent, c'est normal) et Entrée.
   Le terminal répond « ✓ Enregistré ».
4. Hugo tape : `node routine/strava.js auth`
5. Une page Strava s'ouvre dans le navigateur. Connecte-toi si besoin (c'est **toi** qui tapes ton mot de passe).
6. Strava te demande d'autoriser « Coach Claire ». **Laisse cochée** la case
   « Voir les données de vos activités privées », puis clique sur **Autoriser**.
7. La page affiche « C'est bon, merci Claire ! ». Tu peux la fermer.
   Le terminal répond « ✓ Accès autorisé pour Claire ».
8. Hugo vérifie : `node routine/strava.js moi` doit afficher ton prénom, et
   `node routine/strava.js activites` tes dernières courses.

C'est fini : le coach lit tes nouvelles courses à chaque passage (7h10, 10h10, 13h10, 16h10, 19h10, 22h10).

### Plan B, si tu n'es pas devant le PC de Hugo

1. Tu fais l'étape 2 chez toi, puis tu donnes ton **ID client** et ton **secret client** à Hugo **de vive voix**
   ou par un moyen privé que vous choisissez (pas par mail). Hugo les colle avec `setup`.
2. Hugo tape `node routine/strava.js lien` et t'envoie le lien affiché.
3. Tu l'ouvres sur ton téléphone, tu te connectes et tu cliques sur **Autoriser**.
4. Tu arrives sur une page qui ne s'affiche pas (« localhost », c'est normal). **Copie l'adresse** de cette page
   (elle commence par `http://localhost:8723/strava?…code=…`) et envoie-la tout de suite à Hugo :
   elle ne marche que quelques minutes.
5. Hugo tape `node routine/strava.js code "l'adresse que tu as envoyée"`.

---

## Bon à savoir

- **Retirer l'accès** à tout moment : strava.com → Réglages → **Mes applications** → Coach Claire → Révoquer l'accès.
  Le coach ne voit alors plus rien.
- Le coach lit tes activités (même privées) : allure, km par km, cardio, description, effort perçu.
  Il ne lit **pas** tes messages, tes abonnés ni ton mot de passe, et il n'écrit rien sur Strava.
- Les clés restent sur le PC de Hugo, en dehors de tout dépôt GitHub.
- Ce qui aide le coach : après une course, mets un mot dans la **description** Strava
  (« jambes lourdes », « vent de face ») et l'**effort perçu**. Il le lit.
