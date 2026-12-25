# Club GIT/IA · IUGET

Site web officiel multi-pages du **Club Génie Informatique, Télécommunications et Intelligence Artificielle (GIT/IA)** de l'**Institut Universitaire des Grandes Écoles des Tropiques (IUGET)** — Douala, Cameroun.

## Pages incluses

1. `index.html` — Accueil (hero, pôles, manifeste, étapes, aperçus projets/événements/galerie, témoignages, FAQ, adhésion)
2. `apropos.html` — Histoire du club, anatomie d'une séance de 2h30, bureau exécutif complet et palmarès
3. `poles.html` — Vue d'ensemble des 4 pôles techniques avec filtres
4. `pole.html` — Fiche détaillée dynamique par pôle (`?id=web`, `ia`, `telecom`, `iot`)
5. `projets.html` — Projet du mois et galerie filtrable des réalisations étudiantes
6. `projet.html` — Fiche technique dynamique par projet (`?id=proj-agri`, etc.)
7. `evenements.html` — Agenda complet avec réservation (`localStorage`) et export calendrier `.ics`
8. `galerie.html` — Galerie photo filtrable avec visionneuse lightbox
9. `ressources.html` — Roadmaps, fiches pratiques et cahiers de TP téléchargeables (`.md`)
10. `adhesion.html` — Formulaire d'adhésion (carte de membre numérique), infos campus, partenariats entreprises et contact
11. `404.html` — Page d'erreur personnalisée avec la mascotte robot du club

## Architecture

- `data.js` — Données centralisées du club (pôles, projets, événements, bureau, ressources, témoignages, FAQ)
- `shared.js` — Barre de navigation flottante, menu déroulant, footer, lightbox et notifications toast partagés
- `app.js` — Logique interactive par page
- `styles.css` — Système de design et styles responsive
- `assets/images/` — Logo officiel IUGET, emblème SVG du club et visuels du laboratoire/projets

## Aperçu local

```bash
python3 -m http.server 4173
```

Puis ouvrez `http://localhost:4173` dans votre navigateur.

## Personnalisation

Modifiez principalement [data.js](data.js) pour mettre à jour les membres du bureau, les projets, les événements, les ressources et les articles.
