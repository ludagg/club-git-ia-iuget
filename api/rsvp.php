<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['ok' => false, 'error' => 'Méthode non autorisée.'], 405);
}

$in = read_json_input();
$eventSlug = clean_str($in['event_id'] ?? '', 80);
$token = clean_token($in['token'] ?? '');
$name = clean_str($in['name'] ?? '', 120);
$email = clean_str($in['email'] ?? '', 160);

if ($eventSlug === '' || $token === '') {
    json_response(['ok' => false, 'error' => 'Paramètres event_id ou token manquants.'], 422);
}

try {
    $pdo = get_db();
    $pdo->beginTransaction();

    $evStmt = $pdo->prepare('SELECT slug, spots_total, spots_base_taken FROM events WHERE slug = ? FOR UPDATE');
    $evStmt->execute([$eventSlug]);
    $event = $evStmt->fetch();
    if (!$event) {
        $pdo->rollBack();
        json_response(['ok' => false, 'error' => 'Événement introuvable.'], 404);
    }

    $chk = $pdo->prepare('SELECT id FROM event_rsvps WHERE event_slug = ? AND client_token = ? LIMIT 1');
    $chk->execute([$eventSlug, $token]);
    $existing = $chk->fetch();

    $cntStmt = $pdo->prepare('SELECT COUNT(*) AS cnt FROM event_rsvps WHERE event_slug = ?');
    $cntStmt->execute([$eventSlug]);
    $extra = (int)$cntStmt->fetch()['cnt'];

    if ($existing) {
        $del = $pdo->prepare('DELETE FROM event_rsvps WHERE id = ?');
        $del->execute([$existing['id']]);
        $registered = false;
        $extra = max(0, $extra - 1);
    } else {
        $totalTaken = (int)$event['spots_base_taken'] + $extra;
        if ($totalTaken >= (int)$event['spots_total']) {
            $pdo->rollBack();
            json_response(['ok' => false, 'error' => 'Cet événement est complet.'], 409);
        }
        $ins = $pdo->prepare(
            'INSERT INTO event_rsvps (event_slug, client_token, member_name, member_email)
             VALUES (?, ?, ?, ?)'
        );
        $ins->execute([$eventSlug, $token, $name !== '' ? $name : null, $email !== '' ? $email : null]);
        $registered = true;
        $extra += 1;
    }

    $spotsTaken = (int)$event['spots_base_taken'] + $extra;
    $spotsLeft = max(0, (int)$event['spots_total'] - $spotsTaken);

    $pdo->commit();

    json_response([
        'ok' => true,
        'event_id' => $eventSlug,
        'registered' => $registered,
        'spotsTaken' => $spotsTaken,
        'spotsLeft' => $spotsLeft,
    ]);
} catch (Throwable $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    json_response(['ok' => false, 'error' => 'Erreur lors de la réservation.'], 500);
}
