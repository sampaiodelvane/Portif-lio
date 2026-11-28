-- Pedidos de orçamento (página /orcamento).
-- Visitante anônimo só INSERE; admin (admin_users) lê e apaga. Sem preços: só o escopo.

create table if not exists public.quote_requests (
  id uuid primary key default gen_random_uuid(),
  -- O pedido inteiro (QuoteInput em src/types/quote.ts), validado no front com Zod.
  payload jsonb not null check (
    jsonb_typeof(payload) = 'object'
    and payload ? 'company'
    and payload ? 'email'
    and payload ? 'kind'
    and pg_column_size(payload) <= 16000
  ),
  created_at timestamptz not null default now()
);

create index if not exists quote_requests_created_at_idx
  on public.quote_requests (created_at desc);

alter table public.quote_requests enable row level security;

create policy "anon pode pedir orçamento"
  on public.quote_requests for insert
  to anon, authenticated
  with check (true);

create policy "admin lê orçamentos"
  on public.quote_requests for select
  to authenticated
  using ((select public.is_admin()));

create policy "admin apaga orçamento"
  on public.quote_requests for delete
  to authenticated
  using ((select public.is_admin()));
