/* ============================================================
   app.js — Interface, feedback anônimo, comentários, resultados,
   modo organizador, exportação.
   ============================================================ */

(function () {
  'use strict';

  const D = window.SPData;
  const Store = window.SPStorage;
  const $ = (sel, el) => (el || document).querySelector(sel);
  const $$ = (sel, el) => Array.from((el || document).querySelectorAll(sel));

  const VOTE_LABELS = {
    love: { btn: 'Quero muito', icon: '❤️', one: '1 pessoa quer muito', many: (n) => n + ' pessoas querem muito' },
    maybe: { btn: 'Talvez', icon: '🤔', one: '1 pessoa está em dúvida', many: (n) => n + ' pessoas estão em dúvida' },
    skip: { btn: 'Prefiro não', icon: '🙅', one: '1 pessoa prefere não', many: (n) => n + ' pessoas preferem não' }
  };

  let organizer = false;
  let currentDay = 'd1';

  /* ---------------- Utilidades ---------------- */

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function toast(msg) {
    let t = $('#toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._h);
    t._h = setTimeout(() => t.classList.remove('show'), 2600);
  }

  function pluralize(n, one, many) { return n === 1 ? one : many(n); }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    }
  }

  /* ---------------- Feedback ---------------- */

  function countsHtml(id) {
    const t = Store.getTallies()[id];
    if (!t || (t.love + t.maybe + t.skip) === 0) {
      return '<div class="fb-counts"><span class="fb-empty">Ainda sem avaliações</span></div>';
    }
    const bits = [];
    if (t.love) bits.push('<span><span class="dot dot-love" aria-hidden="true"></span>' + pluralize(t.love, VOTE_LABELS.love.one, VOTE_LABELS.love.many) + '</span>');
    if (t.maybe) bits.push('<span><span class="dot dot-maybe" aria-hidden="true"></span>' + pluralize(t.maybe, VOTE_LABELS.maybe.one, VOTE_LABELS.maybe.many) + '</span>');
    if (t.skip) bits.push('<span><span class="dot dot-skip" aria-hidden="true"></span>' + pluralize(t.skip, VOTE_LABELS.skip.one, VOTE_LABELS.skip.many) + '</span>');
    return '<div class="fb-counts">' + bits.join('') + '</div>';
  }

  function feedbackHtml(id) {
    const my = Store.getMyVote ? Store.getMyVote(id) : null;
    const btn = (v) => '<button type="button" class="fb-btn fb-' + v + '" data-vote="' + v + '" data-item="' + id + '" aria-pressed="' + (my === v) + '">' +
      '<span aria-hidden="true">' + VOTE_LABELS[v].icon + '</span> ' + VOTE_LABELS[v].btn + '</button>';
    return '<div class="feedback-box" data-feedback="' + id + '">' +
      '<div class="feedback-label">O que achamos disso? (anônimo)</div>' +
      '<div class="feedback-buttons">' + btn('love') + btn('maybe') + btn('skip') + '</div>' +
      '<div data-counts>' + countsHtml(id) + '</div>' +
      '</div>';
  }

  let feedbackWired = false;
  function wireFeedback(root) {
    if (feedbackWired) return; // delegação única — renderAllDays recria os cartões
    feedbackWired = true;
    root.addEventListener('click', async (e) => {
      const b = e.target.closest('[data-vote]');
      if (!b) return;
      const id = b.dataset.item;
      const v = b.dataset.vote;
      const current = Store.getMyVote(id);
      const next = current === v ? null : v; // clicar de novo limpa
      await Store.setVote(id, next);
    });
  }

  function refreshAllCounts() {
    $$('[data-feedback]').forEach((box) => {
      const c = $('[data-counts]', box);
      if (c) c.innerHTML = countsHtml(box.dataset.feedback);
      $$('.fb-btn', box).forEach((b) => {
        b.setAttribute('aria-pressed', String(Store.getMyVote(b.dataset.item) === b.dataset.vote));
      });
    });
    if (window.SPMaps) window.SPMaps.refreshOpenPopups();
    renderGeneralComments();
    renderResults();
  }

  /* ---------------- Cartões ---------------- */

  /** Link de busca no Google Maps a partir do nome + endereço */
  function mapsUrl(item) {
    const q = [item.name, item.address].filter(Boolean).join(', ');
    return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
  }

  /** Links externos dos cartões de atração: Google Maps sempre; site oficial quando existir */
  function externalLinksHtml(a) {
    const links = ['<a class="card-link" href="' + esc(mapsUrl(a)) + '" target="_blank" rel="noopener">📍 Google Maps ↗</a>'];
    if (a.website) {
      links.push('<a class="card-link" href="' + esc(a.website) + '" target="_blank" rel="noopener">Site oficial ↗</a>');
    }
    return '<div class="card-links">' + links.join('') + '</div>';
  }

  function photoHtml(item, isRest, key) {
    if (item.photos && item.photos.length) return carouselHtml(item, key || item.id);
    if (item.photo) return '<img src="' + esc(item.photo) + '" alt="' + esc(item.name) + '" loading="lazy">';
    if (isRest) {
      const ph = item.ph || '';
      return '<div class="photo-placeholder ' + ph + '" role="img" aria-label="' + esc(item.name) + '">' +
        '<span class="ph-name">' + esc(item.name) + '</span>' +
        '<span class="ph-sub">' + esc(item.cuisine || '') + '</span></div>';
    }
    return '<div class="photo-placeholder" role="img" aria-label="' + esc(item.name) + '">' +
      '<span class="ph-name">' + esc(item.name) + '</span></div>';
  }

  /* ---------------- Carrossel + lightbox ---------------- */

  const carRegistry = {}; // carId -> lista de fotos {src, credit, page}

  function carouselHtml(item, itemKey) {
    const photos = item.photos;
    const carId = itemKey;
    carRegistry[carId] = photos;
    const slides = photos.map((p, i) =>
      '<img src="' + esc(p.src) + '" alt="' + esc(item.name) + '" loading="lazy" class="car-slide' + (i === 0 ? ' on' : '') + '" data-idx="' + i + '">').join('');
    const multi = photos.length > 1;
    const controls = multi
      ? '<button type="button" class="car-btn car-prev" data-car="' + esc(carId) + '" data-dir="-1" aria-label="Foto anterior">‹</button>' +
        '<button type="button" class="car-btn car-next" data-car="' + esc(carId) + '" data-dir="1" aria-label="Próxima foto">›</button>' +
        '<span class="car-dots" role="tablist" aria-label="Selecionar foto">' +
        photos.map((p, i) => '<button type="button" class="car-dot' + (i === 0 ? ' on' : '') + '" data-car="' + esc(carId) + '" data-idx="' + i + '" aria-label="Foto ' + (i + 1) + '"></button>').join('') +
        '</span>'
      : '';
    const credit = photos[0]
      ? '<a class="car-credit" href="' + esc(photos[0].page) + '" target="_blank" rel="noopener" title="Ver fonte da imagem">' + esc(photos[0].credit) + ' ↗</a>'
      : '';
    return '<div class="carousel" data-carousel="' + esc(carId) + '" ' + (multi ? 'data-multi="1"' : '') + '>' +
      '<div class="car-frame">' + slides + '</div>' + controls +
      '<span class="car-zoom-hint" aria-hidden="true">🔍</span>' +
      '</div>' + credit;
  }

  function carSetIndex(carId, idx) {
    const car = document.querySelector('[data-carousel="' + carId + '"]');
    if (!car) return;
    const slides = $$('.car-slide', car);
    const dots = $$('.car-dot', car);
    const n = slides.length;
    const cur = slides.findIndex((s) => s.classList.contains('on'));
    const next = ((idx < 0 ? n - 1 : idx) % n);
    slides.forEach((s, i) => s.classList.toggle('on', i === next));
    dots.forEach((d, i) => d.classList.toggle('on', i === next));
    // Atualiza o crédito do cartão conforme a foto visível
    const card = car.closest('.card');
    const link = card && $('.car-credit', card);
    const photos = carRegistry[carId] || [];
    if (link && photos[next]) {
      link.href = photos[next].page;
      link.textContent = photos[next].credit + ' ↗';
      link.title = 'Ver fonte da imagem';
    }
    void cur;
  }

  let lbEl = null;
  let lbState = { list: [], idx: 0 };

  function ensureLightbox() {
    if (lbEl) return lbEl;
    lbEl = document.createElement('div');
    lbEl.id = 'lightbox';
    lbEl.className = 'lightbox';
    lbEl.setAttribute('role', 'dialog');
    lbEl.setAttribute('aria-modal', 'true');
    lbEl.setAttribute('aria-label', 'Foto ampliada');
    lbEl.innerHTML =
      '<button type="button" class="lb-close" aria-label="Fechar">✕</button>' +
      '<button type="button" class="lb-btn lb-prev" aria-label="Foto anterior">‹</button>' +
      '<figure><img alt=""><figcaption><a target="_blank" rel="noopener"></a></figcaption></figure>' +
      '<button type="button" class="lb-btn lb-next" aria-label="Próxima foto">›</button>';
    document.body.appendChild(lbEl);
    lbEl.addEventListener('click', (e) => {
      if (e.target === lbEl || e.target.closest('.lb-close')) return closeLightbox();
      if (e.target.closest('.lb-prev')) return lbMove(-1);
      if (e.target.closest('.lb-next')) return lbMove(1);
    });
    return lbEl;
  }

  function openLightbox(carId, idx) {
    const list = carRegistry[carId];
    if (!list || !list.length) return;
    lbState = { list, idx: idx || 0, carId };
    const lb = ensureLightbox();
    lbRender();
    lb.classList.add('open');
    document.body.style.overflow = 'hidden';
    $('.lb-close', lb).focus();
  }

  function closeLightbox() {
    if (!lbEl) return;
    lbEl.classList.remove('open');
    document.body.style.overflow = '';
  }

  function lbRender() {
    const { list, idx } = lbState;
    const p = list[idx];
    const lb = lbEl;
    $('img', lb).src = p.src;
    $('img', lb).alt = p.credit || '';
    const a = $('figcaption a', lb);
    a.href = p.page;
    a.textContent = p.credit + ' — Wikimedia Commons ↗';
    $('.lb-prev', lb).style.display = list.length > 1 ? '' : 'none';
    $('.lb-next', lb).style.display = list.length > 1 ? '' : 'none';
  }

  function lbMove(dir) {
    const n = lbState.list.length;
    lbState.idx = (lbState.idx + dir + n) % n;
    lbRender();
  }

  function orgButtons(id) {
    if (!organizer) return '';
    const st = (Store.getOrganizerState().statuses || {})[id] || '';
    const mk = (v, label) => '<button type="button" class="org-btn' + (st === v ? ' on-status-' + v : '') + '" data-org-status="' + v + '" data-org-item="' + id + '" aria-pressed="' + (st === v) + '">' + label + '</button>';
    return '<div class="org-controls" aria-label="Controles do organizador">' +
      mk('confirmed', '✓ Confirmar') + mk('optional', '○ Opcional') + mk('removed', '✕ Remover') +
      '<button type="button" class="org-btn" data-org-edit="' + id + '">✎ Editar descrição</button>' +
      '</div>';
  }

  function orderControls(dayId, kind, idx, list) {
    if (!organizer || !list || list.length < 2) return '';
    return '<span class="org-controls no-print">' +
      '<button type="button" class="org-btn" data-move="' + kind + '" data-day="' + dayId + '" data-idx="' + idx + '" data-dir="-1" aria-label="Mover para cima">↑</button>' +
      '<button type="button" class="org-btn" data-move="' + kind + '" data-day="' + dayId + '" data-idx="' + idx + '" data-dir="1" aria-label="Mover para baixo">↓</button>' +
      '</span>';
  }

  function organizerStatusOf(id) {
    return (Store.getOrganizerState().statuses || {})[id] || null;
  }

  function statusBadge(id, baseStatus) {
    const st = organizerStatusOf(id);
    if (st === 'confirmed') return '<span class="card-status tag-confirmed">Combinado</span>';
    if (st === 'removed') return '<span class="card-status" style="color:#94452e">Removido pelo organizador</span>';
    if (st === 'optional') return '<span class="card-status tag-suggested">Opcional</span>';
    if (baseStatus === 'confirmed') return '<span class="card-status tag-confirmed">Confirmado</span>';
    if (baseStatus === 'alternative') return '<span class="card-status tag-suggested">Alternativa</span>';
    if (baseStatus === 'optional') return '<span class="card-status tag-suggested">Opcional</span>';
    return '';
  }

  function attractionCard(day, id, seq) {
    const a = D.attractions[id];
    if (!a) return '';
    const override = (Store.getOrganizerState().notes || {})[id];
    const removed = organizerStatusOf(id) === 'removed';
    const desc = override || a.desc;
    return '<article class="card' + (removed ? ' card-removed' : '') + '" id="card-' + id + '">' +
      '<div class="card-media">' + photoHtml(a, false, id) +
      (seq ? '<span class="seq-badge" aria-hidden="true">' + seq + '</span>' : '') +
      statusBadge(id, a.status) + '</div>' +
      '<div class="card-body">' +
      '<div class="card-kicker">' + esc(a.category) + '</div>' +
      '<h3>' + esc(a.name) + '</h3>' +
      '<p class="card-desc">' + esc(desc) + '</p>' +
      (a.hours ? '<div class="card-meta"><span class="hours-status"><span class="dot-status" aria-hidden="true"></span>' + esc(a.hours) + '</span></div>' : '') +
      (a.note ? '<div class="card-note">' + esc(a.note) + '</div>' : '') +
      externalLinksHtml(a) +
      orgButtons(id) +
      feedbackHtml(id) +
      '</div></article>';
  }

  function restaurantCard(restId, day) {
    const r = D.restaurants[restId];
    if (!r) return '';
    const removed = organizerStatusOf(restId) === 'removed';
    const fit = (r.fit && r.fit[day.id]) || '';
    const website = r.website ? '<a class="card-link" href="' + esc(r.website) + '" target="_blank" rel="noopener">Site oficial / cardápio ↗</a>' : '';
    const priceHtml = r.priceRange
      ? '<span class="price-tag">' + esc(r.price) + '</span> <span>' + esc(r.priceRange) + '</span>'
      : '<span class="price-tag">' + esc(r.price) + '</span> <span>categoria aproximada</span>';
    return '<article class="card' + (removed ? ' card-removed' : '') + '" id="card-' + restId + '">' +
      '<div class="card-media">' + photoHtml(r, true, restId) + statusBadge(restId, r.status || 'suggested') + '</div>' +
      '<div class="card-body">' +
      '<div class="card-kicker">' + esc(r.cuisine) + '</div>' +
      '<h3>' + esc(r.name) + '</h3>' +
      '<p class="card-desc">' + esc(r.desc) + '</p>' +
      '<div class="card-meta"><span>' + priceHtml + '</span></div>' +
      '<div class="card-meta"><span>' + esc(r.neighborhood || '') + '</span>' +
      (r.address ? '<span>' + esc(r.address) + '</span>' : '') + '</div>' +
      (fit ? '<p class="card-desc"><strong>Por que encaixa hoje:</strong> ' + esc(fit) + '</p>' : '') +
      (r.hours ? '<div class="card-meta"><span class="hours-status"><span class="dot-status" aria-hidden="true"></span>' + esc(r.hours) + '</span></div>' : '') +
      (r.note ? '<div class="rest-note-closed">⚠️ ' + esc(r.note) + '</div>' : '') +
      website +
      orgButtons(restId) +
      feedbackHtml(restId) +
      '</div></article>';
  }

  function commentsHtml(dayId) {
    const list = Store.getComments(dayId);
    const items = list.map((c) => '<div class="comment-item">' + esc(c.text) +
      '<div class="c-meta">comentário anônimo · ' + new Date(c.createdAt || c.created_at).toLocaleString('pt-BR') + '</div></div>').join('');
    return '<div class="comments-block no-print">' +
      '<label for="comment-' + dayId + '" class="feedback-label">Comentários e sugestões (anônimo)</label>' +
      '<form class="comment-form" data-comment-day="' + dayId + '">' +
      '<textarea id="comment-' + dayId + '" rows="2" maxlength="2000" placeholder="Sugira um lugar, um horário melhor, ou conte o que achou..." required></textarea>' +
      '<div style="margin-top:8px"><button type="submit" class="btn btn-outline btn-sm">Enviar sugestão anônima</button></div>' +
      '</form>' +
      '<div class="comments-list">' + items + '</div></div>';
  }

  /* ---------------- Render dos dias ---------------- */

  const SCHEDULE_LEGEND = { confirmed: '', family: 'Família', food: 'Refeição', main: 'Passeio', optional: 'Opcional' };

  function scheduleHtml(day) {
    const items = day.schedule || [];
    if (!items.length) return '';
    const rows = items.map((s) =>
      '<li class="sch sch-' + esc(s.kind || 'main') + '">' +
      '<span class="sch-time">' + esc(s.time) + '</span>' +
      '<span class="sch-label">' + esc(s.label) + '</span>' +
      (s.kind && SCHEDULE_LEGEND[s.kind] && s.kind !== 'main' ? '<span class="sch-tag">' + SCHEDULE_LEGEND[s.kind] + '</span>' : '') +
      '</li>').join('');
    return '<div class="schedule">' +
      '<h3 class="schedule-title">🕐 Roteiro do dia, com horários</h3>' +
      '<ol class="schedule-list">' + rows + '</ol>' +
      '<div class="schedule-note">Encontro às 9h30 todos os dias — exceto no sábado 26, quando começamos após a chegada da Bia. Horários são o plano, não um relógio: ajustamos no dia.</div>' +
      '</div>';
  }

  function renderDaySection(day) {
    const sec = document.createElement('section');
    sec.className = 'day-section';
    sec.id = 'day-' + day.id;
    sec.setAttribute('role', 'tabpanel');
    sec.setAttribute('aria-label', day.dow + ', ' + day.dateLabel);

    let html = '<div class="day-header"><div class="day-date">' + esc(day.dow) + ' · ' + esc(day.dateLabel) + '</div>' +
      '<h2>' + esc(day.title) + '</h2><p class="day-intro">' + esc(day.intro) + '</p></div>';

    (day.logistics || []).forEach((l) => {
      html += '<div class="notice notice-green"><span class="icon" aria-hidden="true">✔️</span><div>' + esc(l) + '</div></div>';
    });
    if (day.notice) {
      html += '<div class="notice notice-' + (day.notice.type === 'green' ? 'green' : 'terra') + '"><span class="icon" aria-hidden="true">' + day.notice.icon + '</span><div>' + day.notice.html + '</div></div>';
    }
    html += scheduleHtml(day);

    html += '<div class="day-grid"><div class="items-col">';

    // Passeios do dia 29 (mutuamente exclusivos)
    if (day.isOutingChoice) {
      html += '<h3 class="sub-block-title">Escolham UMA saída principal <span class="count">' + day.outingsDetail.length + ' opções — vote na sua preferida</span></h3>';
      const finalOuting = (Store.getOrganizerState().finalOuting);
      if (organizer) {
        html += '<div class="org-tools"><strong>Organizador:</strong> definir a saída final de 29/12 — ' +
          '<select class="org-select" id="final-outing">' +
          '<option value="">— decidir depois —</option>' +
          day.outingsDetail.map((o) => '<option value="' + o.id + '"' + (finalOuting === o.id ? ' selected' : '') + '>Opção ' + o.label + ': ' + esc(o.name) + '</option>').join('') +
          '</select></div>';
      } else if (finalOuting) {
        const fo = day.outingsDetail.find((o) => o.id === finalOuting);
        if (fo) html += '<div class="notice notice-green"><span class="icon" aria-hidden="true">✅</span><div><strong>Decidido pelo organizador:</strong> a saída de 29/12 será a Opção ' + fo.label + ' — ' + esc(fo.name) + '.</div></div>';
      }
      day.outingsDetail.forEach((o) => {
        const tallies = Store.getTallies()[o.id] || { love: 0, maybe: 0, skip: 0 };
        const removed = organizerStatusOf(o.id) === 'removed';
        const override = (Store.getOrganizerState().notes || {})[o.id];
        html += '<article class="card' + (removed ? ' card-removed' : '') + '" id="card-' + o.id + '">' +
          '<div class="card-body" style="padding-top:20px">' +
          '<div class="card-kicker">Opção ' + o.label + '</div>' +
          '<h3>' + esc(override || o.name) + '</h3>' +
          '<p class="card-desc">' + esc(o.desc) + '</p>' +
          '<div class="card-meta"><span>🚗 ' + esc(o.transport) + '</span></div>' +
          '<div class="card-links"><a class="card-link" href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(o.name + ', São Paulo') + '" target="_blank" rel="noopener">📍 Google Maps ↗</a></div>' +
          (o.warning ? '<div class="rest-note-closed">⚠️ ' + esc(o.warning) + '</div>' : '') +
          orgButtons(o.id) + feedbackHtml(o.id) +
          '</div></article>';
      });
    }

    // Atrações em sequência
    if (day.attractions && day.attractions.length) {
      html += '<h3 class="sub-block-title">Atrações do dia, nesta ordem <span class="count">' + day.attractions.length + ' paradas — com flexibilidade para encurtar</span></h3>';
      day.attractions.forEach((id, i) => {
        const seqIdx = day.sequence ? day.sequence.indexOf(id) : -1;
        const seq = seqIdx >= 0 ? seqIdx + 1 : null;
        html += orderControls(day.id, 'attractions', i, day.attractions);
        html += attractionCard(day, id, seq);
      });
    }

    html += '</div><div class="day-map-col" data-map-col="' + day.id + '">' +
      '<button type="button" class="map-rail no-print" data-rail="' + day.id + '" aria-expanded="false" ' +
      'aria-label="Abrir o mapa do dia (' + esc(day.dow + ', ' + day.dateLabel) + ')" title="Abrir o mapa do dia">' +
      '<span class="rail-icon" aria-hidden="true">🗺️</span>' +
      '<span class="rail-text">Mapa do dia</span></button>' +
      '<div class="map-card no-print">' +
      '<div class="map-toolbar"><strong style="font-size:.9rem">Mapa do dia</strong>' +
      '<div class="map-filters" role="group" aria-label="Filtrar marcadores">' +
      ['all', 'attractions', 'restaurants'].map((f) =>
        '<button type="button" class="map-filter" data-map-filter="' + f + '" data-map-day="' + day.id + '" aria-pressed="' + (f === 'all') + '">' +
        (f === 'all' ? 'Tudo' : f === 'attractions' ? 'Atrações' : 'Restaurantes') + '</button>').join('') +
      '</div></div>' +
      '<div class="map-holder"><div class="map-el" id="map-' + day.id + '" role="application" aria-label="Mapa do dia ' + esc(day.dateLabel) + '"></div></div>' +
      '<div class="map-legend">' +
      '<span class="legend-item"><span class="legend-swatch attraction"></span> Atração numerada = sequência sugerida</span>' +
      '<span class="legend-item"><span class="legend-swatch alternative"></span> Alternativa / plano B</span>' +
      '<span class="legend-item"><span class="legend-swatch restaurant"></span> 🍴 Restaurante</span>' +
      '<span class="legend-item"><span class="legend-swatch hotel"></span> Hotel</span>' +
      '</div>' +
      '<div class="map-note">Os números mostram apenas uma <strong>sequência sugerida</strong> de visitas — não são rotas de navegação nem tempos de trajeto. Clique nos marcadores para ver detalhes.</div>' +
      '</div>' +
      '<button type="button" class="btn btn-outline no-print" id="mobile-map-toggle" data-show-map-day="' + day.id + '">Ver mapa do dia</button>' +
      '</div></div>';

    // Restaurantes
    html += '<h3 class="sub-block-title" id="rest-' + day.id + '">Onde comer <span class="count">sugestões próximas do roteiro do dia</span></h3>' +
      '<div class="rest-flex-msg"><span class="icon" aria-hidden="true">🍽️</span><div>' +
      '<strong>Os restaurantes são apenas sugestões!</strong> Podemos decidir na hora e comer algo simples perto de onde estivermos.' +
      '</div></div>' +
      '<p class="card-desc" style="margin:0 0 14px">Sem compromisso: se preferirmos, podemos simplesmente escolher algo por perto na hora. Os votos servem só para ver o que interessa ao grupo.</p>';

    html += '<div class="results-grid" style="margin-bottom:18px">';
    (day.restaurants || []).forEach((rid) => { html += restaurantCard(rid, day); });
    html += '</div>';
    (day.extraRestaurants || []).forEach((t) => {
      html += '<div class="notice notice-green"><span class="icon" aria-hidden="true">💡</span><div>' + esc(t) + '</div></div>';
    });

    if (day.id === 'd2') {
      html += '<div class="notice notice-green"><span class="icon" aria-hidden="true">🏠</span><div><strong>Jantar de família:</strong> jantar na minha casa com a minha família — jantar ja combinado com eles, so voces me confirmarem.</div></div>';
    }

    html += commentsHtml(day.id);
    sec.innerHTML = html;
    return sec;
  }

  /* ---------------- Navegação de dias ---------------- */

  function buildDayNav() {
    const nav = $('#day-nav');
    nav.innerHTML = D.days.map((d, i) =>
      '<button type="button" class="day-tab" role="tab" id="tab-' + d.id + '" data-day="' + d.id + '" aria-selected="' + (i === 0) + '" aria-controls="day-' + d.id + '">' +
      '<span class="dow">' + esc(d.dow) + '</span> · ' + esc(d.dateLabel.replace(' de dezembro de 2026', '/12')) + '</button>').join('');
  }

  function selectDay(dayId, opts) {
    currentDay = dayId;
    $$('.day-tab').forEach((t) => t.setAttribute('aria-selected', String(t.dataset.day === dayId)));
    $$('.day-section').forEach((s) => s.classList.toggle('active', s.id === 'day-' + dayId));
    const mapEl = document.getElementById('map-' + dayId);
    const holder = mapEl && mapEl.closest('.map-card');
    if (!mapEl || !holder) return;
    // Desktop: o mapa abre sob demanda, pelo painel lateral (hover/click no trilho).
    if (!window.matchMedia('(max-width: 999px)').matches) return;
    // Mobile: mapa fica oculto até o botão "Ver mapa do dia"
    holder.style.display = (opts && opts.showMap) ? '' : 'none';
    if (opts && opts.showMap) {
      window.SPMaps.renderDay(dayId, mapEl);
      if (opts.scroll) holder.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  /* ---------- Painel do mapa (desktop): trilho retrátil ---------- */

  const DESKTOP_MQ = window.matchMedia('(min-width: 1000px)');

  function railColOf(dayId) { return document.querySelector('[data-map-col="' + dayId + '"]'); }

  function expandMap(dayId, on) {
    const col = railColOf(dayId);
    if (!col) return;
    col.classList.toggle('expanded', !!on);
    const rail = $('.map-rail', col);
    if (rail) rail.setAttribute('aria-expanded', String(!!on));
    if (on) {
      // Lazy: inicializa o mapa só na primeira expansão; depois, só ajusta o tamanho
      const el = document.getElementById('map-' + dayId);
      if (el && !window.SPMaps.isRendered(dayId)) window.SPMaps.renderDay(dayId, el);
      setTimeout(() => window.SPMaps.invalidate(dayId), 300); // após a transição CSS
    }
  }

  function wireMapRail() {
    // Hover abre; ao sair, recolhe após uma pequena pausa
    document.addEventListener('mouseover', (e) => {
      if (!DESKTOP_MQ.matches) return;
      const col = e.target.closest('[data-map-col]');
      if (col && !col.classList.contains('expanded')) {
        clearTimeout(col._collapseT);
        expandMap(col.dataset.mapCol, true);
      }
    });
    document.addEventListener('mouseout', (e) => {
      if (!DESKTOP_MQ.matches) return;
      const col = e.target.closest('[data-map-col]');
      if (!col || col.contains(e.relatedTarget) || col.dataset.pinned === '1') return;
      clearTimeout(col._collapseT);
      col._collapseT = setTimeout(() => {
        if (col.dataset.pinned !== '1' && !col.matches(':hover')) expandMap(col.dataset.mapCol, false);
      }, 380);
    });
  }

  function renderGeneralComments() {
    const list = $('#general-comments-list');
    if (!list) return;
    list.innerHTML = Store.getComments('general').map((c) =>
      '<div class="comment-item">' + esc(c.text) +
      '<div class="c-meta">comentário anônimo · ' + new Date(c.createdAt || c.created_at).toLocaleString('pt-BR') + '</div></div>').join('');
  }

  /* ---------------- Resultados coletivos ---------------- */

  function classify(t) {
    const total = t.love + t.maybe + t.skip;
    if (total < 2) return null; // um voto só ainda não mostra tendência
    if (t.love === total && total >= 3) return { cat: 'all', label: 'Favorito de todos' };
    if (t.love >= 2 && t.skip === 0) return { cat: 'group', label: 'Favorito do grupo' };
    if (t.love >= 2 && t.skip >= 2) return { cat: 'mixed', label: 'Opiniões divididas' };
    if (t.skip >= 2) return { cat: 'skip', label: 'Provavelmente dispensável' };
    if (t.love >= 2 && t.maybe >= 2) return { cat: 'mixed', label: 'Opiniões divididas' };
    return null;
  }

  function renderResults() {
    const wrap = $('#results-grid');
    if (!wrap) return;
    const tallies = Store.getTallies();
    const groups = { all: [], group: [], mixed: [], skip: [] };
    const consider = (id) => {
      const t = tallies[id];
      if (!t) return;
      const c = classify(t);
      if (c) groups[c.cat].push({ id, t, label: c.label });
    };
    D.attractionsList.forEach((a) => consider(a.id));
    D.restaurantsList.forEach((r) => consider(r.id));

    const li = (x) => '<li><span class="r-name">' + esc(D.itemName(x.id)) + '</span><span class="r-val">' + x.t.love + '♥ · ' + x.t.maybe + '? · ' + x.t.skip + '✕</span></li>';
    const list = (arr) => arr.length ? '<ul class="result-list">' + arr.map(li).join('') + '</ul>' : '<p class="result-empty">Ainda sem avaliações suficientes.</p>';

    // Passeio preferido do dia 29
    const d4 = D.days[3];
    const outingVotes = d4.outings.map((id) => ({ id, t: tallies[id] || { love: 0, maybe: 0, skip: 0 } }));
    const maxLove = Math.max(...outingVotes.map((o) => o.t.love));
    const top = maxLove > 0 ? outingVotes.filter((o) => o.t.love === maxLove) : [];
    let outingHtml;
    if (!top.length) {
      outingHtml = '<p class="result-empty">Ninguém votou ainda — vote nas opções do dia 29.</p>';
    } else if (top.length > 1) {
      outingHtml = '<p><strong>Empate!</strong> ' + top.map((o) => esc(D.itemName(o.id)) + ' (' + o.t.love + '♥)').join(' · ') + '</p>';
    } else {
      outingHtml = '<p><strong>' + esc(D.itemName(top[0].id)) + '</strong> lidera com ' + top[0].t.love + ' voto(s) "quero muito".</p>';
    }

    // Dias com muitas atividades propostas
    const busy = D.days
      .map((d) => ({ day: d, n: (d.attractions || []).length + (d.alternatives || []).length }))
      .filter((x) => x.n >= 6)
      .map((x) => '<li><span class="r-name">' + esc(x.day.dow + ', ' + x.day.dateLabel) + '</span><span class="r-val">' + x.n + ' opções no mesmo dia</span></li>')
      .join('');

    wrap.innerHTML =
      '<div class="result-card"><h3>❤️ <span class="badge-cat badge-all">Favorito de todos</span></h3>' + list(groups.all) + '</div>' +
      '<div class="result-card"><h3>👍 <span class="badge-cat badge-group">Favorito do grupo</span></h3>' + list(groups.group) + '</div>' +
      '<div class="result-card"><h3>🤔 <span class="badge-cat badge-mixed">Opiniões divididas</span></h3>' + list(groups.mixed) + '</div>' +
      '<div class="result-card"><h3>🙅 <span class="badge-cat badge-skip">Provavelmente dispensável</span></h3>' + list(groups.skip) + '</div>' +
      '<div class="result-card"><h3>🌳 Saída preferida de 29/12</h3>' + outingHtml + '</div>' +
      '<div class="result-card"><h3>📅 Dias cheios de opções</h3>' + (busy ? '<ul class="result-list">' + busy + '</ul>' : '<p class="result-empty">Nenhum dia sobrecarregado.</p>') + '</div>';
  }

  /* ---------------- Resumo / exportação ---------------- */

  function buildSummaryText() {
    const tallies = Store.getTallies();
    const org = Store.getOrganizerState();
    const lines = [];
    lines.push('SÃO PAULO, EM FAMÍLIA — 26 a 30 de dezembro de 2026');
    lines.push('Hotel: Rua Martinho Prado, 173, Consolação');
    lines.push('Chegada: 26/12 às 10h30 · Volta: 30/12 às 15h50 (Vitória)');
    lines.push('');
    D.days.forEach((d) => {
      lines.push('--- ' + d.dow.toUpperCase() + ', ' + d.dateLabel.toUpperCase() + ': ' + d.title.toUpperCase() + ' ---');
      (d.logistics || []).forEach((l) => lines.push('[COMBINADO] ' + l));
      (d.attractions || []).forEach((id) => {
        const st = (org.statuses || {})[id];
        if (st === 'removed') return;
        const t = tallies[id];
        const tag = st === 'confirmed' ? '[CONFIRMADO]' : ((D.attractions[id].status !== 'suggested' || st === 'optional') ? '[OPCIONAL]' : '[SUGERIDO]');
        const votes = t ? ' (♥' + t.love + ' ?' + t.maybe + ' ✕' + t.skip + ')' : '';
        lines.push(tag + ' ' + D.itemName(id) + votes);
      });
      (d.alternatives || []).forEach((id) => {
        const t = tallies[id];
        const votes = t ? ' (♥' + t.love + ' ?' + t.maybe + ' ✕' + t.skip + ')' : '';
        lines.push('[ALTERNATIVA] ' + D.itemName(id) + votes);
      });
      if (d.isOutingChoice) {
        d.outings.forEach((id) => {
          const t = tallies[id] || { love: 0, maybe: 0, skip: 0 };
          lines.push('[PLANO 29/12] ' + D.itemName(id) + ' (♥' + t.love + ' ?' + t.maybe + ' ✕' + t.skip + ')');
        });
      }
      (d.restaurants || []).forEach((rid) => {
        const st = (org.statuses || {})[rid];
        if (st === 'removed') return;
        const r = D.restaurants[rid];
        const t = tallies[rid];
        const votes = t ? ' (♥' + t.love + ' ?' + t.maybe + ' ✕' + t.skip + ')' : '';
        lines.push('[RESTAURANTE · ' + r.price + '] ' + r.name + ' — ' + (r.neighborhood || '') + votes);
      });
      lines.push('');
    });
    const comments = Store.getComments();
    if (comments.length) {
      lines.push('--- COMENTÁRIOS ANÔNIMOS ---');
      comments.forEach((c) => lines.push('[' + (c.dayId || c.day_id) + '] ' + c.text));
    }
    lines.push('');
    lines.push('Gerado em ' + new Date().toLocaleString('pt-BR'));
    return lines.join('\n');
  }

  function download(filename, text, mime) {
    const blob = new Blob([text], { type: mime || 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 500);
  }

  /* ---------------- Organizador ---------------- */

  async function sha256Hex(text) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
  }

  function applyOrganizerUI() {
    document.body.classList.toggle('organizer', organizer);
    $('#organizer-bar').classList.toggle('open', organizer);
    $('#btn-organizer').style.display = organizer ? 'none' : '';
    renderAllDays();
  }

  function updateOrganizerState(mutator) {
    Store.setOrganizerState((st) => {
      const next = mutator(Object.assign({ statuses: {}, order: {}, notes: {}, finalOuting: null }, st));
      return next;
    });
    renderAllDays();
    refreshAllCounts();
  }

  /* ---------------- Render geral ---------------- */

  function renderAllDays() {
    const wrap = $('#days');
    wrap.innerHTML = '';
    D.days.forEach((day) => {
      // Ordem ajustada pelo organizador
      const savedOrder = (Store.getOrganizerState().order || {})[day.id];
      if (savedOrder && Array.isArray(savedOrder.attractions)) {
        const valid = savedOrder.attractions.filter((id) => day.attractions.includes(id));
        const missing = day.attractions.filter((id) => !valid.includes(id));
        day.attractions = valid.concat(missing);
      }
      wrap.appendChild(renderDaySection(day));
    });
    wireFeedback(wrap);
    refreshAllCounts();
  }

  /* ---------------- Eventos globais ---------------- */

  function wireGlobal() {
    wireMapRail();

    // Carrossel de fotos e lightbox
    document.addEventListener('click', (e) => {
      const dot = e.target.closest('.car-dot');
      if (dot) { carSetIndex(dot.dataset.car, parseInt(dot.dataset.idx, 10)); return; }
      const btn = e.target.closest('.car-btn');
      if (btn) {
        const car = document.querySelector('[data-carousel="' + btn.dataset.car + '"]');
        if (!car) return;
        const cur = $$('.car-slide', car).findIndex((s) => s.classList.contains('on'));
        carSetIndex(btn.dataset.car, cur + parseInt(btn.dataset.dir, 10));
        return;
      }
      const slide = e.target.closest('.car-slide');
      if (slide) {
        const car = slide.closest('[data-carousel]');
        if (car && carRegistry[car.dataset.carousel]) {
          openLightbox(car.dataset.carousel, parseInt(slide.dataset.idx, 10));
        }
      }
    });
    document.addEventListener('keydown', (e) => {
      if (!lbEl || !lbEl.classList.contains('open')) return;
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowLeft') lbMove(-1);
      else if (e.key === 'ArrowRight') lbMove(1);
    });

    // Navegação de dias
    $('#day-nav').addEventListener('click', (e) => {
      const t = e.target.closest('.day-tab');
      if (t) selectDay(t.dataset.day);
    });
    $('#day-nav').addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const tabs = $$('.day-tab');
      const i = tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true');
      const n = (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      tabs[n].focus();
      selectDay(tabs[n].dataset.day);
    });

    // Filtros de mapa
    document.addEventListener('click', (e) => {
      // Trilho do mapa (desktop): clique fixa o painel aberto; clicar de novo solta
      const rail = e.target.closest('[data-rail]');
      if (rail) {
        const col = rail.closest('[data-map-col]');
        if (!col) return;
        if (col.dataset.pinned === '1') {
          col.dataset.pinned = '0';
          expandMap(rail.dataset.rail, false);
        } else {
          col.dataset.pinned = '1';
          expandMap(rail.dataset.rail, true);
        }
        return;
      }
      const f = e.target.closest('[data-map-filter]');
      if (f) {
        const dayId = f.dataset.mapDay;
        $$('[data-map-filter][data-map-day="' + dayId + '"]').forEach((b) => b.setAttribute('aria-pressed', String(b === f)));
        window.SPMaps.setFilter(dayId, f.dataset.mapFilter);
        return;
      }
      // Botão mobile "ver mapa do dia"
      const m = e.target.closest('#mobile-map-toggle, [data-show-map-day]');
      if (m) {
        selectDay(m.dataset.mapDay || m.dataset.showMapDay, { showMap: true, scroll: true });
        return;
      }
      // Link "ver no roteiro" a partir do popup do mapa
      const link = e.target.closest('[data-scroll-card]');
      if (link) {
        const card = document.getElementById('card-' + link.dataset.scrollCard);
        if (card) {
          setTimeout(() => card.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80);
        }
      }
    });

    // CTA do hero
    $('#hero-cta').addEventListener('click', () => {
      $('#roteiro').scrollIntoView({ behavior: 'smooth' });
    });
    $('#btn-jump-results').addEventListener('click', () => {
      $('#resultados').scrollIntoView({ behavior: 'smooth' });
    });

    // Comentários
    document.addEventListener('submit', async (e) => {
      const form = e.target.closest('[data-comment-day]');
      if (!form) return;
      e.preventDefault();
      const ta = $('textarea', form);
      if (!ta.value.trim()) return;
      try {
        await Store.addComment(form.dataset.commentDay, ta.value);
        ta.value = '';
        toast('Sugestão anônima enviada. Obrigado!');
        renderAllDays();
      } catch (err) {
        toast('Não foi possível enviar: ' + (err.message || err));
      }
    });

    // Botões da barra superior
    $('#btn-copy').addEventListener('click', async () => {
      const ok = await copyText(buildSummaryText());
      toast(ok ? 'Resumo copiado para a área de transferência!' : 'Não foi possível copiar automaticamente.');
    });
    $('#btn-print').addEventListener('click', () => window.print());
    $('#btn-export-json').addEventListener('click', async () => {
      download('avaliacoes-sao-paulo.json', await Store.exportJSON(), 'application/json');
    });
    $('#btn-export-csv').addEventListener('click', async () => {
      download('avaliacoes-sao-paulo.csv', await Store.exportCSV(), 'text/csv;charset=utf-8');
    });
    $('#btn-reset').addEventListener('click', async () => {
      if (confirm('Apagar TODAS as avaliações e comentários salvos neste navegador? Esta ação não pode ser desfeita.')) {
        try {
          await Store.resetAll();
          renderAllDays();
          toast('Avaliações apagadas.');
        } catch (err) {
          toast(err.message || 'Não foi possível apagar os dados.');
        }
      }
    });

    // Organizador: abrir diálogo
    $('#btn-organizer').addEventListener('click', () => $('#organizer-dialog').showModal());
    $('#org-cancel').addEventListener('click', () => $('#organizer-dialog').close());
    $('#org-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const pin = $('#org-pin').value;
      const hash = await sha256Hex(pin);
      if (hash === (window.SP_CONFIG.organizerPinHash || '')) {
        organizer = true;
        if (Store.name === 'supabase' && Store.saveOrganizerState) {
          // no modo compartilhado, o PIN também é verificado no banco
          window._orgPin = pin;
        }
        $('#organizer-dialog').close();
        $('#org-pin').value = '';
        applyOrganizerUI();
        toast('Modo organizador ativado.');
      } else {
        toast('PIN incorreto.');
      }
    });
    $('#btn-exit-organizer').addEventListener('click', () => {
      organizer = false;
      applyOrganizerUI();
    });

    // Controles do organizador nos cartões
    document.addEventListener('click', async (e) => {
      const stBtn = e.target.closest('[data-org-status]');
      if (stBtn) {
        const id = stBtn.dataset.orgItem;
        const v = stBtn.dataset.orgStatus;
        const cur = (Store.getOrganizerState().statuses || {})[id];
        const nextVal = cur === v ? null : v;
        updateOrganizerState((st) => {
          if (nextVal) st.statuses[id] = nextVal; else delete st.statuses[id];
          return st;
        });
        if (Store.name === 'supabase' && window._orgPin) {
          try { await Store.saveOrganizerState(Store.getOrganizerState(), window._orgPin); }
          catch (err) { toast('Erro ao salvar no servidor: ' + err.message); }
        }
        return;
      }
      const edBtn = e.target.closest('[data-org-edit]');
      if (edBtn) {
        const id = edBtn.dataset.orgEdit;
        const cur = (Store.getOrganizerState().notes || {})[id] || D.itemName(id);
        const val = prompt('Novo texto/descrição para este item:', cur);
        if (val !== null) {
          updateOrganizerState((st) => {
            if (val.trim()) st.notes[id] = val.trim(); else delete st.notes[id];
            return st;
          });
          if (Store.name === 'supabase' && window._orgPin) {
            try { await Store.saveOrganizerState(Store.getOrganizerState(), window._orgPin); }
            catch (err) { toast('Erro ao salvar no servidor: ' + err.message); }
          }
        }
        return;
      }
      const mv = e.target.closest('[data-move]');
      if (mv) {
        const day = D.days.find((d) => d.id === mv.dataset.day);
        const listName = mv.dataset.move; // 'attractions'
        const list = day[listName];
        const i = parseInt(mv.dataset.idx, 10);
        const j = i + parseInt(mv.dataset.dir, 10);
        if (j < 0 || j >= list.length) return;
        const copy = list.slice();
        const tmp = copy[i]; copy[i] = copy[j]; copy[j] = tmp;
        updateOrganizerState((st) => {
          st.order = st.order || {};
          st.order[day.id] = Object.assign({}, st.order[day.id]);
          st.order[day.id][listName] = copy;
          return st;
        });
      }
    });

    // Botão "selecionar passeio final" do dia 29 (organizador)
    document.addEventListener('change', (e) => {
      if (e.target.id !== 'final-outing') return;
      updateOrganizerState((st) => { st.finalOuting = e.target.value || null; return st; });
    });

    // Sincronização entre abas / dispositivos
    Store.onChange(() => { renderAllDays(); });
  }

  /* ---------------- Boot ---------------- */

  async function boot() {
    // espera o provider Supabase carregar (se configurado)
    if (window.SPStorageReady && window.SPStorageReady.then) {
      try { await Promise.race([window.SPStorageReady, new Promise((r) => setTimeout(r, 4000))]); }
      catch (e) { console.warn('Supabase indisponível, usando modo demo.', e); }
    }

    $('#hero-img').src = D.trip.heroImage;
    buildDayNav();
    renderAllDays();

    // Modo demo/compartilhado — aviso honesto
    const demo = Store.name !== 'supabase';
    const banner = $('#storage-banner');
    banner.style.display = '';
    banner.innerHTML = demo
      ? '<div class="notice" style="margin:0"><span class="icon" aria-hidden="true">🔒</span><div><strong>Modo demonstração:</strong> as avaliações ficam salvas <strong>apenas neste navegador</strong> (localStorage) e <strong>não sincronizam</strong> entre dispositivos. Para votação compartilhada da família, configure o Supabase seguindo o README.</div></div>'
      : '<div class="notice notice-green" style="margin:0"><span class="icon" aria-hidden="true">🌐</span><div><strong>Votação compartilhada ativa:</strong> as avaliações de todos aparecem aqui em tempo real, sem cadastro e sem coletar nomes ou e-mails.</div></div>';

    wireGlobal();
    selectDay('d1');
    renderResults();
  }

  window.SPApp = { currentDay: () => currentDay };
  document.addEventListener('DOMContentLoaded', boot);
})();
