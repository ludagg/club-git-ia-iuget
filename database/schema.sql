-- ==========================================================================
-- Club GIT/IA · IUGET — Schéma MySQL / MariaDB (idempotent)
-- Encodage : utf8mb4_unicode_ci
-- ==========================================================================

CREATE DATABASE IF NOT EXISTS club_gitia_iuget
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE club_gitia_iuget;

CREATE TABLE IF NOT EXISTS members (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  member_code VARCHAR(20) NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  phone VARCHAR(40) NOT NULL,
  email VARCHAR(160) NOT NULL,
  campus VARCHAR(60) NOT NULL,
  level VARCHAR(100) NOT NULL,
  pole VARCHAR(80) NOT NULL,
  note TEXT NULL,
  status ENUM('pending', 'validated') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_member_code (member_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS projects (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(80) NOT NULL,
  title VARCHAR(140) NOT NULL,
  category VARCHAR(60) NOT NULL,
  pole_id VARCHAR(40) NOT NULL,
  year_label VARCHAR(16) NOT NULL,
  status VARCHAR(80) NOT NULL,
  duration VARCHAR(60) NOT NULL,
  meta_author VARCHAR(160) NOT NULL,
  bubble VARCHAR(220) NOT NULL,
  bubble_cls VARCHAR(24) NOT NULL DEFAULT 'yellow',
  details TEXT NOT NULL,
  stack_json TEXT NOT NULL,
  team_json TEXT NOT NULL,
  story_json TEXT NOT NULL,
  what_broke TEXT NOT NULL,
  next_time TEXT NOT NULL,
  mentor_note TEXT NOT NULL,
  mentor_author VARCHAR(160) NOT NULL,
  image VARCHAR(255) NOT NULL,
  alt VARCHAR(255) NOT NULL,
  featured TINYINT(1) NOT NULL DEFAULT 0,
  is_custom TINYINT(1) NOT NULL DEFAULT 0,
  likes_count INT UNSIGNED NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_project_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS project_likes (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  project_slug VARCHAR(80) NOT NULL,
  voter_hash VARCHAR(64) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_like (project_slug, voter_hash)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS events (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(80) NOT NULL,
  start_at DATETIME NOT NULL,
  end_at DATETIME NOT NULL,
  day_label VARCHAR(8) NOT NULL,
  month_label VARCHAR(16) NOT NULL,
  category VARCHAR(60) NOT NULL,
  title VARCHAR(160) NOT NULL,
  summary TEXT NOT NULL,
  location VARCHAR(160) NOT NULL,
  spots_total INT UNSIGNED NOT NULL,
  spots_base_taken INT UNSIGNED NOT NULL DEFAULT 0,
  UNIQUE KEY uniq_event_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS event_rsvps (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  event_slug VARCHAR(80) NOT NULL,
  client_token VARCHAR(80) NOT NULL,
  member_name VARCHAR(120) NULL,
  member_email VARCHAR(160) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_rsvp (event_slug, client_token)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS challenge_entries (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  challenge_slug VARCHAR(80) NOT NULL,
  client_token VARCHAR(80) NOT NULL,
  participant_name VARCHAR(120) NULL,
  github_url VARCHAR(255) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_chal (challenge_slug, client_token)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS contact_messages (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL,
  subject VARCHAR(80) NOT NULL,
  message TEXT NOT NULL,
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS admins (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(160) NOT NULL,
  display_name VARCHAR(120) NOT NULL,
  role_label VARCHAR(80) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_admin_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------------------------
-- Seed : 6 Projets officiels
-- --------------------------------------------------------------------------
INSERT IGNORE INTO projects (
  slug, title, category, pole_id, year_label, status, duration, meta_author,
  bubble, bubble_cls, details, stack_json, team_json, story_json,
  what_broke, next_time, mentor_note, mentor_author, image, alt,
  featured, is_custom, likes_count
) VALUES
(
  'proj-agri',
  'AGRISCAN TROPIQUES',
  'IA',
  'ia',
  '2026',
  'Prototype validé',
  '14 semaines',
  'Kévin, Sandrine & Rodrigue · Pôle IA',
  '« Je diagnostique les feuilles malades même hors connexion ! »',
  'yellow',
  'AgriScan combine un modèle de vision quantifié tournant sur smartphone sans internet et une sonde d’humidité Bluetooth pour aider les maraîchers urbains de Douala.',
  '["PYTHON","PYTORCH","FLUTTER","ESP32"]',
  '["Kévin Tchouta (ML & Vision)","Sandrine Fotso (Flutter)","Rodrigue Bekono (Capteur ESP32)"]',
  '["Tout est parti d’un constat simple autour des potagers urbains : lorsqu’une plante développe des taches ou un stress hydrique, les producteurs n’ont pas toujours de connexion stable ni d’accès rapide à un agronome.","L’équipe a constitué un jeu d’images annotées, entraîné un modèle léger quantifié pour tourner localement sur Android, et relié une petite sonde d’humidité du sol via Bluetooth Low Energy pour croiser l’image avec le taux d’humidité réel."]',
  'La première version confondait les ombres dures du soleil de midi avec des taches fongiques. Nous avons dû enrichir le jeu d’entraînement avec des photos prises sous différentes luminosités.',
  'Ajouter la détection vocale en français et en langues locales ainsi qu’un mode d’alerte SMS groupé pour les coopératives.',
  'Le moment fort a été le tout premier test sans Wi-Fi sur un téléphone d’entrée de gamme : le diagnostic s’est affiché en moins de 0,8 seconde.',
  'Kévin Tchouta · Responsable Pôle IA',
  'assets/images/project_ai_agri.jpg',
  'Prototype mobile AgriScan et capteur',
  1, 0, 34
),
(
  'proj-hub',
  'IUGET HUB ÉTUDIANT',
  'Web & Mobile',
  'web',
  '2026',
  'En pilote',
  '12 semaines',
  'Clarisse, Junior & Nadia · Pôle Web',
  '« Cours, annales et événements IUGET en un seul endroit. »',
  'pink',
  'Portail web et mobile conçu pour centraliser les emplois du temps, les sujets d’examens et les annonces du club avec une recherche instantanée.',
  '["REACT","NODE.JS","POSTGRESQL"]',
  '["Clarisse Mballa (Frontend & UI)","Junior Talla (API Node.js)","Nadia Ewane (Contenu & QA)"]',
  '["Les documents utiles se retrouvaient dispersés dans des dizaines de fils WhatsApp et devenaient introuvables avant les partiels. L’équipe a donc dessiné une plateforme unique pensée pour mobile d’abord.","Après une phase de maquettage avec 20 étudiants testeurs, le portail a été développé en React et Node.js avec indexation rapide par filière, semestre et matière."]',
  'Au premier test de charge pendant la semaine des révisions, la recherche SQL sans index ralentissait fortement les requêtes.',
  'Intégrer un système de notifications push pour les changements de salle et un mode lecture hors ligne pour les annales PDF.',
  'Une vraie leçon de produit : les fonctionnalités les plus appréciées ne sont pas les plus complexes, mais celles qui font gagner 5 minutes chaque matin.',
  'Clarisse Mballa · Responsable Pôle Web',
  'assets/images/project_campus_app.jpg',
  'Portail étudiant IUGET Hub',
  0, 0, 29
),
(
  'proj-net',
  'NETGUARD LAB MONITOR',
  'Télécoms',
  'telecom',
  '2025',
  'Déployé au labo',
  '10 semaines',
  'Patrick, Thierry & Aline · Pôle Télécoms',
  '« Je surveille la latence et les paquets du labo en temps réel. »',
  'white',
  'Système de supervision réseau déployé en salle TP pour visualiser le trafic en direct et accompagner les séances de préparation CCNA.',
  '["SNMP","PYTHON","GRAFANA","LINUX"]',
  '["Patrick Essomba (SNMP & Linux)","Thierry Manga (Grafana)","Aline Ngo (Scripts Python)"]',
  '["Pour rendre les cours de réseaux tangibles, le pôle Télécoms avait besoin d’un tableau de bord projeté en salle montrant immédiatement l’impact d’une boucle, d’un changement de VLAN ou d’une saturation.","NetGuard collecte chaque 10 secondes les compteurs SNMP de la baie pédagogique et affiche la latence, le débit et l’état de chaque lien fibre ou cuivre."]',
  'Des OID SNMP différents selon les modèles de commutateurs ont cassé la moitié des graphiques lors du premier déploiement.',
  'Ajouter la détection automatique d’anomalies ARP et un bot d’alerte Telegram destiné aux administrateurs du labo.',
  'Voir un graphique chuter en direct quand un câble est débranché fait comprendre le réseau plus vite que dix chapitres de théorie.',
  'Patrick Essomba · Responsable Télécoms',
  'assets/images/project_telecom_net.jpg',
  'Baie fibre optique NetGuard',
  0, 0, 21
),
(
  'proj-usens',
  'STATION MÉTÉO U-SENS',
  'IoT',
  'iot',
  '2026',
  'Open hardware',
  '11 semaines',
  'Stéphane, Boris & Mireille · Pôle IoT',
  '« 100 % solaire, j’envoie la météo du campus toutes les 10 min. »',
  'tomato',
  'Micro-station météo autonome sur panneau solaire mesurant température, humidité, pluie et vent, alimentant les datasets du pôle IA.',
  '["ESP32","C++","MQTT","SOLAIRE"]',
  '["Stéphane Nguena (Hardware & C++)","Boris Owona (Énergie solaire)","Mireille Kamga (MQTT)"]',
  '["L’équipe IoT voulait prouver qu’on peut bâtir une station fiable à faible coût avec des composants accessibles à Douala. Le châssis a été assemblé en aluminium brossé pour résister aux averses.","En mode veille profonde entre deux mesures, l’ESP32 consomme très peu et permet à la batterie de tenir plus de 5 jours sans ensoleillement direct."]',
  'Une mauvaise étanchéité sur la première boîte a laissé entrer de l’humidité lors d’un orage nocturne, faussant le capteur BME280.',
  'Passer en transmission LoRaWAN longue portée pour connecter une deuxième station sur le campus de Logbessou.',
  'C’est notre plus belle passerelle inter-pôles : l’IoT produit les données réelles, le Web les affiche et l’IA prédit les pics de pluie.',
  'Stéphane Nguena · Responsable IoT',
  'assets/images/project_iot_solar.jpg',
  'Station météo solaire U-Sens',
  0, 0, 26
),
(
  'proj-ctf-arena',
  'ARÈNE CTF IUGET',
  'Télécoms',
  'telecom',
  '2026',
  'En activité',
  '8 semaines',
  'Patrick, Boris & Sandrine · Pôle Cyber',
  '« 25 défis cybersécurité hébergés en local pour s’entraîner. »',
  'yellow',
  'Plateforme interne de challenges Capture The Flag déployée en réseau local lors des soirées et compétitions inter-écoles.',
  '["DOCKER","PYTHON","LINUX","CTF"]',
  '["Patrick Essomba (Infra Docker)","Boris Owona (Défis Crypto)","Sandrine Fotso (Défis Web)"]',
  '["S’entraîner uniquement sur internet pose parfois des problèmes de bande passante lors des séances collectives. L’équipe a donc monté sa propre arène conteneurisée.","Chaque défi (forensic PCAP, cryptographie, logique web) tourne dans un conteneur Docker isolé et réinitialisable en une commande."]',
  'Deux équipes ont saturé la RAM du serveur local en lançant des scans agressifs simultanément.',
  'Publier un pack de 10 nouveaux challenges débutants accessibles dès la rentrée de première année.',
  'Héberger notre propre arène CTF a transformé nos mercredis après-midi en véritables matchs d’équipe.',
  'Patrick Essomba · Responsable Télécoms',
  'assets/images/club_salle_tp.jpg',
  'Étudiants sur postes informatiques en salle TP lors d’un atelier CTF',
  0, 0, 18
),
(
  'proj-radio-link',
  'TÉLÉ-LINK & DRONE LAB',
  'IoT',
  'iot',
  '2025',
  'Démontré au FabLab',
  '9 semaines',
  'Stéphane, Thierry & Emmanuel · Inter-pôles',
  '« Une liaison radio & télémétrie drone testée au FabLab ! »',
  'pink',
  'Prototype de communication radio bidirectionnelle basse consommation pour la télémétrie drone, la robotique et les capteurs distribués.',
  '["LORA","ESP32","DRONE","PYTHON"]',
  '["Stéphane Nguena (RF & Antennes)","Thierry Manga (Tests signal)","Emmanuel Tchouassi (Démo)"]',
  '["Développé au FabLab de l’IUGET, Télé-Link démontre comment transmettre des trames fiables entre un drone et une station au sol sans réseau cellulaire.","Une mallette de démonstration embarque deux modules radio, un analyseur série et une interface visuelle d’atténuation du signal."]',
  'Les murs en béton armé entre deux ailes du bâtiment réduisaient la portée de moitié avant le réglage de l’antenne.',
  'Coupler la liaison radio avec un réseau maillé (mesh) de 4 nœuds solaires répartis sur le campus.',
  'Le public a été bluffé de voir les messages de télémétrie traverser la salle sans Wi-Fi ni 4G.',
  'Emmanuel Tchouassi · Président',
  'assets/images/club_reunion_drone.jpg',
  'Session FabLab autour du projet Télé-Link & Drone',
  0, 0, 23
);

-- --------------------------------------------------------------------------
-- Seed : 6 Événements officiels
-- --------------------------------------------------------------------------
INSERT IGNORE INTO events (
  slug, start_at, end_at, day_label, month_label, category,
  title, summary, location, spots_total, spots_base_taken
) VALUES
('evt-hack',   '2027-01-16 08:30:00', '2027-01-17 20:30:00', '16', 'JANV', 'Hackathon',   'HACKATHON CAMPUS INTELLIGENT',      '36 heures en équipes de 4 pour prototyper des solutions utiles aux étudiants de Douala.', 'Grand Amphi · Bonamoussadi',      60, 44),
('evt-py',     '2027-01-23 10:00:00', '2027-01-23 13:00:00', '23', 'JANV', 'Atelier',     'ATELIER PYTHON & MACHINE LEARNING',  'Du nettoyage de données jusqu’à l’entraînement de votre premier modèle prédictif.',       'Labo Info B2 · Bonamoussadi',     40, 28),
('evt-tel',    '2027-02-06 14:00:00', '2027-02-06 16:30:00', '06', 'FÉV',  'Conférence',  '5G, FIBRE & SOUVERAINETÉ NUMÉRIQUE', 'Rencontre avec des ingénieurs télécoms et démo radio en direct par le pôle Réseaux.',   'Salle Conférences · Logbessou',   90, 52),
('evt-ctf',    '2027-02-20 09:00:00', '2027-02-20 17:00:00', '20', 'FÉV',  'Compétition', 'CAPTURE THE FLAG INTER-ÉCOLES',      'Cryptographie, analyse réseau, sécurité web et forensic : formez votre escouade.',       'Salle TP Réseaux · Bonamoussadi', 50, 35),
('evt-iot',    '2027-03-06 09:30:00', '2027-03-06 12:30:00', '06', 'MARS', 'Atelier',     'CAPTEUR SOLAIRE CONNECTÉ ESP32',     'Câblage I2C, lecture BME280 et tableau de bord MQTT en direct.',                         'Labo GIT-02 · Bonamoussadi',      25, 19),
('evt-career', '2027-03-20 14:30:00', '2027-03-20 17:00:00', '20', 'MARS', 'Conférence',  'STAGES, PORTFOLIOS & MÉTIERS TECH',  'Nos anciens partagent leurs retours d’entretiens techniques et revoient vos GitHub.',    'Amphi A · Logbessou',            100, 61);

-- --------------------------------------------------------------------------
-- Seed : Membres de démonstration validés
-- --------------------------------------------------------------------------
INSERT IGNORE INTO members (member_code, full_name, phone, email, campus, level, pole, note, status) VALUES
('GIT-2026', 'Amina Kouam', '+237 699 12 34 56', 'amina.kouam@iuget.cm', 'Bonamoussadi', 'Licence 2 · GL', 'Web & Mobile', 'Intéressée par React et les APIs PHP/MySQL.', 'validated'),
('GIT-2042', 'Rodrigue Bekono', '+237 677 98 76 54', 'rodrigue.bekono@iuget.cm', 'Logbessou', 'Master 1 · IA', 'IA & Data', 'Contribue aux capteurs ESP32 et modèles Vision.', 'validated');

-- --------------------------------------------------------------------------
-- Seed : Message de contact d'exemple
-- --------------------------------------------------------------------------
INSERT INTO contact_messages (full_name, email, subject, message, is_read)
SELECT 'Douala Tech Hub', 'partenariats@doualatechhub.cm', 'Partenariat',
       'Bonjour le Bureau GIT/IA, nous souhaiterions sponsoriser le prix spécial du Hackathon Campus Intelligent 2027 et animer une masterclass cloud.', 0
WHERE NOT EXISTS (
  SELECT 1 FROM contact_messages WHERE email = 'partenariats@doualatechhub.cm'
);

-- --------------------------------------------------------------------------
-- Seed : Compte administrateur du Bureau (bureau@iuget.cm / GitIA@2026)
-- --------------------------------------------------------------------------
INSERT IGNORE INTO admins (email, display_name, role_label, password_hash) VALUES
('bureau@iuget.cm', 'Bureau Exécutif GIT/IA', 'Administrateur Club', '$2y$10$eGICAVT8UEgn7dOqS7efC.02CS.6sOikJx4cmjTudOFjKlvV98qti');
