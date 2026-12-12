/* ============================================================
   config.js — Configuração do aplicativo
   ------------------------------------------------------------
   Este arquivo é gerado automaticamente pelo GitHub Actions a
   partir dos *secrets* do repositório (SUPABASE_URL e
   SUPABASE_ANON_KEY). Em ambiente local, pode ser editado à mão.

   IMPORTANTE: use APENAS a chave anônima (publishable) do
   Supabase — nunca a service_role. A segurança de escrita é
   garantida por Row Level Security no banco (ver supabase/schema.sql).

   Sem Supabase configurado, o site funciona em MODO DEMO:
   as sugestões ficam apenas no localStorage deste navegador e
   NÃO são compartilhadas entre dispositivos.
   ============================================================ */

window.SP_CONFIG = {
  supabaseUrl: '',
  supabaseAnonKey: '',
  // Hash SHA-256 do PIN do organizador (padrão em demo: "2026").
  // Para trocar o PIN, gere: sha256hex("seu pin") e cole aqui.
  organizerPinHash: '158a323a7ba44870f23d96f1516dd70aa48e9a72db4ebb026b0a89e212a208ab'
};
