/* ============================================================
   storage.js — Persistência anônima dos comentários e sugestões
   ------------------------------------------------------------
   ARQUITETURA: sem backend configurado, os dados ficam no
   localStorage deste navegador. Isso significa que as sugestões
   NÃO sincronizam automaticamente entre dispositivos diferentes.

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
        comments: parsed.comments || [], // { id, dayId|general, text, createdAt }
        organizer: parsed.organizer || {} // { statuses: {...}, order: {...}, finalOuting, notes: {...}, unlocked }
      };
    } catch (e) {
      console.warn('Falha ao ler dados salvos:', e);
      return { comments: [], organizer: {} };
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
      const rows = [['tipo', 'id', 'comentario', 'data']];
      store.comments.forEach((c) => {
        rows.push(['comentario', c.dayId, c.text, c.createdAt]);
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
  //   addComment, getComments, setOrganizerState, getOrganizerState,
  //   exportJSON, exportCSV, resetAll, onChange
  // e atribua: window.SPStorage = MeuProviderSupabase;
})();
