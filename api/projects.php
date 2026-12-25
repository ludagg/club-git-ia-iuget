<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/db.php';

try {
    $pdo = get_db();

    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        $rows = $pdo->query('SELECT * FROM projects ORDER BY is_custom DESC, featured DESC, id ASC')->fetchAll();
        json_response([
            'ok' => true,
            'projects' => array_map(static fn(array $r): array => format_project_row($r), $rows),
        ]);
    }

    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $in = read_json_input();
        $title = clean_str($in['title'] ?? '', 120);
        $cat = clean_str($in['cat'] ?? 'Web & Mobile', 60);
        $author = clean_str($in['author'] ?? '', 120);
        $pitch = clean_multiline($in['pitch'] ?? '', 400);
        $stackRaw = $in['stack'] ?? '';

        if (is_array($stackRaw)) {
            $stackArr = array_map(static fn($s): string => strtoupper(clean_str($s, 30)), $stackRaw);
        } else {
            $stackArr = array_map(
                static fn($s): string => strtoupper(clean_str($s, 30)),
                explode(',', (string)$stackRaw)
            );
        }
        $stackArr = array_values(array_slice(array_filter($stackArr), 0, 4));

        if ($title === '' || $author === '' || $pitch === '' || count($stackArr) === 0) {
            json_response(['ok' => false, 'error' => 'Merci de remplir tous les champs obligatoires (*).'], 422);
        }

        $allowedCats = ['IA', 'Web & Mobile', 'Télécoms', 'IoT'];
        if (!in_array($cat, $allowedCats, true)) {
            $cat = 'Web & Mobile';
        }

        $defaults = category_defaults($cat);
        $slugBase = preg_replace('/[^a-z0-9]+/', '-', strtolower($title)) ?? 'projet';
        $slug = 'custom-' . trim(substr($slugBase, 0, 28), '-') . '-' . substr(bin2hex(random_bytes(3)), 0, 6);

        $titleUpper = function_exists('mb_strtoupper') ? mb_strtoupper($title, 'UTF-8') : strtoupper($title);
        $bubble = '« ' . clean_str($pitch, 190) . ' »';
        $meta = $author . ' · Proposition membre';
        $team = [$author . ' (Initiateur du projet)'];
        $story = [
            $pitch,
            'Cette proposition a été soumise sur le mur du laboratoire GIT/IA (enregistrée dans la base MySQL du club) afin de constituer une équipe et passer au prototypage dès les prochains ateliers hebdomadaires.',
        ];

        $stmt = $pdo->prepare(
            'INSERT INTO projects (
                slug, title, category, pole_id, year_label, status, duration, meta_author,
                bubble, bubble_cls, details, stack_json, team_json, story_json,
                what_broke, next_time, mentor_note, mentor_author, image, alt,
                featured, is_custom, likes_count
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 1, 1)'
        );

        $stmt->execute([
            $slug,
            $titleUpper,
            $cat,
            $defaults['pole_id'],
            date('Y'),
            'Proposition ouverte',
            'En lancement',
            $meta,
            $bubble,
            $defaults['bubble_cls'],
            $pitch,
            json_encode($stackArr, JSON_UNESCAPED_UNICODE),
            json_encode($team, JSON_UNESCAPED_UNICODE),
            json_encode($story, JSON_UNESCAPED_UNICODE),
            'Le prototype démarre : le plus grand défi sera de définir le MVP réalisable en 4 semaines avec l’équipe.',
            'Former le binôme technique au prochain atelier du labo et initialiser le dépôt GitHub commun.',
            'Les meilleures réalisations du club commencent toujours par un pitch clair et une équipe motivée !',
            'Bureau Exécutif · Club GIT/IA',
            $defaults['image'],
            'Illustration du projet ' . $title,
        ]);

        $sel = $pdo->prepare('SELECT * FROM projects WHERE slug = ? LIMIT 1');
        $sel->execute([$slug]);
        $row = $sel->fetch();

        json_response([
            'ok' => true,
            'project' => format_project_row($row, false),
        ], 201);
    }

    json_response(['ok' => false, 'error' => 'Méthode non autorisée.'], 405);
} catch (Throwable $e) {
    json_response(['ok' => false, 'error' => 'Erreur lors de l’enregistrement du projet.'], 500);
}
