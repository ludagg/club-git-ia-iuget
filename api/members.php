<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/db.php';

try {
    $pdo = get_db();

    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        $code = strtoupper(clean_str($_GET['code'] ?? '', 20));
        if ($code === '' || !preg_match('/^GIT-\d{4,6}$/', $code)) {
            json_response(['ok' => false, 'error' => 'Format de code invalide (ex. GIT-2026).'], 400);
        }

        $stmt = $pdo->prepare(
            'SELECT member_code, full_name, pole, campus, level, status, created_at
             FROM members WHERE member_code = ? LIMIT 1'
        );
        $stmt->execute([$code]);
        $row = $stmt->fetch();

        if (!$row) {
            json_response(['ok' => true, 'found' => false, 'code' => $code]);
        }

        json_response([
            'ok' => true,
            'found' => true,
            'member' => [
                'id' => $row['member_code'],
                'name' => $row['full_name'],
                'pole' => $row['pole'],
                'campus' => $row['campus'],
                'level' => $row['level'],
                'status' => $row['status'],
                'created_at' => $row['created_at'],
            ],
        ]);
    }

    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $in = read_json_input();
        $name = clean_str($in['name'] ?? '', 120);
        $phone = clean_str($in['phone'] ?? '', 40);
        $email = clean_str($in['email'] ?? '', 160);
        $campus = clean_str($in['campus'] ?? 'Bonamoussadi', 60);
        $level = clean_str($in['level'] ?? '', 100);
        $pole = clean_str($in['pole'] ?? 'Web & Mobile', 80);
        $note = clean_multiline($in['note'] ?? '', 600);

        if ($name === '' || $phone === '' || $email === '' || $level === '') {
            json_response(['ok' => false, 'error' => 'Merci de remplir tous les champs obligatoires (*).'], 422);
        }
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            json_response(['ok' => false, 'error' => 'Adresse email invalide.'], 422);
        }

        // Génération d'un code membre unique GIT-XXXX
        $code = '';
        $check = $pdo->prepare('SELECT 1 FROM members WHERE member_code = ? LIMIT 1');
        for ($i = 0; $i < 20; $i++) {
            $candidate = 'GIT-' . random_int(1000, 9999);
            $check->execute([$candidate]);
            if (!$check->fetch()) {
                $code = $candidate;
                break;
            }
        }
        if ($code === '') {
            $code = 'GIT-' . (string)random_int(10000, 99999);
        }

        $stmt = $pdo->prepare(
            'INSERT INTO members (member_code, full_name, phone, email, campus, level, pole, note, status)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->execute([$code, $name, $phone, $email, $campus, $level, $pole, $note !== '' ? $note : null, 'pending']);

        $membersExtra = (int)$pdo->query('SELECT COUNT(*) AS cnt FROM members')->fetch()['cnt'];

        json_response([
            'ok' => true,
            'member' => [
                'id' => $code,
                'name' => $name,
                'phone' => $phone,
                'email' => $email,
                'campus' => $campus,
                'level' => $level,
                'pole' => $pole,
                'status' => 'pending',
            ],
            'membersCount' => 185 + $membersExtra,
        ], 201);
    }

    json_response(['ok' => false, 'error' => 'Méthode non autorisée.'], 405);
} catch (Throwable $e) {
    json_response(['ok' => false, 'error' => 'Erreur lors du traitement du membre.'], 500);
}
