/* ==========================================================================
   Club GIT/IA · IUGET — Composants partagés (Navbar, Footer, Lightbox, Toasts)
   ========================================================================== */

(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) =>
    String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const KEYS = { rsvp: 'gitia_rsvps_v3', member: 'gitia_member_v3' };
  const getRsvps = () => {
    try { return JSON.parse(localStorage.getItem(KEYS.rsvp) || '[]'); } catch { return []; }
  };
  const setRsvps = (v) => localStorage.setItem(KEYS.rsvp, JSON.stringify(v));

  const toast = (msg) => {
    const stack = $('#toasts');
    if (!stack) return;
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = msg;
    stack.appendChild(t);
    setTimeout(() => t.remove(), 3400);
  };

  const download = (filename, content, type = 'text/markdown;charset=utf-8') => {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const a = Object.assign(document.createElement('a'), { href: url, download: filename });
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const toICS = (iso) => iso.replace(/[-:]/g, '').slice(0, 15);
  const makeICS = (e) => [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Club GIT-IA IUGET//FR', 'BEGIN:VEVENT',
    `UID:${e.id}@gitia-iuget`,
    `DTSTART;TZID=Africa/Douala:${toICS(e.start)}`,
    `DTEND;TZID=Africa/Douala:${toICS(e.end)}`,
    `SUMMARY:${e.title} — Club GIT/IA`,
    `LOCATION:${e.where}, IUGET Douala`,
    `DESCRIPTION:${e.summary}`,
    'END:VEVENT', 'END:VCALENDAR'
  ].join('\r\n');

  const openModal = (id) => {
    const el = $('#' + id);
    if (!el) return;
    el.classList.add('open');
    document.body.style.overflow = 'hidden';
  };
  const closeModal = (id) => {
    const el = $('#' + id);
    if (!el) return;
    el.classList.remove('open');
    if (!$('.modal-backdrop.open')) document.body.style.overflow = '';
  };

  /* ------------------------------------------------------------------------
     Lightbox partagée
     ------------------------------------------------------------------------ */
  let lbItems = [];
  let lbIdx = 0;

  const renderLb = () => {
    const item = lbItems[lbIdx];
    if (!item) return;
    $('#lbImg').src = item.src;
    $('#lbImg').alt = item.cap || '';
    $('#lbCap').textContent = `${item.cap || ''} (${lbIdx + 1}/${lbItems.length})`;
  };

  const openLightbox = (items, index = 0) => {
    lbItems = items;
    lbIdx = index;
    renderLb();
    openModal('lightboxModal');
  };

  /* ------------------------------------------------------------------------
     Détection de page active
     ------------------------------------------------------------------------ */
  const currentFile = () => {
    const p = window.location.pathname.split('/').pop() || 'index.html';
    return p === '' ? 'index.html' : p;
  };

  const isNavActive = (target) => {
    const file = currentFile();
    if (target === 'poles.html' && file === 'pole.html') return true;
    if (target === 'projets.html' && file === 'projet.html') return true;
    return file === target;
  };

  /* ------------------------------------------------------------------------
     Injection Navbar flottante + Menu mobile
     ------------------------------------------------------------------------ */
  const mountNav = () => {
    const host = $('#siteNav');
    if (!host) return;

    const allPages = [
      { href: 'index.html', label: 'Accueil', tag: 'HOME' },
      { href: 'apropos.html', label: 'À propos & Bureau', tag: 'CLUB' },
      { href: 'poles.html', label: 'Nos Pôles', tag: '4' },
      { href: 'projets.html', label: 'Nos Projets', tag: '6' },
      { href: 'evenements.html', label: 'Agenda & Événements', tag: 'LIVE' },
      { href: 'galerie.html', label: 'Galerie Photo', tag: 'LABO' },
      { href: 'ressources.html', label: 'Boîte à Ressources', tag: 'MD' },
      { href: 'adhesion.html', label: 'Adhésion & Contact', tag: 'JOIN' },
      { href: 'admin.php', label: 'Espace Bureau (Admin)', tag: 'PHP' },
      { href: '404.html', label: 'Page 404', tag: 'FUN' }
    ];

    host.innerHTML = `
      <div class="nav-wrap">
        <header class="nav-bar">
          <a href="index.html" class="brand" aria-label="Accueil Club GIT/IA IUGET">
            <img src="assets/images/iuget_logo.png" alt="Logo IUGET" class="brand-iuget" />
            <span class="brand-sep" aria-hidden="true"></span>
            <span class="brand-name">CLUB GIT/IA</span>
          </a>

          <nav class="nav-links" aria-label="Navigation principale">
            <a href="apropos.html" class="nav-link ${isNavActive('apropos.html') ? 'active' : ''}">À propos</a>
            <a href="poles.html" class="nav-link ${isNavActive('poles.html') ? 'active' : ''}">Pôles</a>
            <a href="projets.html" class="nav-link ${isNavActive('projets.html') ? 'active' : ''}">Projets</a>
            <a href="evenements.html" class="nav-link ${isNavActive('evenements.html') ? 'active' : ''}">Agenda</a>
            <div class="nav-dropdown" id="navDropdown">
              <button type="button" class="nav-link nav-drop-btn" id="navDropBtn" aria-expanded="false" aria-haspopup="true">
                Toutes les pages <span aria-hidden="true">▾</span>
              </button>
              <div class="nav-drop-menu" id="navDropMenu" role="menu">
                ${allPages.map((pg) => `
                  <a href="${pg.href}" role="menuitem" class="nav-drop-item ${isNavActive(pg.href) ? 'active' : ''}">
                    <span>${esc(pg.label)}</span>
                    <span class="drop-badge">${esc(pg.tag)}</span>
                  </a>`).join('')}
              </div>
            </div>
          </nav>

          <div class="nav-actions">
            <a href="adhesion.html" class="btn btn-yellow btn-sm">Rejoindre le club</a>
            <button type="button" class="menu-btn" id="menuBtn" aria-label="Ouvrir le menu" aria-expanded="false">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
                <line x1="4" y1="7" x2="20" y2="7" />
                <line x1="4" y1="12" x2="20" y2="12" />
                <line x1="4" y1="17" x2="20" y2="17" />
              </svg>
            </button>
          </div>
        </header>
      </div>

      <div class="mobile-menu" id="mobileMenu" aria-hidden="true">
        <nav aria-label="Navigation mobile">
          ${allPages.filter((p) => p.href !== '404.html').map((p) => `<a href="${p.href}">${esc(p.label)}</a>`).join('')}
        </nav>
        <a href="adhesion.html" class="btn btn-yellow" style="width:100%;margin-top:24px">Rejoindre le club →</a>
      </div>`;

    const drop = $('#navDropdown');
    const dropBtn = $('#navDropBtn');
    const setDrop = (open) => {
      drop.classList.toggle('open', open);
      dropBtn.setAttribute('aria-expanded', String(open));
    };
    dropBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setDrop(!drop.classList.contains('open'));
    });
    document.addEventListener('click', (e) => {
      if (!drop.contains(e.target)) setDrop(false);
    });

    const menuBtn = $('#menuBtn');
    const mobileMenu = $('#mobileMenu');
    const setMenu = (open) => {
      mobileMenu.classList.toggle('open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
      mobileMenu.setAttribute('aria-hidden', String(!open));
      document.body.style.overflow = open ? 'hidden' : '';
    };
    menuBtn.addEventListener('click', () => setMenu(!mobileMenu.classList.contains('open')));
    $$('a', mobileMenu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  };

  /* ------------------------------------------------------------------------
     Injection Footer Cobalt + Mascotte
     ------------------------------------------------------------------------ */
  const mountFooter = () => {
    const host = $('#siteFooter');
    if (!host) return;

    host.innerHTML = `
      <footer class="site-footer-band">
        <div class="container">
          <div class="footer-grid">
            <div>
              <a href="index.html" class="footer-brand-row">
                <img src="assets/images/iuget_logo.png" alt="Logo IUGET" />
                <strong>CLUB GIT/IA</strong>
              </a>
              <p style="font-size:0.9rem;color:rgba(255,255,255,0.86);max-width:260px">
                Club Génie Informatique, Télécommunications et IA de l'Institut Universitaire des
                Grandes Écoles des Tropiques.
              </p>
            </div>

            <div class="footer-col">
              <h4>Pôles</h4>
              <ul>
                <li><a href="pole.html?id=web">Web &amp; Mobile</a></li>
                <li><a href="pole.html?id=ia">IA &amp; Data</a></li>
                <li><a href="pole.html?id=telecom">Télécoms &amp; Cyber</a></li>
                <li><a href="pole.html?id=iot">IoT &amp; Embarqué</a></li>
              </ul>
            </div>

            <div class="footer-col">
              <h4>Pages</h4>
              <ul>
                <li><a href="apropos.html">À propos</a></li>
                <li><a href="poles.html">Nos Pôles</a></li>
                <li><a href="projets.html">Projets</a></li>
                <li><a href="evenements.html">Agenda</a></li>
                <li><a href="galerie.html">Galerie</a></li>
                <li><a href="ressources.html">Ressources</a></li>
              </ul>
            </div>

            <div class="footer-col">
              <h4>Nous trouver</h4>
              <ul>
                <li>Bonamoussadi, Rond-point MAETUR</li>
                <li>BP 5419 Douala, Cameroun</li>
                <li>Mer &amp; Ven · 14h30 – 17h30</li>
                <li>club.gitia@iuget.cm</li>
              </ul>
            </div>

            <div class="footer-col">
              <h4>Suivez le club</h4>
              <div class="social-row">
                <a href="adhesion.html" class="social-sq s1" aria-label="GitHub">GH</a>
                <a href="adhesion.html" class="social-sq s2" aria-label="Instagram">IG</a>
                <a href="adhesion.html" class="social-sq s3" aria-label="LinkedIn">IN</a>
                <a href="adhesion.html" class="social-sq s4" aria-label="WhatsApp">WA</a>
              </div>
            </div>
          </div>

          <div class="footer-mascot-row">
            <svg width="78" height="82" viewBox="0 0 320 340" fill="none" aria-hidden="true">
              <line x1="160" y1="54" x2="160" y2="26" stroke="#0A0A0D" stroke-width="8" stroke-linecap="round"/>
              <circle cx="160" cy="22" r="15" fill="#FFD23F" stroke="#0A0A0D" stroke-width="6"/>
              <rect x="52" y="54" width="216" height="142" rx="64" fill="#FFFFFF" stroke="#0A0A0D" stroke-width="7"/>
              <rect x="78" y="80" width="164" height="90" rx="40" fill="#12141E" stroke="#0A0A0D" stroke-width="6"/>
              <circle cx="128" cy="120" r="16" fill="#FFD23F"/>
              <circle cx="192" cy="120" r="16" fill="#FFD23F"/>
              <path d="M144 146 Q160 160 176 146" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/>
              <rect x="82" y="202" width="156" height="114" rx="52" fill="#FFFFFF" stroke="#0A0A0D" stroke-width="7"/>
              <rect x="122" y="232" width="76" height="36" rx="14" fill="#FF473E" stroke="#0A0A0D" stroke-width="5"/>
            </svg>
            <div class="footer-speech">
              <span>BOT GIT/IA DIT :</span>
              <strong>À BIENTÔT AU LABO DE L'IUGET !</strong>
            </div>
          </div>

          <div class="footer-bottom">
            <span>© 2026 Club GIT/IA · IUGET. Tous droits réservés.</span>
            <span id="mysqlStatusBadge" style="display:inline-flex;align-items:center;gap:8px">
              <span>Fait par les étudiants du pôle Web · Douala, Cameroun</span>
            </span>
          </div>
        </div>
      </footer>`;
  };

  /* ------------------------------------------------------------------------
     Jeton visiteur persistant (likes, RSVP, défi MySQL)
     ------------------------------------------------------------------------ */
  const getClientToken = () => {
    const k = 'gitia_client_token_v1';
    try {
      let tok = localStorage.getItem(k);
      if (!tok || tok.length < 12) {
        tok = 'tok_' + Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
        localStorage.setItem(k, tok);
      }
      return tok;
    } catch {
      return 'tok_guest_' + Date.now().toString(36);
    }
  };

  /* ------------------------------------------------------------------------
     Confettis Néo-Brutalistes
     ------------------------------------------------------------------------ */
  const burstConfetti = (anchorEl) => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    let layer = $('#confettiLayer');
    if (!layer) {
      layer = document.createElement('div');
      layer.id = 'confettiLayer';
      layer.className = 'confetti-layer';
      layer.setAttribute('aria-hidden', 'true');
      document.body.appendChild(layer);
    }
    let ox = window.innerWidth / 2;
    let oy = window.innerHeight * 0.42;
    if (anchorEl && typeof anchorEl.getBoundingClientRect === 'function') {
      const r = anchorEl.getBoundingClientRect();
      ox = r.left + r.width / 2;
      oy = r.top + r.height / 2;
    }
    const colors = ['#FFD23F', '#152BFF', '#FF473E', '#FFA6C9', '#FFFFFF'];
    for (let i = 0; i < 24; i++) {
      const p = document.createElement('span');
      p.className = 'confetti-piece' + (i % 3 === 0 ? ' round' : '');
      const angle = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.4;
      const dist = 70 + Math.random() * 140;
      const tx = Math.cos(angle) * dist;
      const ty = Math.sin(angle) * dist - 40;
      const rot = (Math.random() > 0.5 ? 1 : -1) * (240 + Math.random() * 480);
      const dur = 680 + Math.random() * 420;
      p.style.left = `${ox}px`;
      p.style.top = `${oy}px`;
      p.style.background = colors[i % colors.length];
      p.style.setProperty('--tx', `${tx.toFixed(0)}px`);
      p.style.setProperty('--ty', `${ty.toFixed(0)}px`);
      p.style.setProperty('--rot', `${rot.toFixed(0)}deg`);
      p.style.setProperty('--dur', `${dur.toFixed(0)}ms`);
      layer.appendChild(p);
      setTimeout(() => p.remove(), dur + 60);
    }
  };

  /* ------------------------------------------------------------------------
     Count-up animé sur les chiffres clés
     ------------------------------------------------------------------------ */
  const animateCountUp = (el, target, suffix = '') => {
    if (!el || Number.isNaN(Number(target))) return;
    const end = Number(target);
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      el.textContent = `${end}${suffix}`;
      return;
    }
    const start = Math.max(0, end - 35);
    const t0 = performance.now();
    const dur = 750;
    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = `${Math.round(start + (end - start) * eased)}${suffix}`;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  /* ------------------------------------------------------------------------
     Motion Engine (Barre scroll, Reveals, Polaroid 3D Tilt, Mascotte clic)
     ------------------------------------------------------------------------ */
  const initMotion = () => {
    // 1. Barre de progression de scroll
    if (!$('#scrollProgress')) {
      document.body.insertAdjacentHTML('afterbegin', '<div class="scroll-progress" id="scrollProgress" aria-hidden="true"></div>');
    }
    const bar = $('#scrollProgress');
    const onScroll = () => {
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docH > 0 ? Math.min(100, Math.max(0, (window.scrollY / docH) * 100)) : 0;
      if (bar) bar.style.width = `${pct.toFixed(1)}%`;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // 2. Mascotte robot interactive
    const mascot = $('#heroMascot');
    if (mascot) {
      const quips = [
        'BOT GIT/IA : Prêt pour le prochain hackathon ? 🚀',
        'BOT GIT/IA : Pense à faire un git commit propre !',
        'BOT GIT/IA : Rendez-vous au Labo GIT-02 à IUGET !',
        'BOT GIT/IA : PHP 8 + MySQL tournent à plein régime ⚡'
      ];
      let qi = 0;
      const triggerHop = () => {
        mascot.classList.remove('mascot-hop');
        void mascot.offsetWidth;
        mascot.classList.add('mascot-hop');
        burstConfetti(mascot);
        toast(quips[qi % quips.length]);
        qi += 1;
      };
      mascot.addEventListener('click', triggerHop);
      mascot.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); triggerHop(); }
      });
    }

    // 3. Polaroid 3D Tilt (desktop)
    const polaroid = $('#heroPolaroid');
    if (polaroid && window.matchMedia?.('(hover: hover) and (pointer: fine)').matches) {
      polaroid.addEventListener('mousemove', (e) => {
        const r = polaroid.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        polaroid.style.transform = `perspective(700px) rotateY(${(x * 12).toFixed(1)}deg) rotateX(${(-y * 10).toFixed(1)}deg) translateY(-4px) scale(1.02)`;
      });
      polaroid.addEventListener('mouseleave', () => {
        polaroid.style.transform = '';
      });
    }

    // 4. Révélations au scroll en cascade (jamais bloqué à opacity: 0)
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const targets = $$('.pillar-card, .step-card, .mentor-card, .lab-tile, .milestone-card, .award-card, .tier-card, .quiz-card, .challenge-card, .cobalt-strip');
    if (reduced || !('IntersectionObserver' in window)) {
      return;
    }

    const vh = window.innerHeight || 900;
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('is-visible');
          obs.unobserve(en.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });

    targets.forEach((el, idx) => {
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--reveal-delay', `${(idx % 4) * 70}ms`);
      if (rect.top < vh * 1.05) {
        el.classList.add('is-visible');
      } else {
        el.classList.add('reveal-init');
        obs.observe(el);
      }
    });
  };

  /* ------------------------------------------------------------------------
     Injection Lightbox & Toast Container partagés
     ------------------------------------------------------------------------ */
  const mountChrome = () => {
    if (!$('#lightboxModal')) {
      document.body.insertAdjacentHTML(
        'beforeend',
        `
        <div class="modal-backdrop" id="lightboxModal" role="dialog" aria-modal="true" aria-label="Visionneuse photo">
          <div class="lb-box">
            <button type="button" class="modal-close" data-close="lightboxModal" aria-label="Fermer">✕</button>
            <img id="lbImg" class="lb-img" src="" alt="" />
            <div class="lb-bar">
              <span class="lb-cap" id="lbCap"></span>
              <div style="display:flex;gap:8px">
                <button type="button" class="sq-btn" id="lbPrev" aria-label="Photo précédente">←</button>
                <button type="button" class="sq-btn yellow" id="lbNext" aria-label="Photo suivante">→</button>
              </div>
            </div>
          </div>
        </div>`
      );
    }

    if (!$('#toasts')) {
      document.body.insertAdjacentHTML('beforeend', '<div class="toasts" id="toasts" aria-live="polite"></div>');
    }

    $('#lbPrev')?.addEventListener('click', () => {
      if (!lbItems.length) return;
      lbIdx = (lbIdx - 1 + lbItems.length) % lbItems.length;
      renderLb();
    });
    $('#lbNext')?.addEventListener('click', () => {
      if (!lbItems.length) return;
      lbIdx = (lbIdx + 1) % lbItems.length;
      renderLb();
    });

    document.addEventListener('click', (e) => {
      const closeBtn = e.target.closest('[data-close]');
      if (closeBtn) closeModal(closeBtn.dataset.close);
      if (e.target.classList?.contains('modal-backdrop')) closeModal(e.target.id);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        $$('.modal-backdrop.open').forEach((m) => closeModal(m.id));
        const drop = $('#navDropdown');
        if (drop?.classList.contains('open')) {
          drop.classList.remove('open');
          $('#navDropBtn')?.setAttribute('aria-expanded', 'false');
        }
      }
      if ($('#lightboxModal')?.classList.contains('open') && lbItems.length) {
        if (e.key === 'ArrowLeft') { lbIdx = (lbIdx - 1 + lbItems.length) % lbItems.length; renderLb(); }
        if (e.key === 'ArrowRight') { lbIdx = (lbIdx + 1) % lbItems.length; renderLb(); }
      }
    });
  };

  window.GITIA = {
    $, $$, esc, KEYS, getRsvps, setRsvps, getClientToken,
    toast, download, makeICS, openModal, closeModal, openLightbox,
    burstConfetti, animateCountUp, initMotion
  };

  document.addEventListener('DOMContentLoaded', () => {
    mountNav();
    mountFooter();
    mountChrome();
    setTimeout(initMotion, 60);
  });
})();
