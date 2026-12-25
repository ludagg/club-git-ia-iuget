<?php
declare(strict_types=1);

/**
 * Club GIT/IA · IUGET — Connexion PDO MySQL & utilitaires HTTP JSON
 */

function get_db(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $local = is_file(__DIR__ . '/local.php') ? (array)(require __DIR__ . '/local.php') : [];
    $host = $local['DB_HOST'] ?? (getenv('DB_HOST') ?: '127.0.0.1');
    $port = $local['DB_PORT'] ?? (getenv('DB_PORT') ?: '3306');
    $name = $local['DB_NAME'] ?? (getenv('DB_NAME') ?: 'club_gitia_iuget');
    $user = $local['DB_USER'] ?? (getenv('DB_USER') ?: 'gitia_app');
    $pass = $local['DB_PASS'] ?? (getenv('DB_PASS') !== false ? getenv('DB_PASS') : 'GitIA_IUGET_2026!');

    $dsn = sprintf('mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4', $host, $port, $name);
    $pdo = new PDO($dsn, $user, $pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);

    return $pdo;
}

function json_response(array $payload, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function read_json_input(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return $_POST;
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : $_POST;
}

function clean_str(mixed $value, int $max = 255): string
{
    $str = trim((string)($value ?? ''));
    $str = preg_replace('/\s+/u', ' ', $str) ?? $str;
    if (function_exists('mb_substr')) {
        return mb_substr($str, 0, $max, 'UTF-8');
    }
    return substr($str, 0, $max);
}

function clean_multiline(mixed $value, int $max = 2000): string
{
    $str = trim((string)($value ?? ''));
    if (function_exists('mb_substr')) {
        return mb_substr($str, 0, $max, 'UTF-8');
    }
    return substr($str, 0, $max);
}

function clean_token(mixed $value): string
{
    $tok = preg_replace('/[^a-zA-Z0-9_-]/', '', (string)($value ?? '')) ?? '';
    return substr($tok, 0, 80);
}

function format_project_row(array $row, bool $liked = false): array
{
    $stack = json_decode((string)($row['stack_json'] ?? '[]'), true);
    $team = json_decode((string)($row['team_json'] ?? '[]'), true);
    $story = json_decode((string)($row['story_json'] ?? '[]'), true);

    return [
        'id' => $row['slug'],
        'featured' => (bool)$row['featured'],
        'isCustom' => (bool)$row['is_custom'],
        'cat' => $row['category'],
        'year' => $row['year_label'],
        'status' => $row['status'],
        'duration' => $row['duration'],
        'poleId' => $row['pole_id'],
        'bubble' => $row['bubble'],
        'bubbleCls' => $row['bubble_cls'],
        'title' => $row['title'],
        'meta' => $row['meta_author'],
        'team' => is_array($team) ? $team : [],
        'stack' => is_array($stack) ? $stack : [],
        'details' => $row['details'],
        'story' => is_array($story) ? $story : [],
        'whatBroke' => $row['what_broke'],
        'nextTime' => $row['next_time'],
        'mentorNote' => $row['mentor_note'],
        'mentorAuthor' => $row['mentor_author'],
        'image' => $row['image'],
        'alt' => $row['alt'],
        'likes' => (int)$row['likes_count'],
        'liked' => $liked,
    ];
}

function format_event_row(array $row, int $extraRsvps = 0): array
{
    $spotsTotal = (int)$row['spots_total'];
    $spotsTaken = (int)$row['spots_base_taken'] + $extraRsvps;

    return [
        'id' => $row['slug'],
        'start' => str_replace(' ', 'T', (string)$row['start_at']),
        'end' => str_replace(' ', 'T', (string)$row['end_at']),
        'day' => $row['day_label'],
        'month' => $row['month_label'],
        'cat' => $row['category'],
        'title' => $row['title'],
        'summary' => $row['summary'],
        'where' => $row['location'],
        'spotsTotal' => $spotsTotal,
        'spotsTaken' => $spotsTaken,
    ];
}

function category_defaults(string $cat): array
{
    return match ($cat) {
        'IA' => ['pole_id' => 'ia', 'image' => 'assets/images/project_ai_agri.jpg', 'bubble_cls' => 'yellow'],
        'Télécoms' => ['pole_id' => 'telecom', 'image' => 'assets/images/club_salle_tp.jpg', 'bubble_cls' => 'white'],
        'IoT' => ['pole_id' => 'iot', 'image' => 'assets/images/project_iot_solar.jpg', 'bubble_cls' => 'tomato'],
        default => ['pole_id' => 'web', 'image' => 'assets/images/project_campus_app.jpg', 'bubble_cls' => 'pink'],
    };
}
