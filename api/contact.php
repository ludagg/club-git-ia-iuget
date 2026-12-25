<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['ok' => false, 'error' => 'Méthode non autorisée.'], 405);
}

$in = read_json_input();
$name = clean_str($in['name'] ?? '', 120);
$email = clean_str($in['email'] ?? '', 160);
$subject = clean_str($in['subject'] ?? 'Question', 80);
$message = clean_multiline($in['message'] ?? '', 2500);

if ($name === '' || $email === '' || $message === '') {
    json_response(['ok' => false, 'error' => 'Merci de remplir tous les champs obligatoires (*).'], 422);
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    json_response(['ok' => false, 'error' => 'Adresse email invalide.'], 422);
}

try {
    $pdo = get_db();
    $stmt = $pdo->prepare(
        'INSERT INTO contact_messages (full_name, email, subject, message, is_read)
         VALUES (?, ?, ?, ?, 0)'
    );
    $stmt->execute([$name, $email, $subject, $message]);

    json_response([
        'ok' => true,
        'id' => (int)$pdo->lastInsertId(),
    ], 201);
} catch (Throwable $e) {
    json_response(['ok' => false, 'error' => 'Erreur lors de l’envoi du message.'], 500);
}
