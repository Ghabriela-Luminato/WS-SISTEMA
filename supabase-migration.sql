create table if not exists public.usuarios (
  id text primary key,
  usuario text unique not null,
  senha text not null,
  setores jsonb not null default '[]'::jsonb,
  setor text,
  nome_exibicao text,
  codigo_admin text,
  foto_perfil text,
  ativo boolean not null default true,
  criado_em timestamptz not null default now()
);

create table if not exists public.ordens (
  id text primary key,
  dados jsonb not null,
  atualizado_em timestamptz not null default now()
);

create table if not exists public.historico (
  id text primary key,
  dados jsonb not null,
  criado_em timestamptz not null default now()
);

alter table public.usuarios enable row level security;
alter table public.ordens enable row level security;
alter table public.historico enable row level security;

create policy "Acesso publico usuarios" on public.usuarios
for all using (true) with check (true);

create policy "Acesso publico ordens" on public.ordens
for all using (true) with check (true);

create policy "Acesso publico historico" on public.historico
for all using (true) with check (true);
