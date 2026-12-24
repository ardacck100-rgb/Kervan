-- Kervan · Aşama 1: profiller
--
-- Güven puanı ve takas sayısı istemciden ASLA yazılamaz. Kullanıcı yalnızca
-- kendi satırını, yalnızca id + username ile oluşturabilir; geri kalan
-- sütunları sonraki aşamalarda veritabanı fonksiyonları günceller.

create table public.profiles (
  id               uuid primary key default auth.uid()
                   references auth.users (id) on delete cascade,
  username         text not null
                   constraint profiles_username_format
                   check (username ~ '^[A-Za-z0-9_]{3,20}$'),
  trust_score      numeric(3, 2)
                   constraint profiles_trust_score_range
                   check (trust_score between 1 and 5), -- null: henüz puan yok
  completed_trades integer not null default 0
                   constraint profiles_completed_trades_positive
                   check (completed_trades >= 0),
  created_at       timestamptz not null default now()
);

-- "Ali" ile "ali" aynı ad sayılır; taklit hesapları zorlaştırır.
create unique index profiles_username_key on public.profiles (lower(username));

alter table public.profiles enable row level security;

-- Supabase varsayılan olarak geniş yetki verebilir; önce hepsini geri al,
-- sonra yalnızca gerekeni sütun bazında ver.
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant insert (id, username) on public.profiles to authenticated;

create policy "Giriş yapanlar profilleri görebilir"
  on public.profiles for select
  to authenticated
  using (true);

create policy "Kullanıcı yalnızca kendi profilini oluşturabilir"
  on public.profiles for insert
  to authenticated
  with check (id = (select auth.uid()));
