/* ==========================================================================
   Club GIT/IA · IUGET — Contrôleur multi-pages
   ========================================================================== */

(() => {
  'use strict';

  const D = window.GITIA_DATA;
  const G = window.GITIA;
  const { $, $$, esc, getRsvps, setRsvps, getClientToken, toast, download, makeICS, openLightbox, burstConfetti, animateCountUp, KEYS } = G;

  const CLIENT_TOKEN = getClientToken();
  const API = {
    online: false,
    rsvps: null,
    stats: { membersCount: 185, challengeCount: 19 },
    challenge: { joined: false, participants: 19 }
  };

  const apiFetch = async (url, options = {}) => {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 3500);
    try {
      const res = await fetch(url, {
        headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
        signal: ctrl.signal,
        ...options
      });
      clearTimeout(timer);
      const data = await res.json();
      return { ok: res.ok && data.ok !== false, status: res.status, data };
    } catch (err) {
      clearTimeout(timer);
      return { ok: false, status: 0, data: null };
    }
  };

  const getActiveRsvps = () => (API.online && Array.isArray(API.rsvps) ? API.rsvps : getRsvps());

  const bootstrapFromAPI = async () => {
    const r = await apiFetch(`api/bootstrap.php?token=${encodeURIComponent(CLIENT_TOKEN)}`, { method: 'GET' });
    if (!r.ok || !r.data) return;
    API.online = true;
    if (Array.isArray(r.data.projects) && r.data.projects.length) {
      D.PROJECTS = r.data.projects;
    }
    if (Array.isArray(r.data.events) && r.data.events.length) {
      D.EVENTS = r.data.events;
    }
    if (Array.isArray(r.data.userRsvps)) {
      API.rsvps = r.data.userRsvps;
      setRsvps(r.data.userRsvps);
    }
    if (r.data.stats) API.stats = r.data.stats;
    if (r.data.challenge) API.challenge = r.data.challenge;

    const badge = $('#mysqlStatusBadge');
    if (badge) {
      badge.innerHTML = `<span class="mysql-live-badge"><span class="live-dot"></span>PHP 8 + MYSQL LIVE</span>`;
    }
    const heroCnt = $('#heroMembersCount');
    if (heroCnt && API.stats.membersCount) {
      animateCountUp(heroCnt, API.stats.membersCount, '+');
    }
  };

  /* ------------------------------------------------------------------------
     Composants réutilisables
     ------------------------------------------------------------------------ */
  const poleCardHTML = (p, showLevel = false) => `
    <article class="pole-card ${p.theme}">
      <div>
        <div class="pole-num">${p.num}</div>
        <span class="pole-sub">${esc(p.sub)}${showLevel ? ` · ${esc(p.level)}` : ''}</span>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.desc)}</p>
        <div class="pole-pills">${p.tags.map((t) => `<span class="pill-tag">${esc(t)}</span>`).join('')}</div>
        <a href="pole.html?id=${encodeURIComponent(p.id)}" class="btn ${p.btnCls} btn-sm">Voir le programme →</a>
      </div>
      <div class="pole-photo"><img src="${p.image}" alt="${esc(p.alt)}" /></div>
    </article>`;

  const projectCardHTML = (p) => `
    <a href="projet.html?id=${encodeURIComponent(p.id)}" class="project-card">
      <div class="project-photo-wrap">
        ${p.isCustom ? '<span class="proj-new-badge">NOUVEAU</span>' : ''}
        <div class="project-photo"><img src="${p.image}" alt="${esc(p.alt)}" /></div>
        <div class="project-bubble ${p.bubbleCls}">${esc(p.bubble)}</div>
      </div>
      <div class="project-body">
        <h3>${esc(p.title)}</h3>
        <div class="project-meta">${esc(p.meta)}</div>
        <div class="project-footer-row">
          <div class="project-tags" style="margin-top:0">${p.stack.map((t) => `<span class="pill-tag">${esc(t)}</span>`).join('')}</div>
          <button type="button" class="like-btn ${p.liked ? 'liked' : ''}" data-like="${esc(p.id)}" aria-label="Aimer ${esc(p.title)}" aria-pressed="${p.liked ? 'true' : 'false'}">
            <span>${p.liked ? '♥' : '♡'}</span><span class="like-num">${Number(p.likes || 0)}</span>
          </button>
        </div>
      </div>
    </a>`;

  const bindLikeButtons = (root) => {
    $$('[data-like]', root).forEach((btn) => btn.addEventListener('click', async (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      const slug = btn.dataset.like;
      const proj = D.PROJECTS.find((x) => x.id === slug);
      if (!proj) return;

      btn.classList.remove('pop');
      void btn.offsetWidth;
      btn.classList.add('pop');

      if (API.online) {
        const res = await apiFetch('api/like.php', {
          method: 'POST',
          body: JSON.stringify({ slug, token: CLIENT_TOKEN })
        });
        if (res.ok && res.data) {
          proj.liked = Boolean(res.data.liked);
          proj.likes = Number(res.data.likes);
        } else {
          toast('Impossible d’enregistrer le vote pour le moment.');
          return;
        }
      } else {
        proj.liked = !proj.liked;
        proj.likes = Math.max(0, Number(proj.likes || 0) + (proj.liked ? 1 : -1));
      }

      btn.classList.toggle('liked', proj.liked);
      btn.setAttribute('aria-pressed', String(proj.liked));
      btn.innerHTML = `<span>${proj.liked ? '♥' : '♡'}</span><span class="like-num">${proj.likes}</span>`;
      if (proj.liked) burstConfetti(btn);
    }));
  };

  const eventCardHTML = (e, rsvps) => {
    const reg = rsvps.includes(e.id);
    const left = API.online
      ? Math.max(0, e.spotsTotal - e.spotsTaken)
      : Math.max(0, e.spotsTotal - e.spotsTaken - (reg ? 1 : 0));
    return `
      <article class="event-card">
        <div class="event-top">
          <div class="event-date"><strong>${e.day}</strong><span>${e.month}</span></div>
          <span class="pill-tag">${esc(e.cat)}</span>
        </div>
        <h3>${esc(e.title)}</h3>
        <p>${esc(e.summary)}</p>
        <div class="event-info">
          <span>${esc(e.where)}</span>
          <strong>${left} places restantes</strong>
        </div>
        <div class="event-actions">
          <button type="button" class="btn ${reg ? 'btn-done' : 'btn-yellow'} btn-sm" data-rsvp="${e.id}">
            ${reg ? '✓ Inscrit (annuler)' : 'Réserver'}
          </button>
          <button type="button" class="sq-btn" style="width:40px;height:40px;font-size:0.75rem" data-ics="${e.id}" title="Exporter (.ics)" aria-label="Exporter ${esc(e.title)}">.ICS</button>
        </div>
      </article>`;
  };

  const bindEventButtons = (root, rerender) => {
    $$('[data-rsvp]', root).forEach((b) => b.addEventListener('click', async () => {
      const e = D.EVENTS.find((x) => x.id === b.dataset.rsvp);
      if (!e) return;

      if (API.online) {
        let memberName = '';
        let memberEmail = '';
        try {
          const saved = JSON.parse(localStorage.getItem(KEYS.member) || 'null');
          if (saved) { memberName = saved.name || ''; memberEmail = saved.email || ''; }
        } catch { /* ignore */ }

        const res = await apiFetch('api/rsvp.php', {
          method: 'POST',
          body: JSON.stringify({ event_id: e.id, token: CLIENT_TOKEN, name: memberName, email: memberEmail })
        });
        if (!res.ok || !res.data) {
          toast(res.data?.error || 'Erreur lors de la réservation.');
          return;
        }
        e.spotsTaken = Number(res.data.spotsTaken);
        const cur = getActiveRsvps();
        API.rsvps = res.data.registered
          ? [...new Set([...cur, e.id])]
          : cur.filter((x) => x !== e.id);
        setRsvps(API.rsvps);
        toast(res.data.registered ? `Place réservée (MySQL) : ${e.title}` : `Inscription annulée : ${e.title}`);
        if (res.data.registered) burstConfetti(b);
      } else {
        const cur = getRsvps();
        if (cur.includes(e.id)) {
          setRsvps(cur.filter((x) => x !== e.id));
          toast(`Inscription annulée : ${e.title}`);
        } else {
          setRsvps([...cur, e.id]);
          toast(`Place réservée : ${e.title}`);
          burstConfetti(b);
        }
      }
      rerender();
    }));

    $$('[data-ics]', root).forEach((b) => b.addEventListener('click', () => {
      const e = D.EVENTS.find((x) => x.id === b.dataset.ics);
      if (!e) return;
      download(`${e.id}.ics`, makeICS(e), 'text/calendar;charset=utf-8');
      toast('Fichier agenda (.ics) téléchargé.');
    }));
  };

  const mentorCardHTML = (m) => `
    <article class="mentor-card">
      <div class="mentor-avatar-box ${m.tone}">
        ${esc(m.init)}
        <span class="mentor-ribbon ${m.rib}">${esc(m.tag)}</span>
      </div>
      <h3>${esc(m.name)}</h3>
      <span>${esc(m.role)}</span>
    </article>`;

  const resourceCardHTML = (r) => `
    <article class="res-card">
      <div>
        <span class="pill-tag">${esc(r.level)} · ${esc(r.pole)}</span>
        <h3>${esc(r.title)}</h3>
        <p>${esc(r.desc)}</p>
      </div>
      <button type="button" class="btn btn-yellow btn-sm" data-dl="${r.id}">↓ MD</button>
    </article>`;

  const bindResourceDownloads = (root) => {
    $$('[data-dl]', root).forEach((b) => b.addEventListener('click', () => {
      const r = D.RESOURCES.find((x) => x.id === b.dataset.dl);
      if (!r) return;
      download(r.file, r.body);
      toast(`Téléchargé : ${r.file}`);
    }));
  };

  const initJoinForm = (formId, doneId, ids) => {
    const form = $('#' + formId);
    const done = $('#' + doneId);
    if (!form || !done) return;

    const params = new URLSearchParams(window.location.search);
    const prePole = params.get('pole');
    if (prePole) {
      const sel = $('#' + ids.pole);
      if (sel) {
        const match = Array.from(sel.options).find((o) => o.value.toLowerCase().includes(prePole.toLowerCase()));
        if (match) sel.value = match.value;
      }
    }

    const poleTheme = (pole = '') => {
      const p = String(pole).toLowerCase();
      if (p.includes('ia') || p.includes('data')) {
        return { cls: 'mc-theme-ia', accent: '#FF473E', ink: '#FFFFFF', short: 'IA & DATA' };
      }
      if (p.includes('tél') || p.includes('tel') || p.includes('cyber') || p.includes('réseau')) {
        return { cls: 'mc-theme-telecom', accent: '#FFA6C9', ink: '#0A0A0D', short: 'TÉLÉCOMS & CYBER' };
      }
      if (p.includes('iot') || p.includes('embarq')) {
        return { cls: 'mc-theme-iot', accent: '#52E5A8', ink: '#0A0A0D', short: 'IOT & EMBARQUÉ' };
      }
      return { cls: 'mc-theme-web', accent: '#FFD23F', ink: '#0A0A0D', short: 'WEB & MOBILE' };
    };

    const getInitials = (name = '') => {
      const parts = String(name).trim().split(/\s+/).filter(Boolean);
      if (!parts.length) return 'GI';
      if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    };

    const verifyUrlForMember = (id) => {
      const base = (window.location.protocol.startsWith('http') && window.location.hostname === 'clubinfo-iuget.cm')
        ? 'https://clubinfo-iuget.cm/adhesion.html'
        : 'https://clubinfo-iuget.cm/adhesion.html';
      return `${base}?verify=${encodeURIComponent(id)}#verifyBadge`;
    };

    const drawQRCodeToCanvas = (ctx, text, x, y, size) => {
      const pad = Math.max(6, Math.round(size * 0.08));
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(x, y, size, size);
      if (typeof window.qrcode === 'function') {
        const qr = window.qrcode(0, 'M');
        qr.addData(text);
        qr.make();
        const count = qr.getModuleCount();
        const cell = (size - pad * 2) / count;
        ctx.fillStyle = '#0A0A0D';
        for (let r = 0; r < count; r++) {
          for (let c = 0; c < count; c++) {
            if (qr.isDark(r, c)) {
              ctx.fillRect(
                x + pad + Math.floor(c * cell),
                y + pad + Math.floor(r * cell),
                Math.ceil(cell),
                Math.ceil(cell)
              );
            }
          }
        }
        return true;
      }
      ctx.fillStyle = '#0A0A0D';
      ctx.font = 'bold 12px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('QR', x + size / 2, y + size / 2 + 4);
      ctx.textAlign = 'left';
      return false;
    };

    const loadImageSafe = (src) => new Promise((resolve) => {
      if (!src) return resolve(null);
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });

    const roundRectPath = (ctx, x, y, w, h, r) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    };

    const downloadMemberCardPNG = async (m) => {
      const W = 1100;
      const H = 680;
      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');
      const th = poleTheme(m.pole);
      const isValidated = m.status === 'validated';
      const qrUrl = verifyUrlForMember(m.id);

      // Ombre portée néo-brutaliste
      ctx.fillStyle = '#0A0A0D';
      roundRectPath(ctx, 20, 22, W - 36, H - 36, 38);
      ctx.fill();

      // Fond principal Cobalt + motif points
      ctx.save();
      roundRectPath(ctx, 6, 6, W - 36, H - 36, 38);
      ctx.clip();

      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, '#1B34FF');
      grad.addColorStop(1, '#0E1FBE');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      for (let py = 128; py < H - 80; py += 26) {
        for (let px = 34; px < W - 40; px += 26) {
          ctx.beginPath();
          ctx.arc(px, py, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Bandeau supérieur aux couleurs du pôle
      ctx.fillStyle = th.accent;
      ctx.fillRect(0, 0, W, 118);
      ctx.fillStyle = '#0A0A0D';
      ctx.fillRect(0, 116, W, 8);

      // Logo IUGET dans cartouche blanc
      const logoImg = await loadImageSafe('assets/images/iuget_logo.png');
      ctx.fillStyle = '#FFFFFF';
      roundRectPath(ctx, 40, 22, 110, 74, 16);
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#0A0A0D';
      ctx.stroke();
      if (logoImg) {
        const ratio = Math.min(92 / logoImg.width, 58 / logoImg.height);
        const lw = logoImg.width * ratio;
        const lh = logoImg.height * ratio;
        ctx.drawImage(logoImg, 40 + (110 - lw) / 2, 22 + (74 - lh) / 2, lw, lh);
      } else {
        ctx.fillStyle = '#152BFF';
        ctx.font = 'bold 26px sans-serif';
        ctx.fillText('IUGET', 56, 68);
      }

      // Titre club
      ctx.fillStyle = th.ink;
      ctx.font = 'bold 34px sans-serif';
      ctx.fillText('CLUB GIT/IA · IUGET', 172, 58);
      ctx.font = 'bold 18px monospace';
      ctx.globalAlpha = 0.85;
      ctx.fillText('CARTE OFFICIELLE DE MEMBRE', 172, 88);
      ctx.globalAlpha = 1;

      // Badge matricule
      ctx.fillStyle = '#0A0A0D';
      roundRectPath(ctx, W - 266, 30, 212, 56, 28);
      ctx.fill();
      ctx.fillStyle = '#FFD23F';
      ctx.font = 'bold 28px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(m.id, W - 160, 68);
      ctx.textAlign = 'left';

      // Avatar carré (photo si disponible, sinon initiales)
      const ax = 44, ay = 166, as = 186;
      ctx.fillStyle = '#0A0A0D';
      roundRectPath(ctx, ax + 6, ay + 8, as, as, 28);
      ctx.fill();
      ctx.save();
      roundRectPath(ctx, ax, ay, as, as, 28);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.clip();
      const photoImg = m.photo ? await loadImageSafe(m.photo) : null;
      if (photoImg) {
        const s = Math.max(as / photoImg.width, as / photoImg.height);
        const dw = photoImg.width * s;
        const dh = photoImg.height * s;
        ctx.drawImage(photoImg, ax + (as - dw) / 2, ay + (as - dh) / 2, dw, dh);
      } else {
        ctx.fillStyle = '#152BFF';
        ctx.font = 'bold 74px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(getInitials(m.name), ax + as / 2, ay + as / 2 + 26);
        ctx.textAlign = 'left';
      }
      ctx.restore();
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#0A0A0D';
      roundRectPath(ctx, ax, ay, as, as, 28);
      ctx.stroke();

      // Pastille statut
      const statusText = isValidated ? '✓ MEMBRE VALIDÉ' : '⏳ CARTE PROVISOIRE';
      ctx.fillStyle = isValidated ? '#DFFAE8' : '#FFF4C2';
      roundRectPath(ctx, 266, 170, isValidated ? 248 : 292, 42, 21);
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#0A0A0D';
      ctx.stroke();
      ctx.fillStyle = isValidated ? '#0B5E2E' : '#5C4300';
      ctx.font = 'bold 19px monospace';
      ctx.fillText(statusText, 288, 198);

      // Puce dorée vectorielle
      const cx = W - 150, cy = 172;
      ctx.fillStyle = '#FFD23F';
      roundRectPath(ctx, cx, cy, 86, 64, 14);
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#0A0A0D';
      ctx.stroke();
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx + 28, cy); ctx.lineTo(cx + 28, cy + 64);
      ctx.moveTo(cx + 58, cy); ctx.lineTo(cx + 58, cy + 64);
      ctx.moveTo(cx, cy + 22); ctx.lineTo(cx + 86, cy + 22);
      ctx.moveTo(cx, cy + 42); ctx.lineTo(cx + 86, cy + 42);
      ctx.stroke();

      // Nom complet & pôle
      ctx.fillStyle = '#0A0A0D';
      ctx.font = 'bold 48px sans-serif';
      ctx.fillText(String(m.name || '').toUpperCase().slice(0, 22), 268, 276);
      ctx.fillStyle = '#FFD23F';
      ctx.fillText(String(m.name || '').toUpperCase().slice(0, 22), 264, 272);

      // Badge pôle
      const poleLabel = `PÔLE ${th.short}`;
      ctx.font = 'bold 21px monospace';
      const pw = ctx.measureText(poleLabel).width + 44;
      ctx.fillStyle = th.accent;
      roundRectPath(ctx, 266, 298, pw, 48, 24);
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#0A0A0D';
      ctx.stroke();
      ctx.fillStyle = th.ink;
      ctx.fillText(poleLabel, 288, 329);

      // Ligne pointillée
      ctx.strokeStyle = 'rgba(255,255,255,0.38)';
      ctx.lineWidth = 4;
      ctx.setLineDash([14, 12]);
      ctx.beginPath();
      ctx.moveTo(44, 404);
      ctx.lineTo(790, 404);
      ctx.stroke();
      ctx.setLineDash([]);

      // Métadonnées
      const drawMeta = (label, value, x, y) => {
        ctx.fillStyle = '#FFA6C9';
        ctx.font = 'bold 19px monospace';
        ctx.fillText(label, x, y);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 28px sans-serif';
        ctx.fillText(String(value || '—').slice(0, 18), x, y + 40);
      };
      drawMeta('CAMPUS', m.campus, 44, 456);
      drawMeta('FILIÈRE', m.level, 310, 456);
      drawMeta('SAISON', '2026–2027', 580, 456);

      // Vrai QR code scannable en bas à droite
      const qx = 824, qy = 358, qs = 212;
      ctx.fillStyle = '#0A0A0D';
      roundRectPath(ctx, qx + 5, qy + 6, qs, qs + 34, 20);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      roundRectPath(ctx, qx, qy, qs, qs + 34, 20);
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#0A0A0D';
      ctx.stroke();
      drawQRCodeToCanvas(ctx, qrUrl, qx + 12, qy + 10, qs - 24);
      ctx.fillStyle = '#0A0A0D';
      ctx.font = 'bold 14px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('SCANNER POUR VÉRIFIER', qx + qs / 2, qy + qs + 20);
      ctx.textAlign = 'left';

      // Pied sombre
      ctx.fillStyle = 'rgba(10,10,13,0.42)';
      ctx.fillRect(0, H - 90, W, 90);
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.font = 'bold 19px monospace';
      ctx.fillText('CLUBINFO-IUGET.CM · DOUALA, CAMEROUN', 44, H - 50);

      ctx.restore();

      // Contour global noir net
      ctx.lineWidth = 10;
      ctx.strokeStyle = '#0A0A0D';
      roundRectPath(ctx, 6, 6, W - 36, H - 36, 38);
      ctx.stroke();

      const url = canvas.toDataURL('image/png');
      const fname = `carte-membre-${String(m.id || 'gitia').toLowerCase().replace(/[^a-z0-9-]/g, '')}.png`;
      const a = Object.assign(document.createElement('a'), { href: url, download: fname });
      document.body.appendChild(a);
      a.click();
      a.remove();
      toast(`Carte HD téléchargée : ${fname}`);
    };

    const resizePhotoSquare = (file) => new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('read_error'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('img_error'));
        img.onload = () => {
          const c = document.createElement('canvas');
          c.width = 240;
          c.height = 240;
          const ctx = c.getContext('2d');
          const s = Math.max(240 / img.width, 240 / img.height);
          const dw = img.width * s;
          const dh = img.height * s;
          ctx.drawImage(img, (240 - dw) / 2, (240 - dh) / 2, dw, dh);
          resolve(c.toDataURL('image/jpeg', 0.86));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });

    const renderPass = (m, skipSync = false) => {
      const th = poleTheme(m.pole);
      const isValidated = m.status === 'validated';
      const verifyUrl = verifyUrlForMember(m.id);
      form.style.display = 'none';
      done.style.display = 'block';
      done.innerHTML = `
        <div class="mc-stage" id="${doneId}_stage">
          <div class="mc-card ${th.cls}" id="${doneId}_card" role="button" tabindex="0" aria-label="Carte de membre de ${esc(m.name)} — cliquer pour retourner">
            <div class="mc-face mc-front">
              <div class="mc-sheen" aria-hidden="true"></div>
              <div class="mc-band">
                <div class="mc-brand">
                  <span class="mc-logo-pill"><img src="assets/images/iuget_logo.png" alt="IUGET" /></span>
                  <div class="mc-club-title">CLUB GIT/IA<small>IUGET · DOUALA</small></div>
                </div>
                <span class="mc-id-badge">${esc(m.id)}</span>
              </div>

              <div class="mc-body">
                <div class="mc-avatar">
                  ${m.photo ? `<img src="${m.photo}" alt="Photo de ${esc(m.name)}" />` : esc(getInitials(m.name))}
                </div>
                <div class="mc-info">
                  <span class="mc-status ${isValidated ? 'ok' : ''}">${isValidated ? '✓ MEMBRE VALIDÉ' : '⏳ PROVISOIRE'}</span>
                  <div class="mc-name">${esc(m.name)}</div>
                  <span class="mc-pole-pill">PÔLE ${esc(th.short)}</span>
                </div>
                <svg class="mc-chip" viewBox="0 0 44 32" fill="none" aria-hidden="true">
                  <rect x="2" y="2" width="40" height="28" rx="6" fill="#FFD23F" stroke="#0A0A0D" stroke-width="2.5"/>
                  <line x1="15" y1="2" x2="15" y2="30" stroke="#0A0A0D" stroke-width="2"/>
                  <line x1="29" y1="2" x2="29" y2="30" stroke="#0A0A0D" stroke-width="2"/>
                  <line x1="2" y1="11" x2="42" y2="11" stroke="#0A0A0D" stroke-width="2"/>
                  <line x1="2" y1="21" x2="42" y2="21" stroke="#0A0A0D" stroke-width="2"/>
                </svg>
              </div>

              <div>
                <div class="mc-foot">
                  <div class="mc-meta"><span>Campus</span><strong>${esc(m.campus)}</strong></div>
                  <div class="mc-meta"><span>Filière</span><strong>${esc(m.level)}</strong></div>
                  <div class="mc-meta"><span>Saison</span><strong>2026–2027</strong></div>
                </div>
                <div class="mc-bottom-note">
                  <span>CLUBINFO-IUGET.CM</span>
                  <span>DOUALA · CAMEROUN</span>
                </div>
              </div>
            </div>

            <div class="mc-face mc-back">
              <div class="mc-magstripe">
                <span>ACCÈS LABO GIT-02</span>
                <span>IUGET</span>
              </div>
              <div class="mc-back-body">
                <div class="mc-qr-box">
                  <canvas class="mc-qr-canvas" id="${doneId}_qr" width="160" height="160" aria-label="QR code de vérification ${esc(m.id)}"></canvas>
                  <span class="mc-qr-cap">SCANNER</span>
                </div>
                <div class="mc-back-text">
                  <div><strong>PERMANENCES LABO</strong><br />Mer &amp; Ven · 14h30 – 17h30</div>
                  <div><strong>VÉRIFICATION LIVE</strong><br />clubinfo-iuget.cm</div>
                  <div class="mc-sign">Bureau Exécutif GIT/IA · Saison 2026–2027</div>
                </div>
              </div>
              <div class="mc-barcode-row">
                <div class="mc-barcode" aria-hidden="true"></div>
                <code>${esc(m.id)}</code>
              </div>
            </div>
          </div>
        </div>
        <p class="mc-hint">Cliquez sur la carte pour voir le verso et le QR code scannable</p>
        <input type="file" accept="image/*" id="${doneId}_photo_input" class="sr-only" />
        <div class="mc-actions">
          <button type="button" class="btn btn-yellow btn-sm" id="${doneId}_png">↓ PNG HD</button>
          <button type="button" class="btn btn-white btn-sm" id="${doneId}_flip">↻ Retourner</button>
          <button type="button" class="btn btn-pink btn-sm" id="${doneId}_photo">${m.photo ? '📷 Changer photo' : '📷 Photo'}</button>
          <button type="button" class="btn btn-white btn-sm" id="${doneId}_copy">📋 Copier lien</button>
          <button type="button" class="btn btn-white btn-sm" id="${doneId}_edit">✎ Modifier</button>
        </div>`;

      const qrCanvas = $('#' + doneId + '_qr');
      if (qrCanvas) {
        const qctx = qrCanvas.getContext('2d');
        drawQRCodeToCanvas(qctx, verifyUrl, 0, 0, qrCanvas.width);
      }

      const card = $('#' + doneId + '_card');
      const stage = $('#' + doneId + '_stage');
      const toggleFlip = () => card.classList.toggle('is-flipped');
      card.addEventListener('click', toggleFlip);
      card.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); toggleFlip(); }
      });

      if (window.matchMedia?.('(hover: hover) and (pointer: fine)').matches) {
        stage.addEventListener('mousemove', (ev) => {
          const r = stage.getBoundingClientRect();
          const px = ((ev.clientX - r.left) / r.width) * 100;
          const py = ((ev.clientY - r.top) / r.height) * 100;
          const sheen = $('.mc-sheen', stage);
          if (sheen) {
            sheen.style.setProperty('--mx', `${px.toFixed(1)}%`);
            sheen.style.setProperty('--my', `${py.toFixed(1)}%`);
          }
        });
      }

      $('#' + doneId + '_flip').addEventListener('click', toggleFlip);
      $('#' + doneId + '_png').addEventListener('click', () => downloadMemberCardPNG(m));
      $('#' + doneId + '_copy').addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(verifyUrl);
          toast('Lien de vérification copié !');
        } catch {
          toast(verifyUrl);
        }
      });

      const photoInput = $('#' + doneId + '_photo_input');
      $('#' + doneId + '_photo').addEventListener('click', () => photoInput.click());
      photoInput.addEventListener('change', async () => {
        const file = photoInput.files?.[0];
        if (!file) return;
        try {
          m.photo = await resizePhotoSquare(file);
          localStorage.setItem(KEYS.member, JSON.stringify(m));
          renderPass(m, true);
          burstConfetti(done);
          toast('Photo ajoutée à votre carte de membre !');
        } catch {
          toast('Impossible de lire cette image.');
        }
      });

      $('#' + doneId + '_edit').addEventListener('click', () => {
        form.style.display = 'flex';
        done.style.display = 'none';
        localStorage.removeItem(KEYS.member);
      });

      // Rafraîchit automatiquement le statut réel depuis MySQL
      if (!skipSync && API.online && m.id && /^GIT-\d{4,6}$/.test(m.id)) {
        apiFetch(`api/members.php?code=${encodeURIComponent(m.id)}`, { method: 'GET' }).then((res) => {
          if (res.ok && res.data?.found && res.data.member?.status && res.data.member.status !== m.status) {
            m.status = res.data.member.status;
            localStorage.setItem(KEYS.member, JSON.stringify(m));
            renderPass(m, true);
          }
        });
      }
    };

    const saved = localStorage.getItem(KEYS.member);
    if (saved) {
      try { renderPass(JSON.parse(saved)); } catch { /* ignore */ }
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const v = (id) => (id ? ($('#' + id)?.value.trim() || '') : '');
      const payload = {
        name: v(ids.name),
        phone: v(ids.phone),
        email: v(ids.email),
        campus: v(ids.campus),
        level: v(ids.level),
        pole: v(ids.pole),
        note: v(ids.note)
      };
      if (!payload.name || !payload.phone || !payload.email || !payload.level) {
        toast('Merci de remplir tous les champs obligatoires (*).');
        return;
      }

      let m = { ...payload, id: `GIT-${Math.floor(1000 + Math.random() * 9000)}` };
      if (API.online) {
        const res = await apiFetch('api/members.php', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        if (!res.ok || !res.data?.member) {
          toast(res.data?.error || 'Impossible d’enregistrer l’adhésion.');
          return;
        }
        m = res.data.member;
        if (res.data.membersCount) {
          API.stats.membersCount = res.data.membersCount;
          const heroCnt = $('#heroMembersCount');
          if (heroCnt) animateCountUp(heroCnt, res.data.membersCount, '+');
        }
        toast(`Carte ${m.id} enregistrée dans MySQL !`);
      } else {
        toast('Carte de membre GIT/IA générée !');
      }

      localStorage.setItem(KEYS.member, JSON.stringify(m));
      renderPass(m);
      burstConfetti(done);
    });
  };

  /* ------------------------------------------------------------------------
     Initialiseur : ACCUEIL (index.html)
     ------------------------------------------------------------------------ */
  const initHome = () => {
    const track = $('#polesTrack');
    track.innerHTML = D.POLES.map((p) => poleCardHTML(p)).join('');

    const updateBar = () => {
      const max = track.scrollWidth - track.clientWidth;
      const pct = max > 0 ? 25 + (track.scrollLeft / max) * 75 : 100;
      $('#polesBar').style.width = `${Math.min(100, pct)}%`;
    };
    track.addEventListener('scroll', updateBar, { passive: true });
    updateBar();
    $('#polePrev').addEventListener('click', () => track.scrollBy({ left: -540, behavior: 'smooth' }));
    $('#poleNext').addEventListener('click', () => track.scrollBy({ left: 540, behavior: 'smooth' }));

    let projFilter = 'all';
    const renderProjects = () => {
      const list = projFilter === 'all' ? D.PROJECTS.slice(0, 4) : D.PROJECTS.filter((p) => p.cat === projFilter);
      const grid = $('#projectsGrid');
      grid.innerHTML = list.map(projectCardHTML).join('');
      bindLikeButtons(grid);
    };
    renderProjects();
    $$('#projectFilters .filter-pill').forEach((b) => b.addEventListener('click', () => {
      $$('#projectFilters .filter-pill').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      projFilter = b.dataset.filter;
      renderProjects();
    }));

    const renderHomeEvents = () => {
      const grid = $('#homeEventsGrid');
      const rsvps = getActiveRsvps();
      grid.innerHTML = D.EVENTS.slice(0, 3).map((e) => eventCardHTML(e, rsvps)).join('');
      bindEventButtons(grid, renderHomeEvents);
    };
    renderHomeEvents();

    const homeGal = D.GALLERY.slice(0, 5);
    $('#labGallery').innerHTML = homeGal.map((g, i) => `
      <figure class="lab-tile ${g.tall ? 'tall' : ''}" tabindex="0" role="button" data-gi="${i}">
        <img src="${g.src}" alt="${esc(g.cap)}" />
      </figure>`).join('');
    $$('[data-gi]', $('#labGallery')).forEach((el) => el.addEventListener('click', () => openLightbox(homeGal, Number(el.dataset.gi))));

    $('#mentorsGrid').innerHTML = D.MENTORS.slice(0, 4).map(mentorCardHTML).join('');

    let tIdx = 0;
    const renderTesti = () => {
      const t = D.TESTIS[tIdx];
      $('#testiStage').innerHTML = `
        <article class="testi-card">
          <div>
            <div class="testi-qmark">“</div>
            <p class="testi-quote">${esc(t.quote)}</p>
            <div class="testi-author">
              <span class="testi-avatar">${esc(t.init)}</span>
              <div><strong>${esc(t.name)}</strong><div style="font-size:0.86rem;color:var(--ink-2)">${esc(t.role)}</div></div>
            </div>
          </div>
          <div class="testi-photo"><img src="${t.image}" alt="" /></div>
        </article>`;
      $('#testiDots').innerHTML = D.TESTIS.map((_, i) => `<button type="button" class="t-dot ${i === tIdx ? 'active' : ''}" data-ti="${i}" aria-label="Témoignage ${i + 1}"></button>`).join('');
      $$('[data-ti]').forEach((d) => d.addEventListener('click', () => { tIdx = Number(d.dataset.ti); renderTesti(); }));
    };
    renderTesti();
    $('#testiPrev').addEventListener('click', () => { tIdx = (tIdx - 1 + D.TESTIS.length) % D.TESTIS.length; renderTesti(); });
    $('#testiNext').addEventListener('click', () => { tIdx = (tIdx + 1) % D.TESTIS.length; renderTesti(); });

    $('#faqList').innerHTML = D.FAQS.slice(0, 4).map((f, i) => `
      <div class="faq-item ${i === 0 ? 'open' : ''}">
        <button type="button" class="faq-trigger" aria-expanded="${i === 0}">
          <span>${esc(f.q)}</span>
          <span class="faq-plus">${i === 0 ? '−' : '+'}</span>
        </button>
        <div class="faq-body"><div><p>${esc(f.a)}</p></div></div>
      </div>`).join('');
    $$('.faq-trigger').forEach((b) => b.addEventListener('click', () => {
      const item = b.parentElement;
      const was = item.classList.contains('open');
      $$('.faq-item').forEach((el) => {
        el.classList.remove('open');
        $('.faq-trigger', el).setAttribute('aria-expanded', 'false');
        $('.faq-plus', el).textContent = '+';
      });
      if (!was) {
        item.classList.add('open');
        b.setAttribute('aria-expanded', 'true');
        $('.faq-plus', item).textContent = '−';
      }
    }));

    initJoinForm('joinForm', 'joinDone', {
      name: 'jName', phone: 'jPhone', email: 'jEmail', campus: 'jCampus', level: 'jLevel', pole: 'jPole'
    });
  };

  /* ------------------------------------------------------------------------
     Initialiseur : À PROPOS (apropos.html)
     ------------------------------------------------------------------------ */
  const initApropos = () => {
    $('#milestonesGrid').innerHTML = D.MILESTONES.map((m) => `
      <article class="milestone-card">
        <span class="milestone-year ${m.bg}">${esc(m.year)}</span>
        <h3>${esc(m.title)}</h3>
        <p>${esc(m.desc)}</p>
      </article>`).join('');

    $('#bureauGrid').innerHTML = D.MENTORS.map(mentorCardHTML).join('');

    $('#awardsGrid').innerHTML = D.AWARDS.map((a) => `
      <article class="award-card">
        <span class="award-badge ${a.badge}">${esc(a.rank)}</span>
        <h3>${esc(a.title)}</h3>
        <p>${esc(a.desc)}</p>
        <span class="pill-tag">SAISON ${esc(a.year)}</span>
      </article>`).join('');
  };

  /* ------------------------------------------------------------------------
     Initialiseur : NOS PÔLES (poles.html)
     ------------------------------------------------------------------------ */
  const initPolesPage = () => {
    let level = 'all';
    let domain = 'all';

    const render = () => {
      const list = D.POLES.filter((p) => (level === 'all' || p.level === level) && (domain === 'all' || p.domain === domain));
      $('#polesOverviewGrid').innerHTML = list.length
        ? list.map((p) => poleCardHTML(p, true)).join('')
        : `<div class="helper-strip" style="grid-column:1/-1;margin-top:0"><div><h3>AUCUN PÔLE POUR CE FILTRE</h3><p>Essayez de réinitialiser le niveau ou le domaine.</p></div></div>`;
    };
    render();

    $$('#poleLevelFilters .filter-pill').forEach((b) => b.addEventListener('click', () => {
      $$('#poleLevelFilters .filter-pill').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      level = b.dataset.level;
      render();
    }));
    $$('#poleDomainFilters .filter-pill').forEach((b) => b.addEventListener('click', () => {
      $$('#poleDomainFilters .filter-pill').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      domain = b.dataset.domain;
      render();
    }));

    /* Quiz interactif "Quel pôle est fait pour moi ?" */
    const quizBox = $('#poleQuizCard');
    if (quizBox) {
      const QUESTIONS = [
        {
          q: '1/3 · Qu’est-ce qui t’attire le plus au labo ?',
          opts: [
            { pole: 'web', title: 'DESIGN & APPLICATIONS', desc: 'Créer des sites et apps mobiles rapides et beaux.' },
            { pole: 'ia', title: 'INTELLIGENCE & DONNÉES', desc: 'Apprendre à une machine à reconnaître ou prédire.' },
            { pole: 'telecom', title: 'RÉSEAUX & SÉCURITÉ', desc: 'Comprendre internet, la fibre et les challenges CTF.' },
            { pole: 'iot', title: 'ROBOTS & ÉLECTRONIQUE', desc: 'Souder des capteurs, drones et objets connectés.' }
          ]
        },
        {
          q: '2/3 · Quel outil as-tu le plus envie de maîtriser ?',
          opts: [
            { pole: 'web', title: 'REACT & FLUTTER', desc: 'Interfaces interactives et APIs modernes.' },
            { pole: 'ia', title: 'PYTHON & PYTORCH', desc: 'Notebooks, datasets et modèles de vision.' },
            { pole: 'telecom', title: 'CISCO & WIRESHARK', desc: 'Routeurs, VLANs, Linux et forensic réseau.' },
            { pole: 'iot', title: 'ESP32 & MQTT', desc: 'Microcontrôleurs, énergie solaire et télémétrie.' }
          ]
        },
        {
          q: '3/3 · Ton projet de rêve pour l’IUGET ?',
          opts: [
            { pole: 'web', title: 'PORTAIL ÉTUDIANT', desc: 'Une app utilisée par tout le campus chaque jour.' },
            { pole: 'ia', title: 'DIAGNOSTIC IA', desc: 'Un outil intelligent qui aide les producteurs locaux.' },
            { pole: 'telecom', title: 'ARÈNE CYBERSÉCURITÉ', desc: 'Défendre le réseau du labo et gagner des CTF.' },
            { pole: 'iot', title: 'STATION CONNECTÉE', desc: 'Un prototype solaire autonome sur le toit du campus.' }
          ]
        }
      ];

      let step = 0;
      const scores = { web: 0, ia: 0, telecom: 0, iot: 0 };

      const renderQuiz = () => {
        if (step < QUESTIONS.length) {
          const cur = QUESTIONS[step];
          quizBox.innerHTML = `
            <div class="quiz-top">
              <div>
                <span class="pill-tag" style="background:var(--yellow)">QUIZ EXPRESS · 30 SEC</span>
                <h2 class="quiz-title" style="margin-top:10px">QUEL PÔLE EST <span class="text-cobalt">FAIT POUR TOI ?</span></h2>
              </div>
              <span class="pill-tag">ÉTAPE ${step + 1} / ${QUESTIONS.length}</span>
            </div>
            <p class="quiz-question">${esc(cur.q)}</p>
            <div class="quiz-options">
              ${cur.opts.map((o) => `
                <button type="button" class="quiz-opt" data-qpole="${o.pole}">
                  <strong>${esc(o.title)}</strong>
                  <span>${esc(o.desc)}</span>
                </button>`).join('')}
            </div>`;
          $$('[data-qpole]', quizBox).forEach((btn) => btn.addEventListener('click', () => {
            scores[btn.dataset.qpole] += 1;
            step += 1;
            renderQuiz();
          }));
        } else {
          const winnerId = Object.entries(scores).sort((a, b) => b[1] - a[1])[0][0];
          const p = D.POLES.find((x) => x.id === winnerId) || D.POLES[0];
          quizBox.innerHTML = `
            <div class="quiz-top">
              <span class="pill-tag" style="background:var(--pink)">RÉSULTAT DU QUIZ</span>
              <button type="button" class="btn btn-white btn-sm" id="quizReset">↺ Recommencer</button>
            </div>
            <div class="quiz-result ${p.theme}">
              <div>
                <h2 class="display-h2" style="font-size:1.9rem;margin-bottom:8px">TON PÔLE : ${esc(p.title)}</h2>
                <p style="margin-bottom:18px">${esc(p.longDesc)}</p>
                <div style="display:flex;flex-wrap:wrap;gap:10px">
                  <a href="pole.html?id=${encodeURIComponent(p.id)}" class="btn btn-white btn-sm">Voir le programme →</a>
                  <a href="adhesion.html?pole=${encodeURIComponent(p.domain)}" class="btn ${p.theme === 'bg-yellow' ? 'btn-cobalt' : 'btn-yellow'} btn-sm">Rejoindre ce pôle</a>
                </div>
              </div>
              <div class="quiz-result-photo"><img src="${p.image}" alt="${esc(p.alt)}" /></div>
            </div>`;
          burstConfetti(quizBox);
          $('#quizReset').addEventListener('click', () => {
            step = 0;
            scores.web = scores.ia = scores.telecom = scores.iot = 0;
            renderQuiz();
          });
        }
      };
      renderQuiz();
    }
  };

  /* ------------------------------------------------------------------------
     Initialiseur : FICHE PÔLE (pole.html?id=...)
     ------------------------------------------------------------------------ */
  const initPoleDetail = () => {
    const id = new URLSearchParams(window.location.search).get('id') || 'ia';
    const p = D.POLES.find((x) => x.id === id) || D.POLES[1];
    document.title = `${p.title} — Club GIT/IA · IUGET`;

    const hero = $('#poleHero');
    hero.className = `page-hero ${p.heroTheme}`;
    $('#poleCrumb').textContent = p.title;

    $('#poleHeroContent').innerHTML = `
      <div>
        <span class="pill-tag">${esc(p.num)} · ${esc(p.level)}</span>
        <h1 class="page-hero-title" style="margin-top:14px">${esc(p.title)}</h1>
        <p class="page-hero-lead" style="margin-bottom:24px">${esc(p.longDesc)}</p>
        <div style="display:flex;flex-wrap:wrap;gap:12px">
          <a href="adhesion.html?pole=${encodeURIComponent(p.domain)}" class="btn ${p.heroTheme === 'hero-yellow' ? 'btn-cobalt' : 'btn-yellow'}">Rejoindre ce pôle →</a>
          <a href="poles.html" class="btn btn-white">← Tous les pôles</a>
        </div>
      </div>
      <div class="pole-hero-photo"><img src="${p.image}" alt="${esc(p.alt)}" /></div>`;

    $('#poleSpecs').innerHTML = `
      <div class="spec-pill"><span>Rythme</span><strong>${esc(p.duration)}</strong></div>
      <div class="spec-pill"><span>Horaire</span><strong>${esc(p.schedule)}</strong></div>
      <div class="spec-pill"><span>Groupe</span><strong>${esc(p.groupSize)}</strong></div>
      <div class="spec-pill"><span>Responsable</span><strong>${esc(p.lead)}</strong></div>`;

    $('#poleLearnings').innerHTML = p.learnings.map((l) => `
      <div class="learn-item"><span class="learn-check">✓</span><span>${esc(l)}</span></div>`).join('');

    $('#poleCurriculum').innerHTML = p.curriculum.map((c) => `
      <div class="curriculum-row">
        <div class="curriculum-block"><strong>${esc(c.block)}</strong><span>${esc(c.period)}</span></div>
        <h3>${esc(c.title)}</h3>
        <p>${esc(c.desc)}</p>
      </div>`).join('');

    const related = D.PROJECTS.filter((pr) => pr.poleId === p.id);
    const ppGrid = $('#poleProjects');
    ppGrid.innerHTML = (related.length ? related : D.PROJECTS.slice(0, 2)).map(projectCardHTML).join('');
    bindLikeButtons(ppGrid);

    $('#otherPolesLinks').innerHTML = D.POLES.filter((x) => x.id !== p.id)
      .map((x) => `<a href="pole.html?id=${encodeURIComponent(x.id)}" class="btn btn-white btn-sm">${esc(x.title)}</a>`).join('');
  };

  /* ------------------------------------------------------------------------
     Initialiseur : NOS PROJETS (projets.html)
     ------------------------------------------------------------------------ */
  const initProjetsPage = () => {
    const CUSTOM_KEY = 'gitia_custom_projects';
    const getCustom = () => {
      try { return JSON.parse(localStorage.getItem(CUSTOM_KEY) || '[]'); } catch { return []; }
    };
    const saveCustom = (arr) => localStorage.setItem(CUSTOM_KEY, JSON.stringify(arr));

    const defaultImgForCat = (cat) => ({
      IA: 'assets/images/project_ai_agri.jpg',
      'Web & Mobile': 'assets/images/project_campus_app.jpg',
      Télécoms: 'assets/images/project_telecom_net.jpg',
      IoT: 'assets/images/project_iot_solar.jpg'
    }[cat] || 'assets/images/club_fablab_reunion.jpg');

    const feat = D.PROJECTS.find((p) => p.featured) || D.PROJECTS[0];
    $('#featuredProjectBox').innerHTML = `
      <div class="featured-project-card">
        <div class="featured-project-photo"><img src="${feat.image}" alt="${esc(feat.alt)}" /></div>
        <div>
          <span class="pill-tag" style="background:var(--yellow)">★ PROJET DU MOIS · ${esc(feat.year)}</span>
          <h2 class="display-h2" style="font-size:1.9rem;margin:14px 0 10px">${esc(feat.title)}</h2>
          <p style="color:var(--ink-2);margin-bottom:16px">${esc(feat.details)}</p>
          <div class="project-tags" style="margin-bottom:20px">${feat.stack.map((t) => `<span class="pill-tag">${esc(t)}</span>`).join('')}</div>
          <a href="projet.html?id=${encodeURIComponent(feat.id)}" class="btn btn-cobalt btn-sm">Lire l'histoire du build →</a>
        </div>
      </div>`;

    let filter = 'all';
    const render = () => {
      const all = API.online ? D.PROJECTS : [...getCustom(), ...D.PROJECTS];
      const list = filter === 'all' ? all : all.filter((p) => p.cat === filter);
      const grid = $('#projetsPageGrid');
      grid.innerHTML = list.map((p) => projectCardHTML({
        ...p,
        alt: p.alt || p.title,
        likes: Number(p.likes || 0),
        liked: Boolean(p.liked),
        bubbleCls: p.bubbleCls || 'yellow'
      })).join('');
      bindLikeButtons(grid);
    };
    render();

    $$('#projetsPageFilters .filter-pill').forEach((b) => b.addEventListener('click', () => {
      $$('#projetsPageFilters .filter-pill').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      filter = b.dataset.filter;
      render();
    }));

    $('#openProposeModal')?.addEventListener('click', () => G.openModal('proposeModal'));
    $('#proposeForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const title = $('#prTitle').value.trim();
      const cat = $('#prCat').value;
      const author = $('#prAuthor').value.trim();
      const stackRaw = $('#prStack').value.trim();
      const pitch = $('#prPitch').value.trim();
      if (!title || !author || !stackRaw || !pitch) {
        toast('Merci de remplir tous les champs (*).');
        return;
      }

      if (API.online) {
        const res = await apiFetch('api/projects.php', {
          method: 'POST',
          body: JSON.stringify({ title, cat, author, stack: stackRaw, pitch })
        });
        if (!res.ok || !res.data?.project) {
          toast(res.data?.error || 'Impossible d’enregistrer le projet.');
          return;
        }
        D.PROJECTS.unshift(res.data.project);
        toast(`Projet « ${title} » publié dans MySQL !`);
      } else {
        const item = {
          id: `custom-${Date.now()}`,
          isCustom: true,
          cat,
          title: title.toUpperCase(),
          meta: `${author} · Proposition membre`,
          bubble: `« ${pitch} »`,
          bubbleCls: 'yellow',
          stack: stackRaw.split(',').map((s) => s.trim().toUpperCase()).filter(Boolean).slice(0, 4),
          image: defaultImgForCat(cat),
          alt: title,
          likes: 1,
          liked: false
        };
        saveCustom([item, ...getCustom()]);
        toast(`Projet « ${title} » ajouté sur le mur du labo !`);
      }

      e.target.reset();
      G.closeModal('proposeModal');
      filter = 'all';
      $$('#projetsPageFilters .filter-pill').forEach((x) => x.classList.toggle('active', x.dataset.filter === 'all'));
      render();
      burstConfetti($('#projetsPageGrid'));
    });
  };

  /* ------------------------------------------------------------------------
     Initialiseur : FICHE PROJET (projet.html?id=...)
     ------------------------------------------------------------------------ */
  const initProjetDetail = () => {
    const id = new URLSearchParams(window.location.search).get('id') || 'proj-agri';
    const p = D.PROJECTS.find((x) => x.id === id) || D.PROJECTS[0];
    document.title = `${p.title} — Club GIT/IA · IUGET`;
    $('#projCrumb').textContent = p.title;

    $('#projHeroContent').innerHTML = `
      <div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">
          <span class="pill-tag" style="background:var(--yellow)">${esc(p.cat)}</span>
          <span class="pill-tag">${esc(p.status)}</span>
        </div>
        <h1 class="page-hero-title">${esc(p.title)}</h1>
        <p class="page-hero-lead" style="margin-bottom:22px">${esc(p.details)}</p>
        <div class="build-sheet" style="max-width:440px">
          <h3>FICHE TECHNIQUE</h3>
          <div class="build-sheet-row"><span>Année</span><strong>${esc(p.year)}</strong></div>
          <div class="build-sheet-row"><span>Durée</span><strong>${esc(p.duration)}</strong></div>
          <div class="build-sheet-row"><span>Stack</span><strong>${p.stack.map(esc).join(', ')}</strong></div>
          <div class="build-sheet-row"><span>Équipe</span><strong>${p.team.length} membre(s)</strong></div>
        </div>
      </div>
      <div>
        <div class="pole-hero-photo"><img src="${p.image}" alt="${esc(p.alt)}" /></div>
        <div style="margin-top:16px;display:flex;flex-wrap:wrap;gap:10px">
          <a href="adhesion.html?pole=${encodeURIComponent(p.cat)}" class="btn btn-yellow btn-sm">Contribuer à ce projet →</a>
          <a href="pole.html?id=${encodeURIComponent(p.poleId)}" class="btn btn-white btn-sm">Voir le pôle</a>
        </div>
      </div>`;

    $('#projStoryLayout').innerHTML = `
      <div class="story-prose">
        <h2 class="display-h2" style="margin-bottom:20px">COMMENT IL A <span class="text-cobalt">ÉTÉ CONÇU</span></h2>
        ${p.story.map((para) => `<p>${esc(para)}</p>`).join('')}
        <div style="margin-top:24px">
          <h3 style="font-family:var(--font-display);font-size:1.05rem;margin-bottom:10px">ÉQUIPE CONTRIBUTRICE</h3>
          <div style="display:flex;flex-wrap:wrap;gap:8px">${p.team.map((m) => `<span class="pill-tag">${esc(m)}</span>`).join('')}</div>
        </div>
      </div>
      <div class="insight-stack">
        <article class="insight-card">
          <span class="pill-tag" style="background:var(--tomato);color:#fff">CE QUI A CASSÉ</span>
          <p>${esc(p.whatBroke)}</p>
        </article>
        <article class="insight-card">
          <span class="pill-tag" style="background:var(--yellow)">PROCHAINE ÉTAPE</span>
          <p>${esc(p.nextTime)}</p>
        </article>
        <article class="insight-card cobalt">
          <span class="pill-tag" style="background:var(--pink)">MOT DU RESPONSABLE</span>
          <p>« ${esc(p.mentorNote)} »</p>
          <div style="margin-top:10px;font-family:var(--font-mono);font-size:11px;opacity:0.85">${esc(p.mentorAuthor)}</div>
        </article>
      </div>`;

    const mpGrid = $('#moreProjectsGrid');
    mpGrid.innerHTML = D.PROJECTS.filter((x) => x.id !== p.id).slice(0, 3).map(projectCardHTML).join('');
    bindLikeButtons(mpGrid);
  };

  /* ------------------------------------------------------------------------
     Initialiseur : AGENDA (evenements.html)
     ------------------------------------------------------------------------ */
  const initEvenementsPage = () => {
    let filter = 'all';
    const render = () => {
      const grid = $('#eventsPageGrid');
      const rsvps = getActiveRsvps();
      const list = filter === 'all' ? D.EVENTS : D.EVENTS.filter((e) => e.cat === filter);
      grid.innerHTML = list.map((e) => eventCardHTML(e, rsvps)).join('');
      bindEventButtons(grid, render);
    };
    render();
    $$('#eventsPageFilters .filter-pill').forEach((b) => b.addEventListener('click', () => {
      $$('#eventsPageFilters .filter-pill').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      filter = b.dataset.filter;
      render();
    }));

    /* Compte à rebours vers le prochain événement */
    const cdEl = $('#cdText');
    if (cdEl) {
      const target = D.EVENTS
        .map((e) => new Date(e.start).getTime())
        .filter((t) => t > Date.now())
        .sort((a, b) => a - b)[0] || (Date.now() + 20 * 86400000);
      const pad = (n) => String(n).padStart(2, '0');
      const tick = () => {
        const d = Math.max(0, target - Date.now());
        const days = Math.floor(d / 86400000);
        const hrs = Math.floor((d / 3600000) % 24);
        const mins = Math.floor((d / 60000) % 60);
        const secs = Math.floor((d / 1000) % 60);
        cdEl.textContent = `${pad(days)}j ${pad(hrs)}h ${pad(mins)}m ${pad(secs)}s`;
      };
      tick();
      setInterval(tick, 1000);
    }

    /* Défi du Mois */
    const chalBox = $('#monthlyChallenge');
    if (chalBox) {
      const CHAL_KEY = 'gitia_challenge_joined';
      const renderChal = () => {
        const joined = API.online ? Boolean(API.challenge.joined) : (localStorage.getItem(CHAL_KEY) === '1');
        const participants = API.online ? Number(API.challenge.participants || 19) : (19 + (joined ? 1 : 0));
        chalBox.innerHTML = `
          <article class="challenge-card">
            <div>
              <span class="pill-tag" style="background:var(--yellow)">⚡ DÉFI DU MOIS · MINI-CHALLENGE DU LABO</span>
              <h2>RACCOURCISSEUR D'URL<br />OU CLASSIFIEUR PYTHON EN 48H</h2>
              <p>
                Choisissez votre piste : une API propre qui raccourcit des liens avec statistiques de clics
                (Web), OU un mini-classifieur d'images/textes avec Scikit-Learn (IA). Démo vendredi au labo !
              </p>
              <div style="display:flex;flex-wrap:wrap;gap:8px">
                <span class="pill-tag">SOLO OU DUO</span>
                <span class="pill-tag">DÉPÔT GITHUB</span>
                <span class="pill-tag">REMISE : 15 JANV.</span>
              </div>
            </div>
            <div class="challenge-side">
              <span style="font-family:var(--font-mono);font-size:11px;font-weight:700;color:var(--ink-3)">RÉCOMPENSE LABO</span>
              <div class="challenge-points">+150 PTS</div>
              <div class="challenge-spec">${participants} ÉTUDIANTS INSCRITS</div>
              <button type="button" class="btn ${joined ? 'btn-done' : 'btn-cobalt'}" id="chalToggleBtn" style="width:100%;margin-top:6px">
                ${joined ? '✓ Inscrit au défi (annuler)' : 'Participer au défi →'}
              </button>
            </div>
          </article>`;
        $('#chalToggleBtn').addEventListener('click', async (ev) => {
          const btn = ev.currentTarget;
          if (API.online) {
            let memberName = '';
            try {
              const saved = JSON.parse(localStorage.getItem(KEYS.member) || 'null');
              if (saved?.name) memberName = saved.name;
            } catch { /* ignore */ }
            const res = await apiFetch('api/challenge.php', {
              method: 'POST',
              body: JSON.stringify({ token: CLIENT_TOKEN, name: memberName })
            });
            if (!res.ok || !res.data) {
              toast('Erreur lors de la mise à jour du défi.');
              return;
            }
            API.challenge.joined = Boolean(res.data.joined);
            API.challenge.participants = Number(res.data.participants);
            toast(res.data.joined ? 'Inscription au Défi du Mois confirmée (MySQL) !' : 'Participation au défi retirée.');
            if (res.data.joined) burstConfetti(btn);
          } else {
            if (joined) {
              localStorage.removeItem(CHAL_KEY);
              toast('Participation au défi retirée.');
            } else {
              localStorage.setItem(CHAL_KEY, '1');
              toast('Inscription au Défi du Mois confirmée !');
              burstConfetti(btn);
            }
          }
          renderChal();
        });
      };
      renderChal();
    }
  };

  /* ------------------------------------------------------------------------
     Initialiseur : GALERIE (galerie.html)
     ------------------------------------------------------------------------ */
  const initGaleriePage = () => {
    let filter = 'all';
    const render = () => {
      const list = filter === 'all' ? D.GALLERY : D.GALLERY.filter((g) => g.cat === filter);
      const grid = $('#galerieCardsGrid');
      grid.innerHTML = list.map((g, i) => `
        <article class="gallery-card" tabindex="0" role="button" data-idx="${i}">
          <div class="gallery-card-img"><img src="${g.src}" alt="${esc(g.cap)}" /></div>
          <div class="gallery-card-meta">
            <span class="pill-tag">${esc(g.cat)}</span>
            <span style="font-family:var(--font-mono);font-size:10.5px;color:var(--ink-3)">${esc(g.date)}</span>
          </div>
          <h3>${esc(g.cap)}</h3>
        </article>`).join('');
      $$('[data-idx]', grid).forEach((el) => el.addEventListener('click', () => openLightbox(list, Number(el.dataset.idx))));
    };
    render();
    $$('#galerieFilters .filter-pill').forEach((b) => b.addEventListener('click', () => {
      $$('#galerieFilters .filter-pill').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      filter = b.dataset.filter;
      render();
    }));
  };

  /* ------------------------------------------------------------------------
     Initialiseur : RESSOURCES (ressources.html)
     ------------------------------------------------------------------------ */
  const initRessourcesPage = () => {
    let level = 'all';
    let q = '';
    const render = () => {
      const query = q.trim().toLowerCase();
      const list = D.RESOURCES.filter((r) =>
        (level === 'all' || r.level === level) &&
        (!query || [r.title, r.desc, r.pole].some((x) => x.toLowerCase().includes(query)))
      );
      const grid = $('#resPageGrid');
      grid.innerHTML = list.length
        ? list.map(resourceCardHTML).join('')
        : `<div class="res-card" style="grid-column:1/-1;justify-content:center">Aucune ressource trouvée pour « ${esc(q)} ».</div>`;
      bindResourceDownloads(grid);
    };
    render();
    $$('#resPageFilters .filter-pill').forEach((b) => b.addEventListener('click', () => {
      $$('#resPageFilters .filter-pill').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      level = b.dataset.filter;
      render();
    }));
    $('#resPageSearch').addEventListener('input', (e) => { q = e.target.value; render(); });
  };

  /* ------------------------------------------------------------------------
     Initialiseur : ADHÉSION & PARTENARIATS (adhesion.html)
     ------------------------------------------------------------------------ */
  const initAdhesionPage = () => {
    initJoinForm('joinPageForm', 'joinPageDone', {
      name: 'jpName', phone: 'jpPhone', email: 'jpEmail', campus: 'jpCampus', level: 'jpLevel', pole: 'jpPole', note: 'jpNote'
    });

    $('#tiersGrid').innerHTML = D.PARTNERS_TIERS.map((t) => `
      <article class="tier-card ${t.featured ? 'featured' : ''}">
        ${t.featured ? '<span class="tier-ribbon">RECOMMANDÉ !</span>' : ''}
        <span class="tier-name">${esc(t.name)}</span>
        <h3>${esc(t.title)}</h3>
        <p class="tier-desc">${esc(t.desc)}</p>
        <ul class="tier-list">${t.perks.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
        <button type="button" class="btn ${t.btnCls}" style="width:100%" data-tier="${esc(t.title)}">Choisir cette formule</button>
      </article>`).join('');

    $$('[data-tier]').forEach((b) => b.addEventListener('click', () => {
      $('#cSubject').value = 'Partenariat';
      $('#cMsg').value = `Bonjour, notre organisation souhaite échanger sur la formule « ${b.dataset.tier} ».`;
      $('#contact-form').scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => $('#cName').focus({ preventScroll: true }), 600);
    }));

    $('#directContactForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = $('#cName').value.trim();
      const email = $('#cEmail').value.trim();
      const subject = $('#cSubject').value;
      const message = $('#cMsg').value.trim();
      if (!name || !email || !message) {
        toast('Merci de remplir tous les champs (*).');
        return;
      }

      if (API.online) {
        const res = await apiFetch('api/contact.php', {
          method: 'POST',
          body: JSON.stringify({ name, email, subject, message })
        });
        if (!res.ok) {
          toast(res.data?.error || 'Impossible d’envoyer le message.');
          return;
        }
        toast(`Merci ${name}, votre message a été enregistré dans MySQL !`);
      } else {
        toast(`Merci ${name}, votre message a bien été enregistré !`);
      }
      e.target.reset();
      burstConfetti($('#directContactForm'));
    });

    const vForm = $('#verifyBadgeForm');
    const vRes = $('#verifyResult');
    if (vForm && vRes) {
      const runVerify = async (rawCode) => {
        const code = String(rawCode || '').trim().toUpperCase();
        if (!code) {
          toast('Entrez un code membre (ex. GIT-2026).');
          return;
        }
        vRes.innerHTML = '<span style="font-family:var(--font-mono);font-size:12px">Interrogation de MySQL…</span>';
        const res = await apiFetch(`api/members.php?code=${encodeURIComponent(code)}`, { method: 'GET' });
        if (!res.ok && res.status === 400) {
          vRes.innerHTML = `<div class="verify-hit miss">Format invalide. Utilisez un code du type <strong>GIT-2026</strong>.</div>`;
          return;
        }
        if (!res.ok || !res.data) {
          vRes.innerHTML = `<div class="verify-hit miss">Serveur PHP/MySQL indisponible pour la vérification en direct.</div>`;
          return;
        }
        if (!res.data.found) {
          vRes.innerHTML = `<div class="verify-hit miss">Aucun badge trouvé pour <strong>${esc(code)}</strong>.</div>`;
          return;
        }
        const m = res.data.member;
        const isOk = m.status === 'validated';
        vRes.innerHTML = `
          <div class="verify-hit ${isOk ? '' : 'wait'}">
            <strong>${isOk ? '✓ BADGE VALIDÉ' : '⏳ EN ATTENTE DE VALIDATION'}</strong> — ${esc(m.id)}<br />
            ${esc(m.name)} · Pôle ${esc(m.pole)} · ${esc(m.campus)} (${esc(m.level)})
          </div>`;
        if (isOk) burstConfetti(vRes);
      };

      vForm.addEventListener('submit', (e) => {
        e.preventDefault();
        runVerify($('#verifyCode').value);
      });

      // Auto-vérification lors d'un scan QR (?verify=GIT-XXXX)
      const qVerify = new URLSearchParams(window.location.search).get('verify');
      if (qVerify) {
        const clean = qVerify.trim().toUpperCase();
        $('#verifyCode').value = clean;
        setTimeout(() => {
          $('#verifyBadge')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          runVerify(clean);
        }, 250);
      }
    }
  };

  /* ------------------------------------------------------------------------
     Dispatch
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', async () => {
    await bootstrapFromAPI();
    const page = document.body.dataset.page;
    const map = {
      home: initHome,
      apropos: initApropos,
      poles: initPolesPage,
      'pole-detail': initPoleDetail,
      projets: initProjetsPage,
      'projet-detail': initProjetDetail,
      evenements: initEvenementsPage,
      galerie: initGaleriePage,
      ressources: initRessourcesPage,
      adhesion: initAdhesionPage
    };
    if (map[page]) map[page]();
  });
})();
