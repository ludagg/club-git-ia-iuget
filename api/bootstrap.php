<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    json_response(['ok' => false, 'error' => 'Méthode non autorisée.'], 405);
}

try {
    $pdo = get_db();
    $token = clean_token($_GET['token'] ?? '');
    $voterHash = $token !== '' ? hash('sha256', 'gitia_like_' . $token) : '';

    // Likes de l'utilisateur
    $likedSet = [];
    if ($voterHash !== '') {
        $stmt = $pdo->prepare('SELECT project_slug FROM project_likes WHERE voter_hash = ?');
        $stmt->execute([$voterHash]);
        foreach ($stmt->fetchAll() as $row) {
            $likedSet[$row['project_slug']] = true;
        }
    }

    // Projets (featured & récents d'abord pour les customs)
    $projectsRows = $pdo->query('SELECT * FROM projects ORDER BY is_custom DESC, featured DESC, id ASC')->fetchAll();
    $projects = array_map(
        static fn(array $r): array => format_project_row($r, isset($likedSet[$r['slug']])),
        $projectsRows
    );

    // Compteurs RSVP par événement
    $rsvpCounts = [];
    foreach ($pdo->query('SELECT event_slug, COUNT(*) AS cnt FROM event_rsvps GROUP BY event_slug')->fetchAll() as $row) {
        $rsvpCounts[$row['event_slug']] = (int)$row['cnt'];
    }

    $eventsRows = $pdo->query('SELECT * FROM events ORDER BY start_at ASC')->fetchAll();
    $events = array_map(
        static fn(array $r): array => format_event_row($r, $rsvpCounts[$r['slug']] ?? 0),
        $eventsRows
    );

    // Réservations de l'utilisateur
    $userRsvps = [];
    if ($token !== '') {
        $stmt = $pdo->prepare('SELECT event_slug FROM event_rsvps WHERE client_token = ?');
        $stmt->execute([$token]);
        $userRsvps = array_map(static fn(array $r): string => (string)$r['event_slug'], $stmt->fetchAll());
    }

    // Défi du mois
    $challengeSlug = 'defi-2026-12';
    $stmt = $pdo->prepare('SELECT COUNT(*) AS cnt FROM challenge_entries WHERE challenge_slug = ?');
    $stmt->execute([$challengeSlug]);
    $chalExtra = (int)($stmt->fetch()['cnt'] ?? 0);

    $chalJoined = false;
    if ($token !== '') {
        $stmt = $pdo->prepare('SELECT 1 FROM challenge_entries WHERE challenge_slug = ? AND client_token = ? LIMIT 1');
        $stmt->execute([$challengeSlug, $token]);
        $chalJoined = (bool)$stmt->fetch();
    }

    // Statistiques live
    $membersExtra = (int)$pdo->query('SELECT COUNT(*) AS cnt FROM members')->fetch()['cnt'];
    $totalLikes = (int)$pdo->query('SELECT COALESCE(SUM(likes_count), 0) AS s FROM projects')->fetch()['s'];

    json_response([
        'ok' => true,
        'db' => 'mysql',
        'stats' => [
            'membersCount' => 185 + $membersExtra,
            'membersStored' => $membersExtra,
            'projectsCount' => count($projects),
            'eventsCount' => count($events),
            'totalLikes' => $totalLikes,
            'challengeCount' => 19 + $chalExtra,
        ],
        'projects' => $projects,
        'events' => $events,
        'userRsvps' => $userRsvps,
        'challenge' => [
            'slug' => $challengeSlug,
            'participants' => 19 + $chalExtra,
            'joined' => $chalJoined,
        ],
    ]);
} catch (Throwable $e) {
    json_response(['ok' => false, 'error' => 'Erreur base de données.'], 500);
}
