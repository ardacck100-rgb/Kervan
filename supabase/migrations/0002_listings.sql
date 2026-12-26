-- Kervan · Aşama 2: oyun, sunucu ve item kataloğu, ilanlar
--
-- Yazma işlemlerinin tamamı aşağıdaki fonksiyonlardan geçer; tablolara
-- doğrudan yazma yetkisi yoktur. Kullanıcıya gösterilecek hatalar KV001
-- koduyla ve Türkçe metinle fırlatılır, arayüz metni olduğu gibi gösterir.

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- "Kılıç", "KILIÇ" ve "kilic" aynı anahtara iner: arama ve tekrar engeli için.
-- Arayüzdeki karşılığı: src/lib/searchKey.js
create function private.search_key(value text) returns text
language sql immutable strict parallel safe
set search_path = ''
as $$
  select lower(translate(value, 'ÇĞIİÖŞÜÂÎÛçğıöşüâîû', 'cgiiosuaiucgiosuaiu'))
$$;

create function private.clean_name(value text) returns text
language sql immutable strict parallel safe
set search_path = ''
as $$
  select btrim(regexp_replace(
    regexp_replace(normalize(value, nfc), '[\u200B-\u200F\u2028-\u202E\u2060-\u2064\uFEFF]', '', 'g'),
    '\s+', ' ', 'g'))
$$;

------------------------------------------------------------------------
-- Tablolar
------------------------------------------------------------------------

create table public.games (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(name) between 2 and 60),
  search_key text not null generated always as (private.search_key(name)) stored unique,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.servers (
  id         uuid primary key default gen_random_uuid(),
  game_id    uuid not null references public.games (id) on delete cascade,
  name       text not null check (char_length(name) between 1 and 60),
  search_key text not null generated always as (private.search_key(name)) stored,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (game_id, search_key)
);

create table public.items (
  id         uuid primary key default gen_random_uuid(),
  game_id    uuid not null references public.games (id) on delete cascade,
  name       text not null check (char_length(name) between 2 and 60),
  search_key text not null generated always as (private.search_key(name)) stored,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (game_id, search_key)
);

create table public.listings (
  id         uuid primary key default gen_random_uuid(),
  owner_id   uuid not null references public.profiles (id) on delete cascade,
  server_id  uuid not null references public.servers (id),
  note       text not null default '' check (char_length(note) <= 500),
  status     text not null default 'active' check (status in ('active', 'closed')),
  created_at timestamptz not null default now()
);

create table public.listing_items (
  id         bigint generated always as identity primary key,
  listing_id uuid not null references public.listings (id) on delete cascade,
  side       text not null check (side in ('give', 'want')),
  item_id    uuid not null references public.items (id),
  -- Verilen itemde gerçek seviye, istenen itemde kabul edilen en az seviye.
  level      integer not null default 0 check (level between 0 and 999),
  quantity   integer not null default 1 check (quantity between 1 and 1000000),
  unique (listing_id, side, item_id, level)
);

create index games_created_by_idx on public.games (created_by, created_at);
create index servers_created_by_idx on public.servers (created_by, created_at);
create index items_created_by_idx on public.items (created_by, created_at);
create index listings_active_idx on public.listings (created_at desc) where status = 'active';
create index listings_server_idx on public.listings (server_id);
create index listings_owner_idx on public.listings (owner_id);
create index listing_items_item_idx on public.listing_items (item_id, side);

------------------------------------------------------------------------
-- Yetkiler ve RLS
------------------------------------------------------------------------

alter table public.games enable row level security;
alter table public.servers enable row level security;
alter table public.items enable row level security;
alter table public.listings enable row level security;
alter table public.listing_items enable row level security;

revoke all on public.games, public.servers, public.items, public.listings, public.listing_items
  from anon, authenticated;
grant select on public.games, public.servers, public.items, public.listings, public.listing_items
  to authenticated;

create policy "Giriş yapanlar oyunları görebilir"
  on public.games for select to authenticated using (true);
create policy "Giriş yapanlar sunucuları görebilir"
  on public.servers for select to authenticated using (true);
create policy "Giriş yapanlar itemleri görebilir"
  on public.items for select to authenticated using (true);

create policy "Yayındaki ilanlar herkese, kapalılar sahibine görünür"
  on public.listings for select to authenticated
  using (status = 'active' or owner_id = (select auth.uid()));

-- Alt sorgu listings tablosunun kendi RLS kuralına tabidir.
create policy "İlan görünüyorsa itemleri de görünür"
  on public.listing_items for select to authenticated
  using (exists (select 1 from public.listings l where l.id = listing_id));

------------------------------------------------------------------------
-- Yardımcılar
------------------------------------------------------------------------

create function private.fail(message text) returns void
language plpgsql set search_path = ''
as $$
begin
  raise exception using errcode = 'KV001', message = message;
end;
$$;

-- Profil satırını kilitler: aynı kullanıcının eşzamanlı istekleri sıraya
-- girer, böylece sınırlar yarış durumuyla aşılamaz.
create function private.require_profile() returns uuid
language plpgsql set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  perform 1 from public.profiles where id = me for no key update;
  if not found then
    perform private.fail('Önce giriş yapıp kullanıcı adı seçmelisin.');
  end if;
  return me;
end;
$$;

create function private.check_catalog_limit(me uuid) returns void
language plpgsql set search_path = ''
as $$
begin
  if (select count(*) from public.games where created_by = me and created_at > now() - interval '1 day')
   + (select count(*) from public.servers where created_by = me and created_at > now() - interval '1 day')
   + (select count(*) from public.items where created_by = me and created_at > now() - interval '1 day') >= 100
  then
    perform private.fail('Bir günde en fazla 100 yeni kayıt ekleyebilirsin. Yarın tekrar dene.');
  end if;
end;
$$;

create function private.check_name(value text, min_length integer) returns void
language plpgsql set search_path = ''
as $$
begin
  if value is null or char_length(value) not between min_length and 60
     or private.search_key(value) !~ '[[:alnum:]]' then
    perform private.fail(format('Ad %s-60 karakter olmalı ve harf ya da rakam içermeli.', min_length));
  end if;
end;
$$;

------------------------------------------------------------------------
-- Katalog: kayıt varsa onu döndürür, yoksa ekler
------------------------------------------------------------------------

create function public.add_game(p_name text) returns table (id uuid, name text)
language plpgsql security definer set search_path = ''
as $$
#variable_conflict use_column
declare
  me uuid := private.require_profile();
  clean text := private.clean_name(p_name);
begin
  perform private.check_name(clean, 2);
  if not exists (select 1 from public.games g where g.search_key = private.search_key(clean)) then
    perform private.check_catalog_limit(me);
    insert into public.games (name, created_by) values (clean, me) on conflict do nothing;
  end if;
  return query select g.id, g.name from public.games g where g.search_key = private.search_key(clean);
end;
$$;

create function public.add_server(p_game_id uuid, p_name text) returns table (id uuid, name text)
language plpgsql security definer set search_path = ''
as $$
#variable_conflict use_column
declare
  me uuid := private.require_profile();
  clean text := private.clean_name(p_name);
begin
  perform private.check_name(clean, 1);
  if not exists (select 1 from public.games g where g.id = p_game_id) then
    perform private.fail('Oyun bulunamadı.');
  end if;
  if not exists (select 1 from public.servers s
                 where s.game_id = p_game_id and s.search_key = private.search_key(clean)) then
    perform private.check_catalog_limit(me);
    insert into public.servers (game_id, name, created_by) values (p_game_id, clean, me)
      on conflict do nothing;
  end if;
  return query select s.id, s.name from public.servers s
    where s.game_id = p_game_id and s.search_key = private.search_key(clean);
end;
$$;

create function public.add_item(p_game_id uuid, p_name text) returns table (id uuid, name text)
language plpgsql security definer set search_path = ''
as $$
#variable_conflict use_column
declare
  me uuid := private.require_profile();
  clean text := private.clean_name(p_name);
begin
  perform private.check_name(clean, 2);
  -- "Kılıç +7" ayrı bir item olursa eşleşme bozulur; seviye ayrı sütundadır.
  if clean ~ '\+\s*[0-9]+$' then
    perform private.fail('Seviyeyi item adına yazma. Adı ekle, seviyeyi yanındaki kutuya gir.');
  end if;
  if private.search_key(clean) in (
    'para', 'nakit', 'tl', 'turk lirasi', 'lira', 'usd', 'dolar', 'eur', 'euro',
    'gold', 'altin', 'oyun parasi', 'oyun ici para', 'yang', 'won', 'zen', 'adena', 'coin', 'noah'
  ) then
    perform private.fail('Para ve oyun parası item olarak eklenemez. Kervan''da yalnızca item karşılığı item takas edilir.');
  end if;
  if not exists (select 1 from public.games g where g.id = p_game_id) then
    perform private.fail('Oyun bulunamadı.');
  end if;
  if not exists (select 1 from public.items i
                 where i.game_id = p_game_id and i.search_key = private.search_key(clean)) then
    perform private.check_catalog_limit(me);
    insert into public.items (game_id, name, created_by) values (p_game_id, clean, me)
      on conflict do nothing;
  end if;
  return query select i.id, i.name from public.items i
    where i.game_id = p_game_id and i.search_key = private.search_key(clean);
end;
$$;

------------------------------------------------------------------------
-- İlanlar
------------------------------------------------------------------------

create function private.check_listing_limit(me uuid) returns void
language plpgsql set search_path = ''
as $$
begin
  if (select count(*) from public.listings where owner_id = me and status = 'active') >= 20 then
    perform private.fail('En fazla 20 ilanın yayında olabilir. Önce birini kapat.');
  end if;
end;
$$;

-- p_give / p_want: [{"item_id": "...", "level": 7, "quantity": 1}, ...]
create function public.create_listing(p_server_id uuid, p_give jsonb, p_want jsonb, p_note text default '')
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := private.require_profile();
  v_game_id uuid;
  v_listing_id uuid;
begin
  select s.game_id into v_game_id from public.servers s where s.id = p_server_id;
  if not found then
    perform private.fail('Sunucu bulunamadı.');
  end if;

  if jsonb_typeof(p_give) is distinct from 'array' or jsonb_typeof(p_want) is distinct from 'array'
     or jsonb_array_length(p_give) not between 1 and 10
     or jsonb_array_length(p_want) not between 1 and 10 then
    perform private.fail('Hem verdiğin hem istediğin tarafta 1-10 item olmalı.');
  end if;

  if char_length(btrim(coalesce(p_note, ''))) > 500 then
    perform private.fail('Not en fazla 500 karakter olabilir.');
  end if;

  perform private.check_listing_limit(me);

  insert into public.listings (owner_id, server_id, note)
    values (me, p_server_id, btrim(coalesce(p_note, '')))
    returning id into v_listing_id;

  insert into public.listing_items (listing_id, side, item_id, level, quantity)
    select v_listing_id, x.side, x.item_id, coalesce(x.level, 0), coalesce(x.quantity, 1)
    from (
      select 'give' as side, g.* from jsonb_to_recordset(p_give) as g(item_id uuid, level integer, quantity integer)
      union all
      select 'want', w.* from jsonb_to_recordset(p_want) as w(item_id uuid, level integer, quantity integer)
    ) x;

  if exists (
    select 1 from public.listing_items li join public.items i on i.id = li.item_id
    where li.listing_id = v_listing_id and i.game_id <> v_game_id
  ) then
    perform private.fail('Itemler ilanın oyununa ait olmalı.');
  end if;

  return v_listing_id;
exception
  when unique_violation then
    perform private.fail('Aynı item ve seviyeyi iki kez ekleme; adedini artır.');
  when check_violation then
    perform private.fail('Seviye 0-999, adet 1-1.000.000 arasında olmalı.');
  when foreign_key_violation or not_null_violation then
    perform private.fail('Seçilen itemlerden biri bulunamadı.');
end;
$$;

create function public.set_listing_active(p_listing_id uuid, p_active boolean) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := private.require_profile();
  v_status text;
begin
  select l.status into v_status from public.listings l
    where l.id = p_listing_id and l.owner_id = me for update;
  if not found then
    perform private.fail('İlan bulunamadı.');
  end if;
  if p_active and v_status <> 'active' then
    perform private.check_listing_limit(me);
  end if;
  update public.listings set status = case when p_active then 'active' else 'closed' end
    where id = p_listing_id;
end;
$$;

revoke all on all functions in schema private from public, anon, authenticated;
revoke all on function
  public.add_game(text), public.add_server(uuid, text), public.add_item(uuid, text),
  public.create_listing(uuid, jsonb, jsonb, text), public.set_listing_active(uuid, boolean)
  from public, anon;
grant execute on function
  public.add_game(text), public.add_server(uuid, text), public.add_item(uuid, text),
  public.create_listing(uuid, jsonb, jsonb, text), public.set_listing_active(uuid, boolean)
  to authenticated;
