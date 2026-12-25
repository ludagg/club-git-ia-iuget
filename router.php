<?php
declare(strict_types=1);

/**
 * Routeur léger pour le serveur intégré PHP :
 * php -S 127.0.0.1:4173 router.php
 */

$uriPath = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$uriPath = rawurldecode($uriPath);

if ($uriPath === '/' || $uriPath === '') {
    header('Content-Type: text/html; charset=utf-8');
    readfile(__DIR__ . '/index.html');
    return true;
}

// Empêcher la traversée de répertoire et l'exposition directe des dossiers internes
$normalized = str_replace('\\', '/', $uriPath);
if (str_contains($normalized, '..') || str_starts_with($normalized, '/config/') || str_starts_with($normalized, '/database/')) {
    http_response_code(403);
    echo '403 Forbidden';
    return true;
}

$fullPath = __DIR__ . $normalized;
if (is_file($fullPath)) {
    $ext = strtolower(pathinfo($fullPath, PATHINFO_EXTENSION));
    if ($ext === 'php') {
        require $fullPath;
        return true;
    }
    return false;
}

http_response_code(404);
if (is_file(__DIR__ . '/404.html')) {
    header('Content-Type: text/html; charset=utf-8');
    readfile(__DIR__ . '/404.html');
    return true;
}
echo '404 Not Found';
return true;
