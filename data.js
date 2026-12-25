/* ==========================================================================
   Club GIT/IA · IUGET — Données centralisées du site multi-pages
   ========================================================================== */

window.GITIA_DATA = {
  POLES: [
    {
      id: 'web',
      num: '01',
      domain: 'Web & Mobile',
      level: 'Tous niveaux',
      sub: '52 MEMBRES · MARDI 15H00',
      title: 'WEB & MOBILE',
      theme: 'bg-yellow',
      heroTheme: 'hero-yellow',
      btnCls: 'btn-white',
      duration: 'Saison complète · 8 mois',
      schedule: 'Mardi · 15h00 – 17h30',
      groupSize: '12–15 par équipe',
      location: 'Salle Info B1 · Bonamoussadi',
      lead: 'Clarisse Mballa',
      leadRole: 'Licence 3 · Génie Logiciel',
      desc: 'Apps React, Flutter et APIs Node.js. On passe de la maquette au déploiement en production.',
      longDesc: 'Le pôle Web & Mobile forme les étudiants à concevoir, développer et déployer des applications complètes pour le campus et les entreprises. Chaque semestre se conclut par une mise en ligne réelle et une revue de code collective.',
      tags: ['REACT', 'FLUTTER', 'NODE.JS'],
      learnings: [
        'Maîtriser HTML5 sémantique, CSS moderne et JavaScript ES6+',
        'Construire des interfaces réactives avec React et Vite',
        'Développer des applications mobiles Android/iOS avec Flutter',
        'Créer et sécuriser des APIs REST avec Node.js & PostgreSQL',
        'Collaborer efficacement avec Git, branches et pull requests',
        'Déployer et optimiser la performance et l’accessibilité web'
      ],
      curriculum: [
        { block: 'BLOC 01', period: 'Oct. – Nov.', title: 'Fondations Web & Git', desc: 'HTML/CSS responsive, JavaScript moderne, workflow GitHub et revue de code.' },
        { block: 'BLOC 02', period: 'Déc. – Janv.', title: 'Frontend React & Design UI', desc: 'Composants réutilisables, gestion d’état, appels d’API et maquettes Figma.' },
        { block: 'BLOC 03', period: 'Fév. – Mars', title: 'Backend & Mobile Flutter', desc: 'API REST Node.js, base PostgreSQL, authentification et écrans mobiles.' },
        { block: 'BLOC 04', period: 'Avril – Mai', title: 'Mise en production & Demo Day', desc: 'Tests, déploiement cloud, documentation et présentation finale devant jury.' }
      ],
      image: 'assets/images/project_campus_app.jpg',
      alt: 'Interface web du portail étudiant'
    },
    {
      id: 'ia',
      num: '02',
      domain: 'IA & Data',
      level: 'Intermédiaire',
      sub: '48 MEMBRES · JEUDI 14H30',
      title: 'IA & DATA',
      theme: 'bg-tomato',
      heroTheme: 'hero-tomato',
      btnCls: 'btn-white',
      duration: 'Saison complète · 8 mois',
      schedule: 'Jeudi · 14h30 – 17h00',
      groupSize: '10–14 par équipe',
      location: 'Labo Data · Bonamoussadi',
      lead: 'Kévin Tchouta',
      leadRole: 'Master 1 · Intelligence Artificielle',
      desc: 'Python, Machine Learning et Computer Vision sur des jeux de données réels (accréditation DASCA).',
      longDesc: 'Aligné sur la dynamique Computer Engineering accréditée DASCA à l’IUGET, le pôle IA & Data démystifie les modèles prédictifs, la vision par ordinateur et les LLM à travers des problématiques locales concrètes.',
      tags: ['PYTHON', 'PYTORCH', 'VISION'],
      learnings: [
        'Manipuler et nettoyer de vrais jeux de données avec Pandas & NumPy',
        'Visualiser les tendances et valider des hypothèses statistiques',
        'Entraîner et évaluer des modèles Scikit-Learn (régression, classification)',
        'Construire des réseaux de neurones et modèles de vision avec PyTorch',
        'Quantifier un modèle IA pour l’exécuter sur smartphone hors connexion',
        'Présenter les limites éthiques et les métriques de performance d’un modèle'
      ],
      curriculum: [
        { block: 'BLOC 01', period: 'Oct. – Nov.', title: 'Python Scientifique & Data', desc: 'NumPy, Pandas, notebooks reproductibles et exploration de jeux de données locaux.' },
        { block: 'BLOC 02', period: 'Déc. – Janv.', title: 'Machine Learning Classique', desc: 'Régression, arbres de décision, validation croisée et métriques d’évaluation.' },
        { block: 'BLOC 03', period: 'Fév. – Mars', title: 'Deep Learning & Vision', desc: 'Classification d’images avec PyTorch, transfert d’apprentissage et modèles légers.' },
        { block: 'BLOC 04', period: 'Avril – Mai', title: 'Projet IA Appliquée', desc: 'Packaging en API ou application mobile, tests terrain et soutenance.' }
      ],
      image: 'assets/images/project_ai_agri.jpg',
      alt: 'Application mobile IA d’agriculture intelligente'
    },
    {
      id: 'telecom',
      num: '03',
      domain: 'Télécoms & Cyber',
      level: 'Tous niveaux',
      sub: '46 MEMBRES · MERCREDI 14H30',
      title: 'TÉLÉCOMS & CYBER',
      theme: 'bg-pink',
      heroTheme: 'hero-pink',
      btnCls: 'btn-white',
      duration: 'Saison complète · 8 mois',
      schedule: 'Mercredi · 14h30 – 17h30',
      groupSize: '12–16 par équipe',
      location: 'Salle TP Réseaux · Bonamoussadi',
      lead: 'Patrick Essomba',
      leadRole: 'Ingénieur 4 · Télécommunications',
      desc: 'Fibre optique, routage Cisco CCNA, Linux et entraînements CTF de cybersécurité défensive.',
      longDesc: 'Le pôle Télécoms & Cyber associe la rigueur des infrastructures réseau (switching, routage, fibre optique, administration Linux) à la pratique de la cybersécurité défensive et des compétitions CTF inter-écoles.',
      tags: ['CISCO', 'FIBRE', 'CTF'],
      learnings: [
        'Découper un réseau campus avec VLSM et IPv4 / IPv6',
        'Configurer VLAN, trunks 802.1Q et routage inter-VLAN',
        'Diagnostiquer les paquets réseau avec Wireshark et SNMP',
        'Administrer un serveur Linux, SSH, pare-feu et services DHCP/DNS',
        'Identifier les failles web courantes dans un cadre éthique et autorisé',
        'Travailler en escouade lors de compétitions Capture The Flag (CTF)'
      ],
      curriculum: [
        { block: 'BLOC 01', period: 'Oct. – Nov.', title: 'Adressage & Switching', desc: 'Modèle OSI, découpage IP, VLANs, Packet Tracer et câblage structuré.' },
        { block: 'BLOC 02', period: 'Déc. – Janv.', title: 'Routage & Fibre Optique', desc: 'OSPF, routage inter-VLAN, brassage fibre et supervision SNMP.' },
        { block: 'BLOC 03', period: 'Fév. – Mars', title: 'Linux & Sécurité Défensive', desc: 'Durcissement système, analyse PCAP, cryptographie et sécurité web.' },
        { block: 'BLOC 04', period: 'Avril – Mai', title: 'Saison CTF & Certifications', desc: 'Préparation aux examens CCNA et tournois CTF inter-universitaires.' }
      ],
      image: 'assets/images/project_telecom_net.jpg',
      alt: 'Baie de brassage fibre optique'
    },
    {
      id: 'iot',
      num: '04',
      domain: 'IoT & Embarqué',
      level: 'Débutant',
      sub: '39 MEMBRES · VENDREDI 14H00',
      title: 'IOT & EMBARQUÉ',
      theme: 'bg-cobalt',
      heroTheme: 'hero-cobalt',
      btnCls: 'btn-yellow',
      duration: 'Saison complète · 8 mois',
      schedule: 'Vendredi · 14h00 – 17h00',
      groupSize: '8–12 par équipe',
      location: 'Labo GIT-02 · Bonamoussadi',
      lead: 'Stéphane Nguena',
      leadRole: 'BTS 2 · Génie Informatique',
      desc: 'Capteurs ESP32, énergie solaire et protocoles MQTT reliés à des tableaux de bord cloud.',
      longDesc: 'Entre électronique pratique, microcontrôleurs et cloud, le pôle IoT transforme des capteurs physiques en objets autonomes connectés capables de mesurer et d’agir sur leur environnement.',
      tags: ['ESP32', 'MQTT', 'SOLAIRE'],
      learnings: [
        'Câbler en toute sécurité capteurs I2C, SPI et modules d’alimentation',
        'Programmer des microcontrôleurs ESP32 et Arduino en C++ / MicroPython',
        'Concevoir une alimentation solaire autonome avec batterie Li-ion',
        'Transmettre des mesures temps réel via Wi-Fi, LoRaWAN et MQTT',
        'Visualiser les séries temporelles sur des tableaux de bord cloud',
        'Assembler et documenter un prototype open hardware propre'
      ],
      curriculum: [
        { block: 'BLOC 01', period: 'Oct. – Nov.', title: 'Électronique & Microcontrôleurs', desc: 'Bases circuits, multimètre, breadboard et premiers sketches ESP32.' },
        { block: 'BLOC 02', period: 'Déc. – Janv.', title: 'Capteurs & Énergie Solaire', desc: 'Lecture BME280, humidité sol, régulation panneau solaire et veille profonde.' },
        { block: 'BLOC 03', period: 'Fév. – Mars', title: 'MQTT, API & Dashboards', desc: 'Publication JSON sécurisée, broker MQTT et tableaux de bord temps réel.' },
        { block: 'BLOC 04', period: 'Avril – Mai', title: 'Prototypage Boîtier & Tests', desc: 'Intégration mécanique, tests extérieur et documentation open hardware.' }
      ],
      image: 'assets/images/project_iot_solar.jpg',
      alt: 'Station météo solaire IoT'
    }
  ],

  PROJECTS: [
    {
      id: 'proj-agri',
      featured: true,
      cat: 'IA',
      year: '2026',
      status: 'Prototype validé',
      duration: '14 semaines',
      poleId: 'ia',
      bubble: '« Je diagnostique les feuilles malades même hors connexion ! »',
      bubbleCls: 'yellow',
      title: 'AGRISCAN TROPIQUES',
      meta: 'Kévin, Sandrine & Rodrigue · Pôle IA',
      team: ['Kévin Tchouta (ML & Vision)', 'Sandrine Fotso (Flutter)', 'Rodrigue Bekono (Capteur ESP32)'],
      stack: ['PYTHON', 'PYTORCH', 'FLUTTER', 'ESP32'],
      details: 'AgriScan combine un modèle de vision quantifié tournant sur smartphone sans internet et une sonde d’humidité Bluetooth pour aider les maraîchers urbains de Douala.',
      story: [
        'Tout est parti d’un constat simple autour des potagers urbains : lorsqu’une plante développe des taches ou un stress hydrique, les producteurs n’ont pas toujours de connexion stable ni d’accès rapide à un agronome.',
        'L’équipe a constitué un jeu d’images annotées, entraîné un modèle léger quantifié pour tourner localement sur Android, et relié une petite sonde d’humidité du sol via Bluetooth Low Energy pour croiser l’image avec le taux d’humidité réel.'
      ],
      whatBroke: 'La première version confondait les ombres dures du soleil de midi avec des taches fongiques. Nous avons dû enrichir le jeu d’entraînement avec des photos prises sous différentes luminosités.',
      nextTime: 'Ajouter la détection vocale en français et en langues locales ainsi qu’un mode d’alerte SMS groupé pour les coopératives.',
      mentorNote: 'Le moment fort a été le tout premier test sans Wi-Fi sur un téléphone d’entrée de gamme : le diagnostic s’est affiché en moins de 0,8 seconde.',
      mentorAuthor: 'Kévin Tchouta · Responsable Pôle IA',
      image: 'assets/images/project_ai_agri.jpg',
      alt: 'Prototype mobile AgriScan et capteur'
    },
    {
      id: 'proj-hub',
      featured: false,
      cat: 'Web & Mobile',
      year: '2026',
      status: 'En pilote',
      duration: '12 semaines',
      poleId: 'web',
      bubble: '« Cours, annales et événements IUGET en un seul endroit. »',
      bubbleCls: 'pink',
      title: 'IUGET HUB ÉTUDIANT',
      meta: 'Clarisse, Junior & Nadia · Pôle Web',
      team: ['Clarisse Mballa (Frontend & UI)', 'Junior Talla (API Node.js)', 'Nadia Ewane (Contenu & QA)'],
      stack: ['REACT', 'NODE.JS', 'POSTGRESQL'],
      details: 'Portail web et mobile conçu pour centraliser les emplois du temps, les sujets d’examens et les annonces du club avec une recherche instantanée.',
      story: [
        'Les documents utiles se retrouvaient dispersés dans des dizaines de fils WhatsApp et devenaient introuvables avant les partiels. L’équipe a donc dessiné une plateforme unique pensée pour mobile d’abord.',
        'Après une phase de maquettage avec 20 étudiants testeurs, le portail a été développé en React et Node.js avec indexation rapide par filière, semestre et matière.'
      ],
      whatBroke: 'Au premier test de charge pendant la semaine des révisions, la recherche SQL sans index ralentissait fortement les requêtes.',
      nextTime: 'Intégrer un système de notifications push pour les changements de salle et un mode lecture hors ligne pour les annales PDF.',
      mentorNote: 'Une vraie leçon de produit : les fonctionnalités les plus appréciées ne sont pas les plus complexes, mais celles qui font gagner 5 minutes chaque matin.',
      mentorAuthor: 'Clarisse Mballa · Responsable Pôle Web',
      image: 'assets/images/project_campus_app.jpg',
      alt: 'Portail étudiant IUGET Hub'
    },
    {
      id: 'proj-net',
      featured: false,
      cat: 'Télécoms',
      year: '2025',
      status: 'Déployé au labo',
      duration: '10 semaines',
      poleId: 'telecom',
      bubble: '« Je surveille la latence et les paquets du labo en temps réel. »',
      bubbleCls: 'white',
      title: 'NETGUARD LAB MONITOR',
      meta: 'Patrick, Thierry & Aline · Pôle Télécoms',
      team: ['Patrick Essomba (SNMP & Linux)', 'Thierry Manga (Grafana)', 'Aline Ngo (Scripts Python)'],
      stack: ['SNMP', 'PYTHON', 'GRAFANA', 'LINUX'],
      details: 'Système de supervision réseau déployé en salle TP pour visualiser le trafic en direct et accompagner les séances de préparation CCNA.',
      story: [
        'Pour rendre les cours de réseaux tangibles, le pôle Télécoms avait besoin d’un tableau de bord projeté en salle montrant immédiatement l’impact d’une boucle, d’un changement de VLAN ou d’une saturation.',
        'NetGuard collecte chaque 10 secondes les compteurs SNMP de la baie pédagogique et affiche la latence, le débit et l’état de chaque lien fibre ou cuivre.'
      ],
      whatBroke: 'Des OID SNMP différents selon les modèles de commutateurs ont cassé la moitié des graphiques lors du premier déploiement.',
      nextTime: 'Ajouter la détection automatique d’anomalies ARP et un bot d’alerte Telegram destiné aux administrateurs du labo.',
      mentorNote: 'Voir un graphique chuter en direct quand un câble est débranché fait comprendre le réseau plus vite que dix chapitres de théorie.',
      mentorAuthor: 'Patrick Essomba · Responsable Télécoms',
      image: 'assets/images/project_telecom_net.jpg',
      alt: 'Baie fibre optique NetGuard'
    },
    {
      id: 'proj-usens',
      featured: false,
      cat: 'IoT',
      year: '2026',
      status: 'Open hardware',
      duration: '11 semaines',
      poleId: 'iot',
      bubble: '« 100 % solaire, j’envoie la météo du campus toutes les 10 min. »',
      bubbleCls: 'tomato',
      title: 'STATION MÉTÉO U-SENS',
      meta: 'Stéphane, Boris & Mireille · Pôle IoT',
      team: ['Stéphane Nguena (Hardware & C++)', 'Boris Owona (Énergie solaire)', 'Mireille Kamga (MQTT)'],
      stack: ['ESP32', 'C++', 'MQTT', 'SOLAIRE'],
      details: 'Micro-station météo autonome sur panneau solaire mesurant température, humidité, pluie et vent, alimentant les datasets du pôle IA.',
      story: [
        'L’équipe IoT voulait prouver qu’on peut bâtir une station fiable à faible coût avec des composants accessibles à Douala. Le châssis a été assemblé en aluminium brossé pour résister aux averses.',
        'En mode veille profonde entre deux mesures, l’ESP32 consomme très peu et permet à la batterie de tenir plus de 5 jours sans ensoleillement direct.'
      ],
      whatBroke: 'Une mauvaise étanchéité sur la première boîte a laissé entrer de l’humidité lors d’un orage nocturne, faussant le capteur BME280.',
      nextTime: 'Passer en transmission LoRaWAN longue portée pour connecter une deuxième station sur le campus de Logbessou.',
      mentorNote: 'C’est notre plus belle passerelle inter-pôles : l’IoT produit les données réelles, le Web les affiche et l’IA prédit les pics de pluie.',
      mentorAuthor: 'Stéphane Nguena · Responsable IoT',
      image: 'assets/images/project_iot_solar.jpg',
      alt: 'Station météo solaire U-Sens'
    },
    {
      id: 'proj-ctf-arena',
      featured: false,
      cat: 'Télécoms',
      year: '2026',
      status: 'En activité',
      duration: '8 semaines',
      poleId: 'telecom',
      bubble: '« 25 défis cybersécurité hébergés en local pour s’entraîner. »',
      bubbleCls: 'yellow',
      title: 'ARÈNE CTF IUGET',
      meta: 'Patrick, Boris & Sandrine · Pôle Cyber',
      team: ['Patrick Essomba (Infra Docker)', 'Boris Owona (Défis Crypto)', 'Sandrine Fotso (Défis Web)'],
      stack: ['DOCKER', 'PYTHON', 'LINUX', 'CTF'],
      details: 'Plateforme interne de challenges Capture The Flag déployée en réseau local lors des soirées et compétitions inter-écoles.',
      story: [
        'S’entraîner uniquement sur internet pose parfois des problèmes de bande passante lors des séances collectives. L’équipe a donc monté sa propre arène conteneurisée.',
        'Chaque défi (forensic PCAP, cryptographie, logique web) tourne dans un conteneur Docker isolé et réinitialisable en une commande.'
      ],
      whatBroke: 'Deux équipes ont saturé la RAM du serveur local en lançant des scans agressifs simultanément.',
      nextTime: 'Publier un pack de 10 nouveaux challenges débutants accessibles dès la rentrée de première année.',
      mentorNote: 'Héberger notre propre arène CTF a transformé nos mercredis après-midi en véritables matchs d’équipe.',
      mentorAuthor: 'Patrick Essomba · Responsable Télécoms',
      image: 'assets/images/club_salle_tp.jpg',
      alt: 'Étudiants sur postes informatiques en salle TP lors d’un atelier CTF'
    },
    {
      id: 'proj-radio-link',
      featured: false,
      cat: 'IoT',
      year: '2025',
      status: 'Démontré au FabLab',
      duration: '9 semaines',
      poleId: 'iot',
      bubble: '« Une liaison radio & télémétrie drone testée au FabLab ! »',
      bubbleCls: 'pink',
      title: 'TÉLÉ-LINK & DRONE LAB',
      meta: 'Stéphane, Thierry & Emmanuel · Inter-pôles',
      team: ['Stéphane Nguena (RF & Antennes)', 'Thierry Manga (Tests signal)', 'Emmanuel Tchouassi (Démo)'],
      stack: ['LORA', 'ESP32', 'DRONE', 'PYTHON'],
      details: 'Prototype de communication radio bidirectionnelle basse consommation pour la télémétrie drone, la robotique et les capteurs distribués.',
      story: [
        'Développé au FabLab de l’IUGET, Télé-Link démontre comment transmettre des trames fiables entre un drone et une station au sol sans réseau cellulaire.',
        'Une mallette de démonstration embarque deux modules radio, un analyseur série et une interface visuelle d’atténuation du signal.'
      ],
      whatBroke: 'Les murs en béton armé entre deux ailes du bâtiment réduisaient la portée de moitié avant le réglage de l’antenne.',
      nextTime: 'Coupler la liaison radio avec un réseau maillé (mesh) de 4 nœuds solaires répartis sur le campus.',
      mentorNote: 'Le public a été bluffé de voir les messages de télémétrie traverser la salle sans Wi-Fi ni 4G.',
      mentorAuthor: 'Emmanuel Tchouassi · Président',
      image: 'assets/images/club_reunion_drone.jpg',
      alt: 'Session FabLab autour du projet Télé-Link & Drone'
    }
  ],

  EVENTS: [
    {
      id: 'evt-hack',
      start: '2027-01-16T08:30:00',
      end: '2027-01-17T20:30:00',
      day: '16',
      month: 'JANV',
      cat: 'Hackathon',
      title: 'HACKATHON CAMPUS INTELLIGENT',
      summary: '36 heures en équipes de 4 pour prototyper des solutions utiles aux étudiants de Douala.',
      where: 'Grand Amphi · Bonamoussadi',
      spotsTotal: 60,
      spotsTaken: 44
    },
    {
      id: 'evt-py',
      start: '2027-01-23T10:00:00',
      end: '2027-01-23T13:00:00',
      day: '23',
      month: 'JANV',
      cat: 'Atelier',
      title: 'ATELIER PYTHON & MACHINE LEARNING',
      summary: 'Du nettoyage de données jusqu’à l’entraînement de votre premier modèle prédictif.',
      where: 'Labo Info B2 · Bonamoussadi',
      spotsTotal: 40,
      spotsTaken: 28
    },
    {
      id: 'evt-tel',
      start: '2027-02-06T14:00:00',
      end: '2027-02-06T16:30:00',
      day: '06',
      month: 'FÉV',
      cat: 'Conférence',
      title: '5G, FIBRE & SOUVERAINETÉ NUMÉRIQUE',
      summary: 'Rencontre avec des ingénieurs télécoms et démo radio en direct par le pôle Réseaux.',
      where: 'Salle Conférences · Logbessou',
      spotsTotal: 90,
      spotsTaken: 52
    },
    {
      id: 'evt-ctf',
      start: '2027-02-20T09:00:00',
      end: '2027-02-20T17:00:00',
      day: '20',
      month: 'FÉV',
      cat: 'Compétition',
      title: 'CAPTURE THE FLAG INTER-ÉCOLES',
      summary: 'Cryptographie, analyse réseau, sécurité web et forensic : formez votre escouade.',
      where: 'Salle TP Réseaux · Bonamoussadi',
      spotsTotal: 50,
      spotsTaken: 35
    },
    {
      id: 'evt-iot',
      start: '2027-03-06T09:30:00',
      end: '2027-03-06T12:30:00',
      day: '06',
      month: 'MARS',
      cat: 'Atelier',
      title: 'CAPTEUR SOLAIRE CONNECTÉ ESP32',
      summary: 'Câblage I2C, lecture BME280 et tableau de bord MQTT en direct.',
      where: 'Labo GIT-02 · Bonamoussadi',
      spotsTotal: 25,
      spotsTaken: 19
    },
    {
      id: 'evt-career',
      start: '2027-03-20T14:30:00',
      end: '2027-03-20T17:00:00',
      day: '20',
      month: 'MARS',
      cat: 'Conférence',
      title: 'STAGES, PORTFOLIOS & MÉTIERS TECH',
      summary: 'Nos anciens partagent leurs retours d’entretiens techniques et revoient vos GitHub.',
      where: 'Amphi A · Logbessou',
      spotsTotal: 100,
      spotsTaken: 61
    }
  ],

  GALLERY: [
    { src: 'assets/images/club_atelier_tableau.jpg', cap: 'Session collective au tableau — Labo GIT/IA', cat: 'Ateliers', date: 'Déc. 2026', tall: true },
    { src: 'assets/images/club_salle_tp.jpg', cap: 'Atelier pratique en salle TP informatique — IUGET', cat: 'Ateliers', date: 'Déc. 2026', tall: false },
    { src: 'assets/images/club_fablab_reunion.jpg', cap: 'Réunion technique & prototype mécanique au FabLab', cat: 'Prototypes', date: 'Déc. 2026', tall: false },
    { src: 'assets/images/club_reunion_drone.jpg', cap: 'Assemblée du club & atelier robotique/drone', cat: 'Hackathons', date: 'Déc. 2026', tall: false },
    { src: 'assets/images/project_ai_agri.jpg', cap: 'Test terrain de l’app mobile AgriScan Tropiques', cat: 'Prototypes', date: 'Nov. 2026', tall: false },
    { src: 'assets/images/project_iot_solar.jpg', cap: 'Station météo solaire U-Sens assemblée', cat: 'Prototypes', date: 'Déc. 2026', tall: false },
    { src: 'assets/images/project_telecom_net.jpg', cap: 'Brassage fibre optique & baie pédagogique', cat: 'Compétitions', date: 'Oct. 2026', tall: false },
    { src: 'assets/images/project_campus_app.jpg', cap: 'Revue UI du portail IUGET Hub Étudiant', cat: 'Compétitions', date: 'Oct. 2026', tall: false }
  ],

  MENTORS: [
    { init: 'ET', tone: 't-cobalt', rib: 'yellow', tag: 'PRÉSIDENT · ING. 5', name: 'EMMANUEL TCHOUASSI', role: 'Stratégie & Hackathons', major: 'Ingénieur 5 · Génie Informatique' },
    { init: 'CM', tone: 't-pink', rib: 'pink', tag: 'VICE-PRÉS. · WEB', name: 'CLARISSE MBALLA', role: 'React, Flutter & UI', major: 'Licence 3 · Génie Logiciel' },
    { init: 'KT', tone: 't-yellow', rib: 'white', tag: 'PÔLE IA · MASTER 1', name: 'KÉVIN TCHOUTA', role: 'Machine Learning & Vision', major: 'Master 1 · Intelligence Artificielle' },
    { init: 'PE', tone: 't-tomato', rib: 'yellow', tag: 'TÉLÉCOMS · ING. 4', name: 'PATRICK ESSOMBA', role: 'Réseaux CCNA & CTF', major: 'Ingénieur 4 · Télécommunications' },
    { init: 'SN', tone: 't-yellow', rib: 'pink', tag: 'PÔLE IOT · BTS 2', name: 'STÉPHANE NGUENA', role: 'ESP32, Capteurs & Solaire', major: 'BTS 2 · Génie Informatique' },
    { init: 'NE', tone: 't-cobalt', rib: 'white', tag: 'SECRÉTAIRE GÉN.', name: 'NADIA EWANE', role: 'Adhésions & Communication', major: 'Licence 2 · Informatique' },
    { init: 'BO', tone: 't-tomato', rib: 'yellow', tag: 'TRÉSORIER · L3', name: 'BORIS OWONA', role: 'Budget & Logistique Labo', major: 'Licence 3 · Réseaux & Sécurité' },
    { init: 'SF', tone: 't-pink', rib: 'white', tag: 'PARTENARIATS · M1', name: 'SANDRINE FOTSO', role: 'Alumni & Entreprises', major: 'Master 1 · Data & Cloud' }
  ],

  MILESTONES: [
    { year: '2018', bg: 'bg-yellow', title: 'PREMIÈRE SALLE DE TP', desc: 'Une quinzaine d’étudiants de Génie Informatique se réunissent le vendredi pour coder et partager des ressources.' },
    { year: '2021', bg: 'bg-pink', title: 'OUVERTURE PÔLE TÉLÉCOMS', desc: 'Création des ateliers réseaux Cisco, brassage fibre optique et premières équipes de cybersécurité.' },
    { year: '2023', bg: 'bg-white', title: 'NAISSANCE DE L’AXE IA', desc: 'Lancement des sessions Machine Learning & Data Science, en phase avec la dynamique DASCA de l’IUGET.' },
    { year: '2026', bg: 'bg-yellow', title: '185+ MEMBRES ACTIFS', desc: 'Quatre pôles complémentaires, un laboratoire équipé à Bonamoussadi et des compétitions toute l’année.' }
  ],

  AWARDS: [
    { rank: '1er', badge: 'yellow', title: 'PRIX INNOVATION ÉTUDIANTE', desc: 'AgriScan Tropiques récompensé pour son diagnostic foliaire hors ligne.', year: '2026' },
    { rank: 'TOP 5', badge: 'pink', title: 'CHALLENGE CTF RÉGIONAL', desc: 'Finaliste face à vingt écoles sur les épreuves de forensic réseau et web.', year: '2026' },
    { rank: '2e', badge: 'white', title: 'HACKATHON SMART CITY', desc: 'Prototype mobile de signalement citoyen et cartographie temps réel.', year: '2025' },
    { rank: '3e', badge: 'tomato', title: 'DÉFI DATA & AGRICULTURE', desc: 'Modèle de prévision de rendement à partir de relevés météo locaux.', year: '2025' }
  ],

  RESOURCES: [
    { id: 'r1', level: 'Débutant', pole: 'IA & Data', title: 'ROADMAP PYTHON & IA', desc: 'Bases Python, NumPy, Pandas et premier modèle Scikit-Learn.', file: 'roadmap-python-ia.md', body: '# Roadmap Python & IA — Club GIT/IA IUGET\n\n1. Bases Python & venv\n2. NumPy, Pandas, Matplotlib\n3. Scikit-Learn : régression et classification\n' },
    { id: 'r2', level: 'Débutant', pole: 'Web', title: 'MÉMO GIT & GITHUB', desc: 'Branches, pull requests et commits propres en équipe.', file: 'memo-git-github.md', body: '# Mémo Git & GitHub — Club GIT/IA IUGET\n\n- git checkout -b feature/nom\n- git commit -m "feat: ..."\n- git pull --rebase origin main\n' },
    { id: 'r3', level: 'Intermédiaire', pole: 'Télécoms', title: 'CAHIER DE TP RÉSEAUX', desc: '5 exercices VLSM, VLAN 802.1Q et routage sur Packet Tracer.', file: 'tp-reseaux-gitia.md', body: '# Cahier de TP Réseaux — Club GIT/IA IUGET\n\n1. Découpage VLSM\n2. VLANs & Trunks\n3. Routage inter-VLAN\n' },
    { id: 'r4', level: 'Intermédiaire', pole: 'IoT', title: 'GUIDE ESP32 & MQTT', desc: 'Câbler un capteur BME280 et publier en JSON sur un broker.', file: 'guide-esp32-mqtt.md', body: '# Guide ESP32 & MQTT — Club GIT/IA IUGET\n\n1. Câblage I2C (3.3V, GND, SDA, SCL)\n2. Wi-Fi + PubSubClient\n3. Publication JSON sur iuget/labo/meteo\n' },
    { id: 'r5', level: 'Avancé', pole: 'Cyber', title: 'MÉTHODOLOGIE CTF', desc: 'Outils d’analyse HTTP, crypto et captures PCAP Wireshark.', file: 'methodologie-ctf.md', body: '# Méthodologie CTF — Club GIT/IA IUGET\n\n- Inspection HTTP, encodages, Wireshark\n- Uniquement sur environnements autorisés\n' },
    { id: 'r6', level: 'Avancé', pole: 'Web', title: 'PERFORMANCE & ACCESSIBILITÉ', desc: 'Checklist HTML sémantique, contraste, clavier et SEO.', file: 'web-perf-a11y.md', body: '# Performance & Accessibilité — Club GIT/IA IUGET\n\n- Sémantique HTML5, un seul h1, contrastes élevés\n' },
    { id: 'r7', level: 'Débutant', pole: 'Web', title: 'GUIDE HTML5 & CSS RESPONSIVE', desc: 'Flexbox, CSS Grid, variables CSS et bonnes pratiques mobile.', file: 'guide-html-css-gitia.md', body: '# Guide HTML5 & CSS — Club GIT/IA IUGET\n\n- Mobile-first, CSS Grid, unités fluides\n' },
    { id: 'r8', level: 'Intermédiaire', pole: 'IA & Data', title: 'VISION PAR ORDINATEUR PYTORCH', desc: 'Transfer learning, data augmentation et export modèle mobile.', file: 'vision-pytorch-gitia.md', body: '# Vision par ordinateur — Club GIT/IA IUGET\n\n- Transfer learning, évaluation F1, quantification mobile\n' }
  ],

  TESTIS: [
    {
      init: 'AM',
      name: 'Aïcha Moussa',
      role: 'Alumni 2025 · Développeuse Mobile',
      quote: '« Le club m’a donné une vraie équipe, des délais réels et un premier projet en production. C’est grâce à IUGET Hub que j’ai décroché mon stage ! »',
      image: 'assets/images/club_salle_tp.jpg'
    },
    {
      init: 'JT',
      name: 'Junior Talla',
      role: 'Licence 3 · Génie Logiciel',
      quote: '« Je suis arrivé en 1re année sans savoir utiliser Git. Un an plus tard, j’anime les ateliers du mardi avec le pôle Web. »',
      image: 'assets/images/club_atelier_tableau.jpg'
    },
    {
      init: 'MK',
      name: 'Mireille Kamga',
      role: 'BTS 2 · Génie Informatique',
      quote: '« Souder ma première carte et voir les données de U-Sens arriver en direct sur l’écran : c’est là que j’ai trouvé ma vocation. »',
      image: 'assets/images/club_fablab_reunion.jpg'
    }
  ],

  PARTNERS_TIERS: [
    {
      name: 'SOUTIEN',
      title: 'AMI DU CLUB',
      desc: 'Idéal pour les PME, startups locales et alumni engagés.',
      featured: false,
      btnCls: 'btn-white',
      perks: [
        'Logo sur le site et les supports du club',
        'Mention lors des conférences & Demo Day',
        'Accès prioritaire à la CVthèque des membres',
        'Invitation aux journées portes ouvertes'
      ]
    },
    {
      name: 'PARTENAIRE',
      title: 'PARTENAIRE TECH',
      desc: 'La formule la plus choisie par les entreprises IT & télécoms.',
      featured: true,
      btnCls: 'btn-cobalt',
      perks: [
        'Tout le niveau Ami du Club',
        'Masterclass ou atelier animé par vos experts',
        'Stand dédié au Hackathon Campus Intelligent',
        'Pré-sélection de stagiaires & entretiens sur campus'
      ]
    },
    {
      name: 'MÉCÈNE',
      title: 'MÉCÈNE PREMIUM',
      desc: 'Pour équiper durablement le laboratoire et sponsoriser l’innovation.',
      featured: false,
      btnCls: 'btn-white',
      perks: [
        'Tout le niveau Partenaire Tech',
        'Prix officiel à votre nom lors du Hackathon',
        'Équipement matériel dédié au laboratoire GIT-02',
        'Projet étudiant annuel sur votre problématique'
      ]
    }
  ],

  FAQS: [
    { q: 'Faut-il être en filière informatique pour rejoindre le club ?', a: 'Non ! Le club est ouvert à tous les étudiants de l’IUGET (ISTTI, South Polytech, SHS), débutants comme avancés.' },
    { q: 'Quand ont lieu les ateliers hebdomadaires ?', a: 'Du mardi au vendredi en après-midi selon votre pôle (2h30), et le samedi pour les hackathons, conférences et CTF.' },
    { q: 'Je n’ai jamais codé, puis-je quand même venir ?', a: 'Bien sûr ! Chaque rentrée commence par un bootcamp d’initiation (Python, HTML/CSS, Git) avec un parrain du club.' },
    { q: 'Y a-t-il besoin d’apporter du matériel électronique ?', a: 'Non, les cartes ESP32, capteurs et équipements réseau sont mis à disposition au laboratoire GIT-02.' },
    { q: 'Comment proposer un atelier ou une conférence ?', a: 'Passez nous voir lors d’une permanence ou envoyez un message depuis la page Adhésion & Contact.' },
    { q: 'Une entreprise peut-elle recruter des stagiaires via le club ?', a: 'Oui ! Consultez nos formules Partenariats sur la page Adhésion pour organiser une masterclass ou recevoir des profils qualifiés.' }
  ]
};
