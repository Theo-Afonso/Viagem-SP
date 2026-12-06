/* ============================================================
   storage.js — Persistência anônima das avaliações e comentários
   ------------------------------------------------------------
   ARQUITETURA: sem backend configurado, os dados ficam no
   localStorage deste navegador. Isso significa que o feedback
   NÃO sincroniza automaticamente entre dispositivos diferentes.

   O módulo expõe uma interface única (FeedbackProvider). Para
   ativar persistência compartilhada (ex.: Supabase), basta
   implementar a mesma interface com o backend desejado e
   registrar o novo provider abaixo — nenhuma outra parte do
   aplicativo precisa mudar.
   ============================================================ */

(function () {
  'use strict';

  const STORE_KEY = 'sp-em-familia-feedback-v1';
  const META_KEY = 'sp-em-familia-meta-v1';

  const listeners = [];

  function loadStore() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return {
        votes: parsed.votes || {},      // { "att-masp": "love" | "maybe" | "skip" }
        comments: parsed.comments || [], // { id, dayId|general, text, createdAt }
        organizer: parsed.organizer || {} // { statuses: {...}, order: {...}, finalOuting, notes: {...}, unlocked }
      };
    } catch (e) {
      console.warn('Falha ao ler dados salvos:', e);
      return { votes: {}, comments: [], organizer: {} };
    }
  }

  function saveStore(store) {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(store));
    } catch (e) {
      console.warn('Falha ao salvar dados:', e);
    }
    listeners.forEach((fn) => fn(store));
  }

  const LocalProvider = {
    name: 'local',

    /** Voto anônimo de um item. value: 'love' | 'maybe' | 'skip' | null (limpar) */
    setVote(itemId, value) {
      const store = loadStore();
      if (value) store.votes[itemId] = value;
      else delete store.votes[itemId];
      saveStore(store);
    },

    /** Votos agregados por item: { love, maybe, skip } */
    getTallies() {
      const store = loadStore();
      const tallies = {};
      Object.entries(store.votes).forEach(([id, v]) => {
        if (!tallies[id]) tallies[id] = { love: 0, maybe: 0, skip: 0 };
        if (tallies[id][v] !== undefined) tallies[id][v] += 1;
      });
      return tallies;
    },

    /** Voto "deste navegador" — usado apenas para marcar o botão ativo.
        Não existe identidade de participante; um navegador = um voto ativo por item. */
    getMyVote(itemId) {
      return loadStore().votes[itemId] || null;
    },

    addComment(dayId, text) {
      const store = loadStore();
      const meta = JSON.parse(localStorage.getItem(META_KEY) || '{}');
      const n = (meta.commentSeq || 0) + 1;
      meta.commentSeq = n;
      localStorage.setItem(META_KEY, JSON.stringify(meta));
      store.comments.push({
        id: 'c' + n + '-' + Math.floor(performance.now() % 1e7).toString(36),
        dayId: dayId || 'general',
        text: text.trim(),
        createdAt: new Date().toISOString()
      });
      saveStore(store);
    },

    getComments(dayId) {
      const store = loadStore();
      const list = dayId ? store.comments.filter((c) => c.dayId === dayId) : store.comments.slice();
      return list.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    },

    /** Alterações do organizador (status, ordem, passeio final, notas) */
    setOrganizerState(mutator) {
      const store = loadStore();
      store.organizer = mutator(store.organizer || {}) || store.organizer;
      saveStore(store);
    },

    getOrganizerState() {
      return loadStore().organizer || {};
    },

    /** Exporta todos os dados coletados (JSON) */
    exportJSON() {
      const store = loadStore();
      return JSON.stringify({ exportedAt: new Date().toISOString(), provider: this.name, ...store }, null, 2);
    },

    exportCSV() {
      const store = loadStore();
      const rows = [['tipo', 'id', 'item', 'voto_ou_comentario', 'data']];
      Object.entries(store.votes).forEach(([id, v]) => {
        rows.push(['voto', id, window.SPData ? window.SPData.itemName(id) : '', v, '']);
      });
      store.comments.forEach((c) => {
        rows.push(['comentario', c.dayId, '', c.text, c.createdAt]);
      });
      return rows
        .map((r) => r.map((cell) => '"' + String(cell).replace(/"/g, '""') + '"').join(','))
        .join('\n');
    },

    resetAll() {
      localStorage.removeItem(STORE_KEY);
      localStorage.removeItem(META_KEY);
      saveStore(loadStore());
    },

    /** Notifica quando outro documento (outra aba) altera os dados */
    onChange(fn) {
      listeners.push(fn);
      window.addEventListener('storage', (e) => {
        if (e.key === STORE_KEY) fn(loadStore());
      });
    }
  };

  window.SPStorage = LocalProvider;

  // Para integrar um backend compartilhado (ex.: Supabase), implemente:
  //   setVote, getTallies, getMyVote, addComment, getComments,
  //   setOrganizerState, getOrganizerState, exportJSON, exportCSV,
  //   resetAll, onChange
  // e atribua: window.SPStorage = MeuProviderSupabase;
})();
