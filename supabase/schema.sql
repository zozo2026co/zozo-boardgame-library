-- ZOZO: each authenticated visitor owns an independent game collection.
-- Run once in a dedicated Supabase project SQL Editor. No existing tables are dropped.
create table if not exists public.zozo_collections (
  owner_id uuid primary key references auth.users(id) on delete cascade
);
create table if not exists public.zozo_games (
  owner_id uuid not null default auth.uid() references public.zozo_collections(owner_id) on delete cascade,
  game_id text not null,
  game jsonb not null,
  sort_order bigint not null default 0,
  primary key(owner_id, game_id),
  constraint zozo_id_matches check (game->>'id' = game_id),
  constraint zozo_game_object check (jsonb_typeof(game) = 'object')
);
alter table public.zozo_collections enable row level security;
alter table public.zozo_games enable row level security;
revoke all on public.zozo_collections, public.zozo_games from anon;
grant select, insert on public.zozo_collections to authenticated;
grant select, insert, update, delete on public.zozo_games to authenticated;
create policy "zozo owner collection select" on public.zozo_collections for select to authenticated using (owner_id = (select auth.uid()));
create policy "zozo owner collection insert" on public.zozo_collections for insert to authenticated with check (owner_id = (select auth.uid()));
create policy "zozo owner games" on public.zozo_games for all to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));

-- The marker is independent of game count: deleting the final game does not reseed.
create or replace function public.zozo_initialize(p_games jsonb) returns void
language plpgsql security invoker set search_path = '' as $$
begin
  insert into public.zozo_collections(owner_id) values (auth.uid()) on conflict do nothing;
  if found then
    insert into public.zozo_games(owner_id, game_id, game, sort_order)
    select auth.uid(), item->>'id', item, ord
    from jsonb_array_elements(p_games) with ordinality as g(item,ord);
  end if;
end; $$;
-- Atomic backup restore. Existing rows survive if the replacement fails.
create or replace function public.zozo_replace(p_games jsonb) returns void
language plpgsql security invoker set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  insert into public.zozo_collections(owner_id) values (auth.uid()) on conflict do nothing;
  delete from public.zozo_games where owner_id = auth.uid();
  insert into public.zozo_games(owner_id, game_id, game, sort_order)
  select auth.uid(), item->>'id', item, ord
  from jsonb_array_elements(p_games) with ordinality as g(item,ord);
end; $$;
revoke execute on function public.zozo_initialize(jsonb), public.zozo_replace(jsonb) from public, anon;
grant execute on function public.zozo_initialize(jsonb), public.zozo_replace(jsonb) to authenticated;
