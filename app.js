/* ==========================================================================
   Club GIT/IA · IUGET — Contrôleur multi-pages
   ========================================================================== */

(() => {
  'use strict';

  const D = window.GITIA_DATA;
  const G = window.GITIA;
  const { $, $$, esc, getRsvps, setRsvps, toast, download, makeICS, openLightbox, KEYS } = G;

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
        <div class="project-photo"><img src="${p.image}" alt="${esc(p.alt)}" /></div>
        <div class="project-bubble ${p.bubbleCls}">${esc(p.bubble)}</div>
      </div>
      <div class="project-body">
        <h3>${esc(p.title)}</h3>
        <div class="project-meta">${esc(p.meta)}</div>
        <div class="project-tags">${p.stack.map((t) => `<span class="pill-tag">${esc(t)}</span>`).join('')}</div>
      </div>
    </a>`;

  const eventCardHTML = (e, rsvps) => {
    const reg = rsvps.includes(e.id);
    const left = Math.max(0, e.spotsTotal - e.spotsTaken - (reg ? 1 : 0));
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
    $$('[data-rsvp]', root).forEach((b) => b.addEventListener('click', () => {
      const e = D.EVENTS.find((x) => x.id === b.dataset.rsvp);
      if (!e) return;
      const cur = getRsvps();
      if (cur.includes(e.id)) {
        setRsvps(cur.filter((x) => x !== e.id));
        toast(`Inscription annulée : ${e.title}`);
      } else {
        setRsvps([...cur, e.id]);
        toast(`Place réservée : ${e.title}`);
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

    const renderPass = (m) => {
      form.style.display = 'none';
      done.style.display = 'block';
      done.innerHTML = `
        <div class="member-pass">
          <div class="member-pass-top"><span>CLUB GIT/IA · IUGET</span><span>${esc(m.id)}</span></div>
          <h3>${esc(m.name)}</h3>
          <div>Pôle ${esc(m.pole)}</div>
          <div class="member-pass-grid">
            <div><span>Campus</span>${esc(m.campus)}</div>
            <div><span>Filière</span>${esc(m.level)}</div>
            <div><span>Saison</span>2026–2027</div>
          </div>
        </div>
        <button type="button" class="btn btn-white btn-sm" id="${doneId}_edit" style="margin-top:16px">Modifier ma fiche</button>`;
      $('#' + doneId + '_edit').addEventListener('click', () => {
        form.style.display = 'flex';
        done.style.display = 'none';
        localStorage.removeItem(KEYS.member);
      });
    };

    const saved = localStorage.getItem(KEYS.member);
    if (saved) {
      try { renderPass(JSON.parse(saved)); } catch { /* ignore */ }
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = (id) => $('#' + id)?.value.trim() || '';
      const m = {
        name: v(ids.name),
        phone: v(ids.phone),
        email: v(ids.email),
        campus: v(ids.campus),
        level: v(ids.level),
        pole: v(ids.pole),
        id: `GIT-${Math.floor(1000 + Math.random() * 9000)}`
      };
      if (!m.name || !m.phone || !m.email || !m.level) {
        toast('Merci de remplir tous les champs obligatoires (*).');
        return;
      }
      localStorage.setItem(KEYS.member, JSON.stringify(m));
      renderPass(m);
      toast('Carte de membre GIT/IA générée !');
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
      $('#projectsGrid').innerHTML = list.map(projectCardHTML).join('');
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
      const rsvps = getRsvps();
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
    $('#poleProjects').innerHTML = (related.length ? related : D.PROJECTS.slice(0, 2)).map(projectCardHTML).join('');

    $('#otherPolesLinks').innerHTML = D.POLES.filter((x) => x.id !== p.id)
      .map((x) => `<a href="pole.html?id=${encodeURIComponent(x.id)}" class="btn btn-white btn-sm">${esc(x.title)}</a>`).join('');
  };

  /* ------------------------------------------------------------------------
     Initialiseur : NOS PROJETS (projets.html)
     ------------------------------------------------------------------------ */
  const initProjetsPage = () => {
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
      const list = filter === 'all' ? D.PROJECTS : D.PROJECTS.filter((p) => p.cat === filter);
      $('#projetsPageGrid').innerHTML = list.map(projectCardHTML).join('');
    };
    render();
    $$('#projetsPageFilters .filter-pill').forEach((b) => b.addEventListener('click', () => {
      $$('#projetsPageFilters .filter-pill').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      filter = b.dataset.filter;
      render();
    }));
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
          <div class="build-sheet-row"><span>Équipe</span><strong>${p.team.length} membres</strong></div>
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

    $('#moreProjectsGrid').innerHTML = D.PROJECTS.filter((x) => x.id !== p.id).slice(0, 3).map(projectCardHTML).join('');
  };

  /* ------------------------------------------------------------------------
     Initialiseur : AGENDA (evenements.html)
     ------------------------------------------------------------------------ */
  const initEvenementsPage = () => {
    let filter = 'all';
    const render = () => {
      const grid = $('#eventsPageGrid');
      const rsvps = getRsvps();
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
      name: 'jpName', phone: 'jpPhone', email: 'jpEmail', campus: 'jpCampus', level: 'jpLevel', pole: 'jpPole'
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

    $('#directContactForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#cName').value.trim();
      if (!name || !$('#cEmail').value.trim() || !$('#cMsg').value.trim()) {
        toast('Merci de remplir tous les champs (*).');
        return;
      }
      e.target.reset();
      toast(`Merci ${name}, votre message a bien été enregistré !`);
    });
  };

  /* ------------------------------------------------------------------------
     Dispatch
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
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
