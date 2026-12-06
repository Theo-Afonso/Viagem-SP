/* ============================================================
   maps.js — Mapas interativos por dia (Leaflet + tiles locais)
   - Cada dia tem seu próprio mapa, com apenas os locais do dia.
   - Tiles raster servidos do PRÓPRIO site (pasta tiles/, zoom
     13–16, gerada por tools/fetch-tiles.sh) — NENHUM request a
     servidor de mapas externo. Dados © OpenStreetMap contributors.
   - Marcadores distintos: atração (numerada), alternativa,
     restaurante e hotel.
   - Filtros: Atrações / Restaurantes / Tudo.
   - Sem serviço de roteamento configurado: os números indicam
     apenas a sequência sugerida de visitas — NÃO são rotas de
     navegação nem tempos de trajeto.
   ============================================================ */

(function () {
  'use strict';

  const MAP_FILTERS = { all: 'Tudo', attractions: 'Atrações', restaurants: 'Restaurantes' };
  const MAX_ZOOM = 16; // zoom máximo coberto pelos tiles locais

  const state = {}; // dayId -> { map, layerGroups, filter, markers }

  function markerStyle(kind, seq) {
    if (kind === 'restaurant') {
      return { cls: 'mk mk-restaurant', html: '🍴', label: 'Restaurante' };
    }
    if (kind === 'alternative') {
      return { cls: 'mk mk-alternative', html: seq || '✦', label: 'Alternativa' };
    }
    if (kind === 'hotel') {
      return { cls: 'mk mk-hotel', html: '🏠', label: 'Hotel' };
    }
    return { cls: 'mk mk-attraction', html: seq || '•', label: 'Atração' };
  }

  function makeIcon(kind, seq) {
    const s = markerStyle(kind, seq);
    return L.divIcon({
      className: '',
      html: '<div class="' + s.cls + '" role="img" aria-label="' + s.label + '">' + s.html + '</div>',
      iconSize: [30, 30],
      iconAnchor: [15, 15],
      popupAnchor: [0, -16]
    });
  }

  function feedbackSummaryHtml(id) {
    const t = window.SPStorage.getTallies()[id];
    if (!t || (t.love + t.maybe + t.skip) === 0) {
      return '<div class="m-fb">Ainda sem avaliações</div>';
    }
    const bits = [];
    if (t.love) bits.push('<span class="dot dot-love"></span>' + t.love + ' querem muito');
    if (t.maybe) bits.push('<span class="dot dot-maybe"></span>' + t.maybe + ' em dúvida');
    if (t.skip) bits.push('<span class="dot dot-skip"></span>' + t.skip + ' preferem não');
    return '<div class="m-fb">' + bits.join(' · ') + '</div>';
  }

  function popupHtml(entry) {
    const isRest = entry.kind === 'restaurant';
    const item = isRest ? window.SPData.restaurants[entry.id] : window.SPData.attractions[entry.id];
    if (!item) return '';
    const cat = isRest
      ? (item.cuisine || '') + (item.price ? ' · ' + item.price : '')
      : (item.category || '');
    const desc = isRest ? item.desc : item.desc;
    const hours = item.hours ? '<div class="m-addr">🕘 ' + item.hours + '</div>' : '';
    const optNote = (!isRest && item.note) ? '<div class="m-addr">ℹ️ ' + item.note + '</div>' : '';
    const fit = isRest && item.fit && item.fit[currentDayId()] ? '<div class="m-desc">' + item.fit[currentDayId()] + '</div>' : '';
    return '<div class="mpop">' +
      '<div class="m-cat">' + cat + '</div>' +
      '<h4>' + item.name + '</h4>' +
      (item.address ? '<div class="m-addr">' + item.address + '</div>' : '') +
      '<div class="m-desc">' + desc + '</div>' +
      fit + hours + optNote +
      feedbackSummaryHtml(entry.id) +
      '<a href="#card-' + entry.id + '" class="m-link" data-scroll-card="' + entry.id + '">Ver no roteiro ↓</a>' +
      '</div>';
  }

  function currentDayId() {
    return window.SPApp ? window.SPApp.currentDay() : 'd1';
  }

  function ensureMap(dayId, el) {
    if (state[dayId]) return state[dayId];
    const map = L.map(el, {
      scrollWheelZoom: false,
      tap: true,
      minZoom: 13,
      maxZoom: MAX_ZOOM
    });
    // Tiles locais: servidos junto com o site, sem request externo
    L.tileLayer('tiles/{z}/{x}/{y}.png', {
      minZoom: 13,
      maxZoom: MAX_ZOOM,
      maxNativeZoom: MAX_ZOOM,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);
    // Mantém a navegação dentro da área coberta pelos tiles locais
    const b = window.SPData && window.SPData.mapBounds;
    if (b) {
      map.setMaxBounds(L.latLngBounds([b.south, b.west], [b.north, b.east]));
      map.options.maxBoundsViscosity = 0.9;
    }
    state[dayId] = {
      map,
      group: L.layerGroup().addTo(map),
      filter: 'all',
      entries: window.SPData.dayMarkers(dayId)
    };
    return state[dayId];
  }

  function renderDay(dayId, el) {
    const st = ensureMap(dayId, el);
    st.group.clearLayers();
    const bounds = [];
    st.entries.forEach((entry) => {
      if (st.filter === 'attractions' && entry.kind === 'restaurant') return;
      if (st.filter === 'restaurants' && entry.kind !== 'restaurant') return;
      // Itens removidos pelo organizador saem do mapa
      const org = window.SPStorage.getOrganizerState();
      if (org.statuses && org.statuses[entry.id] === 'removed') return;

      const seq = entry.kind === 'attraction' && entry.seq ? String(entry.seq) : null;
      const marker = L.marker([entry.lat, entry.lon], { icon: makeIcon(entry.kind, seq) });
      marker._entry = entry;
      marker.bindPopup(() => popupHtml(entry), { maxWidth: 300 });
      marker.addTo(st.group);
      bounds.push([entry.lat, entry.lon]);
    });
    if (bounds.length) {
      st.map.fitBounds(bounds, { padding: [40, 40], maxZoom: 16 });
    } else {
      st.map.setView([-23.55, -46.64], 12);
    }
    setTimeout(() => st.map.invalidateSize(), 60);
  }

  function setFilter(dayId, filter) {
    if (!state[dayId]) return;
    state[dayId].filter = filter;
    const el = document.getElementById('map-' + dayId);
    if (el) renderDay(dayId, el);
  }

  /** Atualiza apenas o conteúdo dos popups abertos (feedback em tempo real) */
  function refreshOpenPopups() {
    Object.values(state).forEach((st) => {
      st.group.eachLayer((layer) => {
        if (layer.isPopupOpen && layer.isPopupOpen() && layer._entry) {
          layer.setPopupContent(popupHtml(layer._entry));
        }
      });
    });
  }

  /** Recalcula o tamanho do mapa (ex.: painel que expandiu/recolheu) */
  function invalidate(dayId) {
    const st = state[dayId];
    if (!st) return;
    st.map.invalidateSize();
  }

  /** Indica se o mapa do dia já foi inicializado (lazy) */
  function isRendered(dayId) {
    const el = document.getElementById('map-' + dayId);
    return !!(el && el._leaflet_id && state[dayId]);
  }

  window.SPMaps = { renderDay, setFilter, FILTER_LABELS: MAP_FILTERS, refreshOpenPopups, invalidate, isRendered };
})();
