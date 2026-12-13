# 365 à deux — guide de mise en ligne

Une photo par jour, chacun, pendant un an. Compte une vingtaine de minutes. Tout est gratuit.

Ce qu'il y a dans le dossier :

| Fichier | À quoi il sert |
|---|---|
| `config.js` | **le seul fichier à modifier** : l'adresse et la clé de ton projet Supabase, la date de début |
| `index.html`, `app.js`, `styles.css` | l'app elle-même |
| `manifest.webmanifest`, `sw.js`, `icons/` | ce qui permet de l'installer sur l'écran d'accueil |

---

## Étape 1 — Créer le projet Supabase

1. Va sur **supabase.com** → *Start your project* → connecte-toi (le plus simple : *Continue with GitHub*, donc crée d’abord ton compte GitHub, voir étape 5).
2. *New project* :
   - Name : `365-a-deux`
   - Database password : clique sur *Generate* et garde-le quelque part
   - Region : une région en Europe (Paris ou Francfort)
3. Attends 1 à 2 minutes que le projet soit prêt.

## Étape 2 — Préparer la base

1. Ouvre `supabase.sql` avec un éditeur de texte (Bloc-notes, TextEdit…).
2. **Remplace les deux adresses email** tout en haut (la tienne et celle de Jeanne). Mets-les en minuscules.
3. Dans Supabase, menu de gauche → **SQL Editor** → *New query* → colle tout le contenu du fichier → **Run**.
4. Tu dois voir « Success. No rows returned ». Si Supabase affiche un avertissement sur des opérations « destructives », clique sur *Run this query* : c'est normal, le script supprime d'anciennes règles avant de les recréer.

## Étape 3 — Rien à faire pour les emails

On se connecte avec **email + mot de passe**, donc pas besoin de toucher aux modèles d'email.
Supabase enverra juste un mail de confirmation à la création de chaque compte (le modèle par défaut suffit).

*(Facultatif : pour éviter ce mail, Authentication → Sign In / Providers → Email → désactive « Confirm email ».)*

## Étape 4 — Remplir `config.js`

1. Dans Supabase : bouton **Connect** en haut (ou *Project Settings* → *API Keys*).
2. Copie :
   - le **Project URL** (du genre `https://abcd1234.supabase.co`) ;
   - la clé **anon** ou **publishable**. **Pas** la clé *service_role* ni *secret* : celle-là ne doit jamais aller dans l'app.
3. Colle-les dans `config.js` à la place des valeurs d'exemple.
4. Mets votre **date de début** dans `DATE_DEBUT` (format `AAAA-MM-JJ`).

> La clé anon peut être publique, c'est prévu comme ça : vos photos sont protégées par les règles de la base. Seuls vos deux emails peuvent les voir.

## Étape 5 — Mettre l'app en ligne avec GitHub Pages

1. Crée un compte sur **github.com** si ce n'est pas déjà fait.
2. En haut à droite **+** → *New repository* :
   - Name : `365-a-deux`
   - **Public** (obligatoire pour GitHub Pages gratuit ; le code est visible, mais pas vos photos)
   - *Create repository*
3. Clique sur **uploading an existing file**, puis glisse **tout le contenu du dossier** (les fichiers ET le dossier `icons`). Clique sur *Commit changes*.
4. Onglet **Settings** → **Pages** → *Source* : *Deploy from a branch* → Branch : `main`, dossier `/ (root)` → **Save**.
5. Attends 1 à 2 minutes et recharge la page : l'adresse de l'app apparaît, du genre `https://ton-pseudo.github.io/365-a-deux/`.

## Étape 6 — Dernier réglage dans Supabase

**Authentication** → **URL Configuration** → *Site URL* : colle l'adresse GitHub Pages de l'étape 5. Enregistre.

## Étape 7 — Installer l'app sur vos téléphones

- **iPhone** : ouvre l'adresse dans **Safari** → bouton Partager → **Sur l'écran d'accueil**.
- **Android** : ouvre l'adresse dans **Chrome** → menu ⋮ → **Installer l'application** (ou *Ajouter à l'écran d'accueil*).

Ouvre l'app depuis l'icône → **Première fois ? Créer mon compte** → ton email + un mot de passe.
Si un mail de confirmation arrive, clique sur le lien, puis reviens dans l'app et connecte-toi. Tu restes connecté ensuite.

> Le service d'email gratuit de Supabase envoie peu d'emails par heure. Si le mail n'arrive pas, regarde les spams et réessaie quelques minutes plus tard.

## Étape 8 (conseillée) — Fermer les inscriptions

Quand vous êtes **tous les deux connectés une première fois** :
**Authentication** → **Sign In / Providers** (ou *Settings*) → désactive **Allow new users to sign up**.
Même sans ça, un inconnu ne verrait rien, mais c'est plus propre.

---

## Bon à savoir

- **Tester avant le grand jour** : mets la date d'aujourd'hui dans `DATE_DEBUT`, poste des photos de test, puis supprime-les avant de commencer pour de vrai. Dans Supabase : *Table Editor* → `photos` (supprimer les lignes) et *Storage* → `photos` (supprimer les fichiers). Remets ensuite la vraie date.
- **Oubli** : on peut rattraper la veille, mais pas plus loin.
- **Sauvegarde** : le plan gratuit de Supabase ne fait pas de sauvegarde. Dans l'écran Récap, le bouton ⤓ télécharge toutes les photos et les légendes dans un .zip. Faites-le une fois par mois, idéalement depuis un ordinateur.
- **Mise en pause** : Supabase met en pause un projet gratuit qui reste une semaine sans activité. En postant tous les jours, ça n'arrive pas. Si ça arrive (vacances…), il suffit de le relancer depuis le tableau de bord Supabase.
- **Modifier l'app plus tard** : sur GitHub, ouvre le fichier → icône crayon → modifie → *Commit*. En ligne en une minute. Si le téléphone affiche encore l'ancienne version, ferme et rouvre l'app.

---

## Réglages dans l'app (écran Récap, en bas)

- **Rappel du soir** : une notification vers 21 h si tu n'as pas encore posté. À activer sur chaque téléphone. Sur iPhone, ça marche seulement si l'app est installée sur l'écran d'accueil et ouverte depuis l'icône.
- **Lieu de mes photos** : enregistre l'endroit (arrondi à ~100 m) des photos prises avec l'appareil dans l'app, pour la carte de l'année. Désactivable à tout moment. Seuls vous deux le voyez.
- **Couleurs du cœur** : « Vos couleurs » (vert et bordeaux) ou « Couleurs des photos » (la couleur dominante de chaque photo).
