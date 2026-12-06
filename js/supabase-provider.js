/* ============================================================
   supabase-provider.js — Persistência compartilhada (Supabase)
   ------------------------------------------------------------
   Ativa-se automaticamente quando js/config.js tem supabaseUrl
   e supabaseAnonKey preenchidos. Requer supabase/schema.sql
   aplicado no projeto Supabase (tabelas + RLS).

   Privacidade: nenhuma conta, nome ou e-mail. Cada navegador
   gera um identificador aleatório (browser_id) apenas para
   poder alterar o próprio voto depois.
   ============================================================ */

(function () {
  'use strict';

  if (!window.SP_CONFIG || !window.SP_CONFIG.supabaseUrl || !window.SP_CONFIG.supabaseAnonKey || typeof window.supabase === 'undefined') {
    return; // permanece em modo demo (localStorage)
  }

  const BROWSER_KEY = 'sp-em-familia-browser-id';
  function browserId() {
    let id = localStorage.getItem(BROWSER_KEY);
    if (!id) {
      id = (crypto.randomUUID ? crypto.randomUUID() : 'b-' + Date.now() + '-' + Math.random().toString(36).slice(2));
      localStorage.setItem(BROWSER_KEY, id);
    }
    return id;
  }

  const client = window.supabase.createClient(window.SP_CONFIG.supabaseUrl, window.SP_CONFIG.supabaseAnonKey);
  const myVotes = {}; // itemId -> value
  const listeners = [];

  async function fetchAll() {
    const [votesRes, commentsRes] = await Promise.all([
      client.from('votes').select('item_id, browser_id, value'),
      client.from('comments').select('id, day_id, text, created_at')
    ]);
    if (votesRes.error) console.warn(' votos:', votesRes.error.message);
    if (commentsRes.error) console.warn('comentários:', commentsRes.error.message);
    return { votes: votesRes.data || [], comments: commentsRes.data || [] };
  }

  function talliesFrom(rows) {
    const t = {};
    rows.forEach((r) => {
      if (!t[r.item_id]) t[r.item_id] = { love: 0, maybe: 0, skip: 0 };
      if (t[r.item_id][r.value] !== undefined) t[r.item_id][r.value] += 1;
    });
    return t;
  }

  const SupabaseProvider = {
    name: 'supabase',

    async setVote(itemId, value) {
      const bid = browserId();
      myVotes[itemId] = value;
      if (value) {
        const { error } = await client.from('votes').upsert(
          { item_id: itemId, browser_id: bid, value },
          { onConflict: 'item_id,browser_id' }
        );
        if (error) console.warn('Falha ao salvar voto:', error.message);
      } else {
        const { error } = await client.from('votes').delete().match({ item_id: itemId, browser_id: bid });
        if (error) console.warn('Falha ao remover voto:', error.message);
      }
      await this.refresh();
    },

    getTallies() { return this._tallies || {}; },

    getMyVote(itemId) { return myVotes[itemId] || null; },

    async addComment(dayId, text) {
      const { error } = await client.from('comments').insert({ day_id: dayId || 'general', text: text.trim() });
      if (error) { console.warn('Falha ao salvar comentário:', error.message); throw error; }
      await this.refresh();
    },

    getComments(dayId) {
      const list = dayId ? (this._comments || []).filter((c) => c.day_id === dayId) : (this._comments || []).slice();
      return list.sort((a, b) => a.created_at.localeCompare(b.created_at));
    },

    async saveOrganizerState(stateObj, pin) {
      let token = null;
      if (pin) token = await sha256Hex(pin);
      const { data, error } = await client.rpc('save_organizer_state', { p_token: token, p_state: stateObj });
      if (error) throw error;
      await this.refresh();
      return data;
    },

    getOrganizerState() { return this._organizer || {}; },

    /** Atualiza o espelho local do estado; a persistência vai pelo RPC */
    setOrganizerState(mutator) {
      const next = mutator(Object.assign({ statuses: {}, order: {}, notes: {}, finalOuting: null }, this._organizer || {})) || this._organizer;
      this._organizer = next;
      return next;
    },

    async exportJSON() {
      const { votes, comments } = await fetchAll();
      return JSON.stringify({ exportedAt: new Date().toISOString(), provider: 'supabase', votes, comments, organizer: this._organizer || {} }, null, 2);
    },

    async exportCSV() {
      const { votes, comments } = await fetchAll();
      const rows = [['tipo', 'id', 'item', 'valor', 'data']];
      votes.forEach((v) => rows.push(['voto', v.item_id, window.SPData.itemName(v.item_id), v.value, '']));
      comments.forEach((c) => rows.push(['comentario', c.day_id, '', c.text, c.created_at]));
      return rows.map((r) => r.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\n');
    },

    async resetAll() {
      // No modo compartilhado, a limpeza geral requer acesso ao banco
      // pelo painel do Supabase (proteção contra apagões acidentais).
      throw new Error('No modo compartilhado, o apagão geral dos dados é feito no painel do Supabase (Tabela → esvaziar).');
    },

    onChange(fn) { listeners.push(fn); },

    async refresh() {
      const { votes, comments } = await fetchAll();
      this._tallies = talliesFrom(votes);
      const bid = browserId();
      myVotesClear();
      votes.filter((v) => v.browser_id === bid).forEach((v) => { myVotes[v.item_id] = v.value; });
      this._comments = comments;
      try {
        const org = await client.from('organizer_state').select('state').limit(1);
        this._organizer = (org.data && org.data[0] && org.data[0].state) || {};
      } catch (e) { /* tabela pode não existir em modo parcial */ }
      listeners.forEach((fn) => fn());
    },

    async init() {
      await this.refresh();
      // Atualizações em tempo real quando outras pessoas avaliam
      client.channel('sp-familia')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'votes' }, () => this.refresh())
        .on('postgres_changes', { event: '*', schema: 'public', table: 'comments' }, () => this.refresh())
        .subscribe();
    }
  };

  function myVotesClear() { Object.keys(myVotes).forEach((k) => delete myVotes[k]); }

  async function sha256Hex(text) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
  }

  window.SPStorage = SupabaseProvider;
  window.SPStorageReady = SupabaseProvider.init.call(SupabaseProvider);
})();
