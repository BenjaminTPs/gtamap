# APP MIGNONNE

## L'idée c'est de faire une app pour permettre à Cam de communiquer directement avec moi 

### Mes idées : 
- Une map interractive pour mettre les endroits ou on est allé ensemble (répertoire)
  (resto, ville, lieu particulier, ...)
    -> Possibilité de mettre des points sur la map
       Chaque point est associé à une tâche (faire ça, faire ça, etc...)
- Elle peut me rappeler tel ou tel évènement prochain ?
- Donner son statut (énervée / triste / contente / fière / heureuse / ...)
- Envoyer des notifs "Je t'aime" ?
- Compteur de nombre de jours ensemble : Chaque nouveau mois notif mignonne 
  Chaque nouvelle année énorme notif
- Liste "A faire ensenble"

## Déroulé du projet selon l'IA avec toutes ces idées :

Voici la feuille de route complète, du tout premier fichier jusqu’à la version finale avec la carte interactive, en gardant ta stack (Vue 3 PWA + Node.js + MySQL) et l’ordre que tu as choisi (MVP → v1 → v1.5 → v2 → v3).

### Étape 0 — Préparation & socle commun (1 soir)
*Tu poses les bases techniques pour ne pas avoir à tout casser plus tard.*

1. Créer les deux dépôts (ou dossiers) :
- front/ : projet Vue 3 (avec Vite) + Tailwind CSS (ou CSS maison tout doux) + vite-plugin-pwa.
- back/ : projet Node.js (Express ou Fastify) + connexion MySQL (mysql2).

2. Configurer la PWA dès le départ :
- Préparer un manifest avec le nom de l’appli, vos couleurs, display: "standalone" et une jolie icône (en plusieurs tailles, ex. 192×192 et 512×512).
- Vérifier que le build génère bien le Service Worker.

3. Créer les premières tables MySQL :
- users : id, name, mood (humeur actuelle), mood_updated_at, push_subscription (JSON/TEXT).
- couple_config : start_date (date du début de votre relation).
- todo_items : id, title, is_done, created_by, created_at.

### MVP — L’écran « Vous deux » + liste partagée en local (1 week-end)
*Objectif : avoir quelque chose de mignon et fonctionnel sur ton ordinateur que tu peux déjà lui montrer.*

1. Écran d’accueil :
- Compteur de jours : calculé à partir de start_date (et affichage du nombre de mois/années si tu veux).
- Sélecteur d’humeur : boutons simples (heureuse, triste, énervée, fière, fatiguée, besoin d’un câlin) qui appellent une route POST /api/mood et affichent l’humeur de l’autre.
- Bouton « Je t’aime » : déclenche une animation à l’écran (cœurs, petit message) et enregistre l’envoi dans une table love_logs (id, sender_id, created_at).

2. Onglet « À faire ensemble » :
- Champ pour ajouter une idée (film, resto, sortie) via POST /api/todos.
- Liste avec case à cocher (PATCH /api/todos/:id) et bouton supprimer (DELETE /api/todos/:id).

3. Authentification simple :
- Un login léger (mot de passe commun ou code PIN + choix « Moi / Elle ») pour sécuriser l’accès sans perdre du temps avec un système d’inscription complexe.

### v1 — Première mise en ligne & temps réel (quelques soirs)
*Objectif : que chacun puisse l’utiliser sur son téléphone en HTTPS, avec mises à jour instantanées.*

1. Déployer le projet :
- Back + MySQL sur Railway (ou un petit VPS) : variables d’environnement configurées, base MySQL initialisée.
- Front Vue (PWA) sur Vercel ou Netlify : pointant vers l’URL HTTPS de ton API Node.

2. Installer l’appli sur les téléphones :
- Ouvrir l’URL en HTTPS sur mobile, puis faire « Ajouter à l’écran d’accueil » (indispensable surtout sur iPhone).

3. Ajouter le temps réel (Socket.io) :
- Quand l’un change son humeur ou clique sur « Je t’aime », le serveur émet un événement WebSocket pour mettre à jour l’écran de l’autre en direct, même s’il est déjà sur l’appli.

### v1.5 — Notifications Push, rappels & célébrations (1 à 2 semaines)
*Objectif : rendre l’appli vivante même quand elle est fermée.*

1. Notifications Push (web-push) :
- Générer les clés VAPID et les placer dans .env.
- Créer un bouton « Activer les notifications » côté Vue qui demande la permission, récupère PushSubscription via le Service Worker et l’envoie à POST /api/push/subscribe.
- Envoyer une notif Push quand l’autre appuie sur « Je t’aime » ou passe sur une humeur sensible (triste, énervée).
- Nettoyer les abonnements expirés si web-push renvoie 404 ou 410.

2. Rappels d’événements :
- Ajouter une table reminders (id, title, event_date, remind_day_before, created_by, notified_at).
- Créer un écran pour qu’elle (ou toi) puisse ajouter un événement à venir (ex. « Réviser le chapitre 4 », « Dîner chez tes parents »).

3. Tâche planifiée (node-cron) :
- Tous les jours à une heure fixe (ex. 8h30 ou 9h00) :

- Vérifier les événements du jour (et de la veille si remind_day_before = true) → envoyer une notif Push.
- Vérifier le moisiversaire (même jour du mois que start_date) → notif mignonne.
- Vérifier l’anniversaire (même jour et même mois que start_date) → grosse notif spéciale + message dédié dans l’appli (avec stats de l’année : nombre de « Je t’aime », lieux visités, tâches accomplies).

### v2 — La carte interactive & tâches par lieu (1 à 2 semaines)
*Objectif : transformer vos souvenirs et envies en carte géographique.*

1. Nouvelles tables MySQL :
- places : id, title, category (resto, ville, lieu particulier...), status (visited / planned), latitude, longitude, note, visit_date, created_by.
- place_tasks : id, place_id, title, is_done.

2. Intégrer la carte côté Vue :
- Utiliser Leaflet (avec les tuiles OpenStreetMap) : léger, gratuit et facile à intégrer dans Vue.
- Permettre de placer un point (clic sur la carte ou recherche d’adresse/ville) et de distinguer visuellement « Déjà allé » et « À faire ».

3. Fiche de lieu & check-list :
- Au clic sur une épingle, ouvrir un panneau/modale avec les infos du lieu et sa liste de tâches (place_tasks) à cocher.
- Optionnel : permettre de convertir un élément de la liste « À faire ensemble » en point sur la carte.

### v3 — Finitions, confort & personnalisation (continu)
*Objectif : peaufiner ce qui vous fait plaisir à l’usage.*

- Historique & galerie : consulter l’historique des « Je t’aime », filtrer les lieux par catégorie ou année, ajouter des photos si tu veux gérer l’upload.
- Personnalisation : thèmes de couleurs, sons/animations doux, messages d’accueil dynamiques selon l’heure ou l’humeur.
- Sauvegardes : activer les sauvegardes automatiques de la base MySQL sur ton hébergeur pour ne jamais perdre vos souvenirs.