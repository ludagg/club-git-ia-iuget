<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['ok' => false, 'error' => 'Méthode non autorisée.'], 405);
}

$in = read_json_input();
$slug = clean_str($in['slug'] ?? '', 80);
$token = clean_token($in['token'] ?? '');

if ($slug === '' || $token === '') {
    json_response(['ok' => false, 'error' => 'Paramètres slug ou token manquants.'], 422);
}

$voterHash = hash('sha256', 'gitia_like_' . $token);

try {
    $pdo = get_db();
    $pdo->beginTransaction();

    $proj = $pdo->prepare('SELECT slug, likes_count FROM projects WHERE slug = ? FOR UPDATE');
    $proj->execute([$slug]);
    if (!$proj->fetch()) {
        $pdo->rollBack();
        json_response(['ok' => false, 'error' => 'Projet introuvable.'], 404);
    }

    $chk = $pdo->prepare('SELECT id FROM project_likes WHERE project_slug = ? AND voter_hash = ? LIMIT 1');
    $chk->execute([$slug, $voterHash]);
    $existing = $chk->fetch();

    if ($existing) {
        $del = $pdo->prepare('DELETE FROM project_likes WHERE id = ?');
        $del->execute([$existing['id']]);
        $upd = $pdo->prepare('UPDATE projects SET likes_count = GREATEST(0, likes_count - 1) WHERE slug = ?');
        $upd->execute([$slug]);
        $liked = false;
    } else {
        $ins = $pdo->prepare('INSERT INTO project_likes (project_slug, voter_hash) VALUES (?, ?)');
        $ins->execute([$slug, $voterHash]);
        $upd = $pdo->prepare('UPDATE projects SET likes_count = likes_count + 1 WHERE slug = ?');
        $upd->execute([$slug]);
        $liked = true;
    }

    $cntStmt = $pdo->prepare('SELECT likes_count FROM projects WHERE slug = ? LIMIT 1');
    $cntStmt->execute([$slug]);
    $likes = (int)$cntStmt->fetch()['likes_count'];

    $pdo->commit();

    json_response([
        'ok' => true,
        'slug' => $slug,
        'liked' => $liked,
        'likes' => $likes,
    ]);
} catch (Throwable $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    json_response(['ok' => false, 'error' => 'Erreur lors du vote.'], 500);
}
