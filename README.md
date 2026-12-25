# Club GIT/IA · IUGET

Site web officiel multi-pages du **Club Génie Informatique, Télécommunications et Intelligence Artificielle (GIT/IA)** de l'**Institut Universitaire des Grandes Écoles des Tropiques (IUGET)** — Douala, Cameroun.

Style **Playful Neo-Brutalist** (Cobalt `#152BFF`, Jaune `#FFD23F`, Tomate `#FF473E`, Rose `#FFA6C9`, `Bungee` + `Plus Jakarta Sans` + `Space Mono`) avec **backend PHP 8 + MySQL/MariaDB** et animations avancées.

## Pages incluses

1. `index.html` — Accueil (hero animé, mascotte interactive, marquee cinétique, pôles, manifeste, étapes, aperçus projets/événements/galerie, témoignages, FAQ, adhésion)
2. `apropos.html` — Histoire du club, anatomie d'une séance de 2h30, bureau exécutif complet et palmarès
3. `poles.html` — Vue d'ensemble des 4 pôles techniques avec filtres et **quiz d'orientation interactif**
4. `pole.html` — Fiche détaillée dynamique par pôle (`?id=web`, `ia`, `telecom`, `iot`)
5. `projets.html` — Projet du mois, galerie filtrable, votes `♥` temps réel (MySQL) et modal **+ Proposer un projet**
6. `projet.html` — Fiche technique dynamique par projet (`?id=proj-agri` ou tout projet proposé)
7. `evenements.html` — Agenda avec compte à rebours, réservations MySQL, export `.ics` et **Défi du mois**
8. `galerie.html` — Galerie photo filtrable avec les vraies photos du club et visionneuse lightbox
9. `ressources.html` — Roadmaps, fiches pratiques et cahiers de TP téléchargeables (`.md`)
10. `adhesion.html` — Inscription MySQL (carte membre téléchargeable en PNG), **vérificateur de badge en direct**, partenariats et contact
11. `admin.php` — **Espace Bureau (PHP 8 + MySQL)** sécurisé par session + CSRF (validation des badges, mise en une du Projet du mois, suivi agenda/défi, lecture des messages)
12. `404.html` — Page d'erreur personnalisée avec la mascotte robot du club

## Backend PHP 8 + MySQL (MariaDB)

- `database/schema.sql` — Schéma idempotent (8 tables `utf8mb4_unicode_ci`) + données initiales
- `config/db.php` — Connexion PDO MySQL (variables d'environnement `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASS` optionnelles)
- `router.php` — Routeur pour le serveur intégré PHP
- `api/` — API REST JSON :
  - `GET api/bootstrap.php` — Charge projets, événements, likes, RSVP, défi et stats live
  - `POST / GET api/members.php` — Inscription membre (`GIT-XXXX`) et vérification publique de badge (`?code=GIT-2026`)
  - `GET / POST api/projects.php` — Liste et publication de projets étudiants
  - `POST api/like.php` — Vote `♥` transactionnel par projet
  - `POST api/rsvp.php` — Réservation/annulation d'événement avec contrôle des places restantes
  - `POST api/challenge.php` — Participation au Défi du mois
  - `POST api/contact.php` — Enregistrement des messages partenaires et questions

### Identifiants de démo — Espace Bureau (`admin.php`)

- **Email** : `bureau@iuget.cm`
- **Mot de passe** : `GitIA@2026`

## Installation & Lancement local

### 1. Importer la base MySQL / MariaDB

```bash
mysql -u root -p < database/schema.sql
```

Créez ensuite l'utilisateur applicatif (ou surchargez via `DB_USER` / `DB_PASS` / `DB_NAME` / `DB_HOST`) :

```sql
CREATE USER 'gitia_app'@'127.0.0.1' IDENTIFIED BY 'GitIA_IUGET_2026!';
GRANT ALL PRIVILEGES ON club_gitia_iuget.* TO 'gitia_app'@'127.0.0.1';
FLUSH PRIVILEGES;
```

### 2. Lancer le serveur PHP 8

```bash
php -S 127.0.0.1:4173 router.php
```

- Site public : `http://127.0.0.1:4173`
- Espace Bureau : `http://127.0.0.1:4173/admin.php`

*(Si le backend PHP/MySQL n'est pas démarré, le frontend bascule automatiquement en mode démo `data.js` + `localStorage`.)*

## Animations & Motion

- Barre de progression de scroll + révélations en cascade (`IntersectionObserver` + `prefers-reduced-motion`)
- Bandeau marquee cinétique pause au survol
- Mascotte robot interactive (clignement d'yeux, antenne, bras coucou, rebond au clic + toast)
- Effet 3D tilt sur le Polaroid du hero (desktop)
- Compteur de membres animé (count-up vers le chiffre réel MySQL)
- Confettis néo-brutalistes sur les actions clés (adhésion, quiz, projet, défi, like, mascotte)
