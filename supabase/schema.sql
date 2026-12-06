-- ============================================================
-- Supabase: tabelas, Row Level Security e função do organizador
-- Cole e execute este script no SQL Editor do projeto Supabase.
-- ============================================================

-- Votos anônimos (um voto por item por navegador; pode ser alterado)
create table if not exists public.votes (
  item_id    text        not null,
  browser_id uuid        not null default gen_random_uuid(),
  value      text        not null check (value in ('love', 'maybe', 'skip')),
  updated_at timestamptz not null default now(),
  primary key (item_id, browser_id)
);

-- Comentários anônimos
create table if not exists public.comments (
  id         uuid        not null default gen_random_uuid() primary key,
  day_id     text        not null default 'general',
  text       text        not null check (char_length(text) between 1 and 2000),
  created_at timestamptz not null default now()
);

-- Estado do organizador (itinerário oficial): leitura pública,
-- escrita SOMENTE através da função abaixo, que exige o PIN.
create table if not exists public.organizer_state (
  id         integer primary key default 1 check (id = 1),
  state      jsonb       not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Segredo do organizador: guardamos apenas o HASH SHA-256 do PIN.
-- Esta tabela não tem nenhuma policy de leitura — nem mesmo anônimos
-- podem ver o hash.
create table if not exists public.organizer_secret (
  id         integer primary key default 1 check (id = 1),
  token_hash text       not null
);

-- Extensão para digest() (hash no banco)
create extension if not exists pgcrypto;

-- ---------- Row Level Security ----------

alter table public.votes            enable row level security;
alter table public.comments         enable row level security;
alter table public.organizer_state  enable row level security;
alter table public.organizer_secret enable row level security;

-- Votos: qualquer pessoa lê os totais; qualquer pessoa registra/atualiza
-- o próprio voto anônimo (sem identidade — limitação aceita e explicada
-- no README: votos anônimos não podem ser criptograficamente vinculados
-- a uma pessoa sem autenticação).
create policy "leitura pública dos votos" on public.votes
  for select using (true);
create policy "inserir voto anônimo" on public.votes
  for insert with check (char_length(value::text) > 0);
create policy "atualizar voto anônimo" on public.votes
  for update using (true) with check (true);
create policy "remover voto anônimo" on public.votes
  for delete using (true);

-- Comentários: leitura pública; criação anônima com limite de tamanho
-- já garantido pelo CHECK da tabela.
create policy "leitura pública dos comentários" on public.comments
  for select using (true);
create policy "criar comentário anônimo" on public.comments
  for insert with check (true);

-- Estado do organizador: leitura pública (todos veem o itinerário
-- oficial), escrita apenas via função security definer.
create policy "leitura pública do estado" on public.organizer_state
  for select using (true);

-- organizer_secret: sem policies → inacessível para anon/authenticated.

-- ---------- Função do organizador (protegida no banco) ----------

-- Cadastra/atualiza o hash do PIN (execute UMA vez, com o PIN escolhido).
-- Exemplo para o PIN "2026": sha256 binário em hex é
-- '158a323a7ba44870f23d96f1516dd70aa48e9a72db4ebb026b0a89e212a208ab'
-- Gere o seu com: select encode(digest('seu-pin','sha256'),'hex');
create or replace function public.set_organizer_pin(p_token text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Permissão restrita: só o *dono do projeto* (postgres/service_role)
  -- pode rodar esta função no painel.
  if current_user not in ('postgres', 'service_role') then
    raise exception 'Somente o administrador do projeto pode definir o PIN.';
  end if;
  insert into public.organizer_secret (id, token_hash)
  values (1, encode(digest(p_token, 'sha256'), 'hex'))
  on conflict (id) do update set token_hash = excluded.token_hash;
end;
$$;

revoke all on function public.set_organizer_pin(text) from anon, authenticated;
-- (permanece executável apenas por postgres/service_role no painel)

-- Salva o estado do organizador exigindo o PIN correto.
create or replace function public.save_organizer_state(p_token text, p_state jsonb)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_token is null or not exists (
    select 1 from public.organizer_secret
    where token_hash = encode(digest(p_token, 'sha256'), 'hex')
  ) then
    raise exception 'PIN do organizador incorreto.';
  end if;
  insert into public.organizer_state (id, state, updated_at)
  values (1, p_state, now())
  on conflict (id) do update
    set state = excluded.state, updated_at = now();
end;
$$;

revoke all on function public.save_organizer_state(text, jsonb) from public;
grant execute on function public.save_organizer_state(text, jsonb) to anon;

-- ---------- Tempo real ----------
alter publication supabase_realtime add table public.votes;
alter publication supabase_realtime add table public.comments;
