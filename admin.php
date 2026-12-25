<?php
declare(strict_types=1);

session_start();
require_once __DIR__ . '/config/db.php';

function h(mixed $s): string
{
    return htmlspecialchars((string)($s ?? ''), ENT_QUOTES, 'UTF-8');
}

if (empty($_SESSION['csrf_token'])) {
    $_SESSION['csrf_token'] = bin2hex(random_bytes(24));
}
$csrf = $_SESSION['csrf_token'];

$error = '';
$flash = $_SESSION['admin_flash'] ?? '';
unset($_SESSION['admin_flash']);

$pdo = null;
$dbError = '';
try {
    $pdo = get_db();
} catch (Throwable $e) {
    $dbError = 'Impossible de se connecter à MySQL/MariaDB. Vérifiez que le service est démarré et les identifiants dans config/db.php.';
}

// Déconnexion
if (isset($_POST['action']) && $_POST['action'] === 'logout' && hash_equals($csrf, (string)($_POST['csrf'] ?? ''))) {
    unset($_SESSION['admin_user']);
    session_regenerate_id(true);
    header('Location: admin.php');
    exit;
}

// Connexion
if ($pdo && empty($_SESSION['admin_user']) && $_SERVER['REQUEST_METHOD'] === 'POST' && ($_POST['action'] ?? '') === 'login') {
    if (!hash_equals($csrf, (string)($_POST['csrf'] ?? ''))) {
        $error = 'Jeton de sécurité invalide. Rechargez la page.';
    } else {
        $email = clean_str($_POST['email'] ?? '', 160);
        $pass = (string)($_POST['password'] ?? '');
        $stmt = $pdo->prepare('SELECT id, email, display_name, role_label, password_hash FROM admins WHERE email = ? LIMIT 1');
        $stmt->execute([$email]);
        $admin = $stmt->fetch();

        if ($admin && password_verify($pass, $admin['password_hash'])) {
            session_regenerate_id(true);
            $_SESSION['admin_user'] = [
                'id' => (int)$admin['id'],
                'email' => $admin['email'],
                'name' => $admin['display_name'],
                'role' => $admin['role_label'],
            ];
            header('Location: admin.php');
            exit;
        }
        $error = 'Identifiants incorrects. Essayez bureau@iuget.cm / GitIA@2026.';
    }
}

$tab = (string)($_GET['tab'] ?? 'members');
if (!in_array($tab, ['members', 'projects', 'events', 'messages'], true)) {
    $tab = 'members';
}

// Actions POST authentifiées
if ($pdo && !empty($_SESSION['admin_user']) && $_SERVER['REQUEST_METHOD'] === 'POST' && ($_POST['action'] ?? '') !== 'login' && ($_POST['action'] ?? '') !== 'logout') {
    if (!hash_equals($csrf, (string)($_POST['csrf'] ?? ''))) {
        $_SESSION['admin_flash'] = 'Erreur CSRF : action annulée.';
        header('Location: admin.php?tab=' . urlencode($tab));
        exit;
    }

    $action = (string)($_POST['action'] ?? '');
    $id = (int)($_POST['id'] ?? 0);

    switch ($action) {
        case 'member_toggle':
            $newStatus = ($_POST['status'] ?? 'pending') === 'validated' ? 'validated' : 'pending';
            $pdo->prepare('UPDATE members SET status = ? WHERE id = ?')->execute([$newStatus, $id]);
            $_SESSION['admin_flash'] = $newStatus === 'validated' ? 'Badge membre validé dans MySQL !' : 'Badge repassé en attente.';
            $tab = 'members';
            break;

        case 'member_delete':
            $pdo->prepare('DELETE FROM members WHERE id = ?')->execute([$id]);
            $_SESSION['admin_flash'] = 'Adhésion supprimée de la base.';
            $tab = 'members';
            break;

        case 'project_feature':
            $pdo->beginTransaction();
            $pdo->exec('UPDATE projects SET featured = 0');
            $pdo->prepare('UPDATE projects SET featured = 1 WHERE id = ?')->execute([$id]);
            $pdo->commit();
            $_SESSION['admin_flash'] = 'Projet du mois mis à jour !';
            $tab = 'projects';
            break;

        case 'project_delete':
            $stmt = $pdo->prepare('SELECT slug, is_custom FROM projects WHERE id = ? LIMIT 1');
            $stmt->execute([$id]);
            $p = $stmt->fetch();
            if ($p && (int)$p['is_custom'] === 1) {
                $pdo->prepare('DELETE FROM project_likes WHERE project_slug = ?')->execute([$p['slug']]);
                $pdo->prepare('DELETE FROM projects WHERE id = ?')->execute([$id]);
                $_SESSION['admin_flash'] = 'Projet étudiant supprimé.';
            }
            $tab = 'projects';
            break;

        case 'message_read':
            $pdo->prepare('UPDATE contact_messages SET is_read = 1 WHERE id = ?')->execute([$id]);
            $_SESSION['admin_flash'] = 'Message marqué comme lu.';
            $tab = 'messages';
            break;

        case 'message_delete':
            $pdo->prepare('DELETE FROM contact_messages WHERE id = ?')->execute([$id]);
            $_SESSION['admin_flash'] = 'Message supprimé.';
            $tab = 'messages';
            break;
    }

    header('Location: admin.php?tab=' . urlencode($tab));
    exit;
}

// Données dashboard si connecté
$kpis = ['members' => 0, 'projects' => 0, 'likes' => 0, 'rsvps' => 0, 'unread' => 0];
$members = $projects = $events = $challengeEntries = $messages = [];

if ($pdo && !empty($_SESSION['admin_user'])) {
    $members = $pdo->query('SELECT * FROM members ORDER BY created_at DESC, id DESC')->fetchAll();
    $projects = $pdo->query('SELECT * FROM projects ORDER BY featured DESC, is_custom DESC, likes_count DESC, id ASC')->fetchAll();
    $events = $pdo->query(
        'SELECT e.*, (SELECT COUNT(*) FROM event_rsvps r WHERE r.event_slug = e.slug) AS extra_rsvps
         FROM events e ORDER BY e.start_at ASC'
    )->fetchAll();
    $challengeEntries = $pdo->query('SELECT * FROM challenge_entries ORDER BY created_at DESC')->fetchAll();
    $messages = $pdo->query('SELECT * FROM contact_messages ORDER BY is_read ASC, created_at DESC')->fetchAll();

    $kpis['members'] = count($members);
    $kpis['projects'] = count($projects);
    $kpis['likes'] = array_sum(array_map(static fn(array $r): int => (int)$r['likes_count'], $projects));
    $kpis['rsvps'] = array_sum(array_map(static fn(array $r): int => (int)$r['extra_rsvps'], $events));
    $kpis['unread'] = count(array_filter($messages, static fn(array $r): bool => (int)$r['is_read'] === 0));
}
?>
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Espace Bureau (Admin PHP/MySQL) — Club GIT/IA · IUGET</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Bungee&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet" />
  <link rel="icon" type="image/svg+xml" href="assets/images/club_emblem.svg" />
  <link rel="stylesheet" href="styles.css" />
</head>
<body class="admin-body">
  <?php if (empty($_SESSION['admin_user'])): ?>
    <main class="admin-login-screen">
      <div class="admin-login-card">
        <div class="admin-brand-head">
          <img src="assets/images/iuget_logo.png" alt="Logo IUGET" />
          <div>
            <span class="pill-tag" style="background:var(--yellow)">PHP 8 + MYSQL LIVE</span>
            <h1 class="display-h2" style="font-size:1.55rem;margin-top:8px">ESPACE BUREAU</h1>
          </div>
        </div>
        <p style="color:var(--ink-2);font-size:0.93rem;margin-bottom:18px">
          Tableau de bord administrateur du Club GIT/IA · IUGET pour valider les adhésions, gérer le Projet du Mois et lire les messages partenaires.
        </p>

        <?php if ($dbError !== ''): ?>
          <div class="admin-alert error"><?= h($dbError) ?></div>
        <?php endif; ?>
        <?php if ($error !== ''): ?>
          <div class="admin-alert error"><?= h($error) ?></div>
        <?php endif; ?>

        <form method="post" class="form-stack">
          <input type="hidden" name="csrf" value="<?= h($csrf) ?>" />
          <input type="hidden" name="action" value="login" />
          <div class="field">
            <label for="admEmail">Email du Bureau</label>
            <input id="admEmail" name="email" type="email" class="input" placeholder="bureau@iuget.cm" value="<?= h($_POST['email'] ?? '') ?>" required />
          </div>
          <div class="field">
            <label for="admPass">Mot de passe</label>
            <input id="admPass" name="password" type="password" class="input" placeholder="••••••••" required />
          </div>
          <button type="submit" class="btn btn-cobalt" style="width:100%">Se connecter au dashboard →</button>
        </form>

        <div class="admin-demo-box">
          <strong>IDENTIFIANTS DE DÉMO :</strong>
          <code>bureau@iuget.cm</code> / <code>GitIA@2026</code>
        </div>
        <div style="text-align:center;margin-top:16px">
          <a href="index.html" class="admin-back-link">← Retour au site public</a>
        </div>
      </div>
    </main>
  <?php else: ?>
    <header class="admin-topbar">
      <div class="container admin-topbar-inner">
        <div class="admin-brand-head" style="margin-bottom:0">
          <img src="assets/images/iuget_logo.png" alt="Logo IUGET" />
          <div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
              <strong style="font-family:var(--font-display);font-size:1.1rem">CLUB GIT/IA · ADMIN</strong>
              <span class="mysql-live-badge"><span class="live-dot"></span>PHP 8 + MYSQL LIVE</span>
            </div>
            <span style="font-family:var(--font-mono);font-size:11px;color:var(--ink-2)">
              Connecté : <?= h($_SESSION['admin_user']['name']) ?> (<?= h($_SESSION['admin_user']['email']) ?>)
            </span>
          </div>
        </div>
        <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
          <a href="index.html" class="btn btn-white btn-sm">← Voir le site</a>
          <form method="post" style="margin:0">
            <input type="hidden" name="csrf" value="<?= h($csrf) ?>" />
            <input type="hidden" name="action" value="logout" />
            <button type="submit" class="btn btn-pink btn-sm">Déconnexion</button>
          </form>
        </div>
      </div>
    </header>

    <main class="container" style="padding:32px 24px 64px">
      <?php if ($flash !== ''): ?>
        <div class="admin-alert success"><?= h($flash) ?></div>
      <?php endif; ?>

      <section class="admin-kpis" aria-label="Indicateurs clés">
        <article class="kpi-card bg-yellow">
          <span>ADHÉSIONS BDD</span>
          <strong><?= $kpis['members'] ?></strong>
          <small>Total affiché : <?= 185 + $kpis['members'] ?>+</small>
        </article>
        <article class="kpi-card bg-pink">
          <span>PROJETS &amp; LIKES</span>
          <strong><?= $kpis['projects'] ?></strong>
          <small>♥ <?= $kpis['likes'] ?> votes en base</small>
        </article>
        <article class="kpi-card bg-tomato">
          <span>RSVP AGENDA LIVE</span>
          <strong><?= $kpis['rsvps'] ?></strong>
          <small><?= count($challengeEntries) ?> inscrit(s) Défi du mois</small>
        </article>
        <article class="kpi-card bg-white">
          <span>MESSAGES NON LUS</span>
          <strong><?= $kpis['unread'] ?></strong>
          <small><?= count($messages) ?> message(s) au total</small>
        </article>
      </section>

      <nav class="admin-tabs" aria-label="Sections administration">
        <a href="admin.php?tab=members" class="filter-pill <?= $tab === 'members' ? 'active' : '' ?>">ADHÉSIONS (<?= count($members) ?>)</a>
        <a href="admin.php?tab=projects" class="filter-pill <?= $tab === 'projects' ? 'active' : '' ?>">PROJETS (<?= count($projects) ?>)</a>
        <a href="admin.php?tab=events" class="filter-pill <?= $tab === 'events' ? 'active' : '' ?>">AGENDA &amp; DÉFI (<?= count($events) ?>)</a>
        <a href="admin.php?tab=messages" class="filter-pill <?= $tab === 'messages' ? 'active' : '' ?>">MESSAGES (<?= count($messages) ?>)</a>
      </nav>

      <?php if ($tab === 'members'): ?>
        <section class="admin-panel">
          <div class="admin-panel-head">
            <h2>INSCRIPTIONS &amp; BADGES MEMBRES</h2>
            <span class="pill-tag">TABLE : members</span>
          </div>
          <div class="table-wrap">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Étudiant</th>
                  <th>Contact</th>
                  <th>Campus &amp; Filière</th>
                  <th>Pôle</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <?php if (!$members): ?>
                  <tr><td colspan="7" style="text-align:center;padding:28px">Aucune adhésion enregistrée.</td></tr>
                <?php else: foreach ($members as $m): ?>
                  <tr>
                    <td><code class="code-badge"><?= h($m['member_code']) ?></code></td>
                    <td><strong><?= h($m['full_name']) ?></strong></td>
                    <td style="font-size:0.84rem"><?= h($m['email']) ?><br /><span style="color:var(--ink-3)"><?= h($m['phone']) ?></span></td>
                    <td style="font-size:0.86rem"><?= h($m['campus']) ?><br /><span style="color:var(--ink-3)"><?= h($m['level']) ?></span></td>
                    <td><span class="pill-tag"><?= h($m['pole']) ?></span></td>
                    <td>
                      <?php if ($m['status'] === 'validated'): ?>
                        <span class="status-pill ok">✓ VALIDÉ</span>
                      <?php else: ?>
                        <span class="status-pill wait">EN ATTENTE</span>
                      <?php endif; ?>
                    </td>
                    <td>
                      <div class="row-actions">
                        <form method="post">
                          <input type="hidden" name="csrf" value="<?= h($csrf) ?>" />
                          <input type="hidden" name="action" value="member_toggle" />
                          <input type="hidden" name="id" value="<?= (int)$m['id'] ?>" />
                          <input type="hidden" name="status" value="<?= $m['status'] === 'validated' ? 'pending' : 'validated' ?>" />
                          <button type="submit" class="btn <?= $m['status'] === 'validated' ? 'btn-white' : 'btn-yellow' ?> btn-sm">
                            <?= $m['status'] === 'validated' ? 'En attente' : 'Valider' ?>
                          </button>
                        </form>
                        <form method="post" onsubmit="return confirm('Supprimer cette adhésion ?')">
                          <input type="hidden" name="csrf" value="<?= h($csrf) ?>" />
                          <input type="hidden" name="action" value="member_delete" />
                          <input type="hidden" name="id" value="<?= (int)$m['id'] ?>" />
                          <button type="submit" class="btn btn-pink btn-sm" aria-label="Supprimer">✕</button>
                        </form>
                      </div>
                    </td>
                  </tr>
                <?php endforeach; endif; ?>
              </tbody>
            </table>
          </div>
        </section>

      <?php elseif ($tab === 'projects'): ?>
        <section class="admin-panel">
          <div class="admin-panel-head">
            <h2>PROJETS ÉTUDIANTS &amp; VOTES</h2>
            <span class="pill-tag">TABLE : projects</span>
          </div>
          <div class="table-wrap">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>Projet</th>
                  <th>Catégorie</th>
                  <th>Source</th>
                  <th>Votes</th>
                  <th>Mise en une</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <?php foreach ($projects as $p): ?>
                  <tr>
                    <td>
                      <a href="projet.html?id=<?= urlencode($p['slug']) ?>" style="font-weight:800;text-decoration:underline"><?= h($p['title']) ?></a>
                      <div style="font-size:0.82rem;color:var(--ink-3)"><?= h($p['meta_author']) ?></div>
                    </td>
                    <td><span class="pill-tag"><?= h($p['category']) ?></span></td>
                    <td>
                      <?php if ((int)$p['is_custom'] === 1): ?>
                        <span class="status-pill new">PROPOSÉ</span>
                      <?php else: ?>
                        <span class="status-pill">OFFICIEL</span>
                      <?php endif; ?>
                    </td>
                    <td><strong style="font-family:var(--font-mono)">♥ <?= (int)$p['likes_count'] ?></strong></td>
                    <td>
                      <?php if ((int)$p['featured'] === 1): ?>
                        <span class="status-pill ok">★ PROJET DU MOIS</span>
                      <?php else: ?>
                        <span style="color:var(--ink-3);font-size:0.84rem">—</span>
                      <?php endif; ?>
                    </td>
                    <td>
                      <div class="row-actions">
                        <?php if ((int)$p['featured'] !== 1): ?>
                          <form method="post">
                            <input type="hidden" name="csrf" value="<?= h($csrf) ?>" />
                            <input type="hidden" name="action" value="project_feature" />
                            <input type="hidden" name="id" value="<?= (int)$p['id'] ?>" />
                            <button type="submit" class="btn btn-yellow btn-sm">★ Mettre en une</button>
                          </form>
                        <?php endif; ?>
                        <?php if ((int)$p['is_custom'] === 1): ?>
                          <form method="post" onsubmit="return confirm('Supprimer ce projet proposé ?')">
                            <input type="hidden" name="csrf" value="<?= h($csrf) ?>" />
                            <input type="hidden" name="action" value="project_delete" />
                            <input type="hidden" name="id" value="<?= (int)$p['id'] ?>" />
                            <button type="submit" class="btn btn-pink btn-sm">✕</button>
                          </form>
                        <?php endif; ?>
                      </div>
                    </td>
                  </tr>
                <?php endforeach; ?>
              </tbody>
            </table>
          </div>
        </section>

      <?php elseif ($tab === 'events'): ?>
        <section class="admin-panel" style="margin-bottom:28px">
          <div class="admin-panel-head">
            <h2>TAUX DE REMPLISSAGE — AGENDA</h2>
            <span class="pill-tag">TABLES : events + event_rsvps</span>
          </div>
          <div class="table-wrap">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Événement</th>
                  <th>Lieu</th>
                  <th>Inscrits</th>
                  <th>Occupation</th>
                </tr>
              </thead>
              <tbody>
                <?php foreach ($events as $e):
                  $taken = (int)$e['spots_base_taken'] + (int)$e['extra_rsvps'];
                  $total = max(1, (int)$e['spots_total']);
                  $pct = min(100, (int)round(($taken / $total) * 100));
                ?>
                  <tr>
                    <td><code class="code-badge"><?= h($e['day_label'] . ' ' . $e['month_label']) ?></code></td>
                    <td><strong><?= h($e['title']) ?></strong><br /><span style="font-size:0.8rem;color:var(--ink-3)"><?= h($e['category']) ?></span></td>
                    <td style="font-size:0.86rem"><?= h($e['location']) ?></td>
                    <td style="font-family:var(--font-mono);font-size:0.86rem">
                      <strong><?= $taken ?> / <?= $total ?></strong>
                      <?php if ((int)$e['extra_rsvps'] > 0): ?>
                        <span class="status-pill ok" style="margin-left:6px">+<?= (int)$e['extra_rsvps'] ?> web</span>
                      <?php endif; ?>
                    </td>
                    <td style="min-width:150px">
                      <div class="occ-bar"><div class="occ-fill" style="width:<?= $pct ?>%"></div></div>
                      <span style="font-family:var(--font-mono);font-size:11px"><?= $pct ?>%</span>
                    </td>
                  </tr>
                <?php endforeach; ?>
              </tbody>
            </table>
          </div>
        </section>

        <section class="admin-panel">
          <div class="admin-panel-head">
            <h2>INSCRITS AU DÉFI DU MOIS (<?= count($challengeEntries) ?> NOUVEAUX)</h2>
            <span class="pill-tag">TABLE : challenge_entries</span>
          </div>
          <div class="table-wrap">
            <table class="admin-table">
              <thead>
                <tr><th>Participant</th><th>Jeton</th><th>GitHub</th><th>Date</th></tr>
              </thead>
              <tbody>
                <?php if (!$challengeEntries): ?>
                  <tr><td colspan="4" style="text-align:center;padding:24px">Aucune nouvelle inscription en ligne pour l'instant (19 inscrits en présentiel).</td></tr>
                <?php else: foreach ($challengeEntries as $c): ?>
                  <tr>
                    <td><strong><?= h($c['participant_name'] ?: 'Membre du club') ?></strong></td>
                    <td><code><?= h(substr((string)$c['client_token'], 0, 12)) ?>…</code></td>
                    <td><?= $c['github_url'] ? h($c['github_url']) : '—' ?></td>
                    <td style="font-family:var(--font-mono);font-size:0.82rem"><?= h($c['created_at']) ?></td>
                  </tr>
                <?php endforeach; endif; ?>
              </tbody>
            </table>
          </div>
        </section>

      <?php else: ?>
        <section class="admin-panel">
          <div class="admin-panel-head">
            <h2>MESSAGES &amp; DEMANDES PARTENAIRES</h2>
            <span class="pill-tag">TABLE : contact_messages</span>
          </div>
          <div class="messages-stack">
            <?php if (!$messages): ?>
              <p style="padding:24px;text-align:center">Aucun message reçu.</p>
            <?php else: foreach ($messages as $msg): ?>
              <article class="admin-msg-card <?= (int)$msg['is_read'] === 0 ? 'unread' : '' ?>">
                <div class="admin-msg-top">
                  <div>
                    <span class="pill-tag" style="background:<?= (int)$msg['is_read'] === 0 ? 'var(--yellow)' : 'var(--white)' ?>"><?= h($msg['subject']) ?></span>
                    <strong style="margin-left:8px"><?= h($msg['full_name']) ?></strong>
                    <span style="color:var(--ink-3);font-size:0.86rem"> &lt;<?= h($msg['email']) ?>&gt;</span>
                  </div>
                  <span style="font-family:var(--font-mono);font-size:11px;color:var(--ink-3)"><?= h($msg['created_at']) ?></span>
                </div>
                <p style="margin:12px 0;line-height:1.6"><?= nl2br(h($msg['message'])) ?></p>
                <div class="row-actions">
                  <?php if ((int)$msg['is_read'] === 0): ?>
                    <form method="post">
                      <input type="hidden" name="csrf" value="<?= h($csrf) ?>" />
                      <input type="hidden" name="action" value="message_read" />
                      <input type="hidden" name="id" value="<?= (int)$msg['id'] ?>" />
                      <button type="submit" class="btn btn-yellow btn-sm">✓ Marquer lu</button>
                    </form>
                  <?php endif; ?>
                  <form method="post" onsubmit="return confirm('Supprimer ce message ?')">
                    <input type="hidden" name="csrf" value="<?= h($csrf) ?>" />
                    <input type="hidden" name="action" value="message_delete" />
                    <input type="hidden" name="id" value="<?= (int)$msg['id'] ?>" />
                    <button type="submit" class="btn btn-pink btn-sm">Supprimer</button>
                  </form>
                </div>
              </article>
            <?php endforeach; endif; ?>
          </div>
        </section>
      <?php endif; ?>
    </main>
  <?php endif; ?>
</body>
</html>
