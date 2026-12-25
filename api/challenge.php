<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['ok' => false, 'error' => 'Méthode non autorisée.'], 405);
}

$in = read_json_input();
$token = clean_token($in['token'] ?? '');
$name = clean_str($in['name'] ?? '', 120);
$githubUrl = clean_str($in['github_url'] ?? '', 255);
$challengeSlug = 'defi-2026-12';

if ($token === '') {
    json_response(['ok' => false, 'error' => 'Jeton client manquant.'], 422);
}

try {
    $pdo = get_db();
    $chk = $pdo->prepare('SELECT id FROM challenge_entries WHERE challenge_slug = ? AND client_token = ? LIMIT 1');
    $chk->execute([$challengeSlug, $token]);
    $existing = $chk->fetch();

    if ($existing) {
        $del = $pdo->prepare('DELETE FROM challenge_entries WHERE id = ?');
        $del->execute([$existing['id']]);
        $joined = false;
    } else {
        $ins = $pdo->prepare(
            'INSERT INTO challenge_entries (challenge_slug, client_token, participant_name, github_url)
             VALUES (?, ?, ?, ?)'
        );
        $ins->execute([
            $challengeSlug,
            $token,
            $name !== '' ? $name : 'Membre du club',
            $githubUrl !== '' ? $githubUrl : null,
        ]);
        $joined = true;
    }

    $cntStmt = $pdo->prepare('SELECT COUNT(*) AS cnt FROM challenge_entries WHERE challenge_slug = ?');
    $cntStmt->execute([$challengeSlug]);
    $extra = (int)$cntStmt->fetch()['cnt'];

    json_response([
        'ok' => true,
        'joined' => $joined,
        'participants' => 19 + $extra,
    ]);
} catch (Throwable $e) {
    json_response(['ok' => false, 'error' => 'Erreur lors de l’inscription au défi.'], 500);
}
