-- Libraryan: notifikasi artikel baru.
-- Jalankan seluruh isi file ini sekali di Supabase > SQL Editor > New query > Run.
-- Aman dijalankan ulang.

-- Daftar perangkat pembaca yang menekan "Kabari saya". Tidak bisa dibaca pengunjung.
create table if not exists public.langganan_notifikasi (
  endpoint text primary key,
  p256dh text not null,
  auth text not null,
  dibuat timestamptz not null default now()
);

-- Artikel yang sudah pernah diberitahukan, agar tidak dikirim dua kali.
create table if not exists public.notifikasi_terkirim (
  slug text primary key,
  dikirim timestamptz not null default now()
);

alter table public.langganan_notifikasi enable row level security;
alter table public.notifikasi_terkirim enable row level security;
revoke all on public.langganan_notifikasi, public.notifikasi_terkirim from anon, authenticated;

-- Artikel yang sudah ada dianggap sudah diberitahukan (pembaca tidak dibanjiri notifikasi lama).
insert into public.notifikasi_terkirim (slug) select slug from public.artikel on conflict do nothing;

-- Sidik kunci rahasia pengirim (hanya sidiknya; kunci aslinya disimpan di GitHub Secrets).
create or replace function public.notif_kunci_benar(kunci text) returns boolean
language sql immutable as $$
  select encode(sha256(convert_to(coalesce(kunci, ''), 'UTF8')), 'hex')
       = 'ce305851d728691874350ec15d8e290bfd167e09ec66d1d68a5839064e1ec4fe'
$$;

-- Dipanggil website saat pembaca menekan "Kabari saya".
create or replace function public.langganan_tambah(p_endpoint text, p_p256dh text, p_auth text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_endpoint !~ '^https://' or length(p_endpoint) > 1000
     or coalesce(length(p_p256dh), 0) not between 20 and 200
     or coalesce(length(p_auth), 0) not between 8 and 100 then
    raise exception 'data langganan tidak valid';
  end if;
  insert into langganan_notifikasi (endpoint, p256dh, auth) values (p_endpoint, p_p256dh, p_auth)
  on conflict (endpoint) do update set p256dh = excluded.p256dh, auth = excluded.auth;
end $$;

-- Dipanggil website saat pembaca mematikan notifikasi.
create or replace function public.langganan_hapus(p_endpoint text) returns void
language sql security definer set search_path = public as $$
  delete from langganan_notifikasi where endpoint = p_endpoint
$$;

-- Dipanggil GitHub Action: daftar artikel baru dan perangkat penerima.
create or replace function public.notif_ambil(kunci text) returns json
language plpgsql security definer set search_path = public as $$
begin
  if not notif_kunci_benar(kunci) then raise exception 'kunci salah'; end if;
  return json_build_object(
    'artikel', coalesce((select json_agg(json_build_object('slug', a.slug, 'judul', a.judul, 'ringkasan', a.ringkasan) order by a.terbit)
                from artikel a where a.tampil and a.terbit <= now()
                and not exists (select 1 from notifikasi_terkirim t where t.slug = a.slug)), '[]'::json),
    'langganan', coalesce((select json_agg(json_build_object('endpoint', endpoint, 'keys', json_build_object('p256dh', p256dh, 'auth', auth)))
                from langganan_notifikasi), '[]'::json)
  );
end $$;

-- Dipanggil GitHub Action setelah mengirim: tandai artikel, buang perangkat yang sudah tidak aktif.
create or replace function public.notif_selesai(kunci text, p_slug text[], p_mati text[]) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not notif_kunci_benar(kunci) then raise exception 'kunci salah'; end if;
  insert into notifikasi_terkirim (slug) select unnest(coalesce(p_slug, '{}')) on conflict do nothing;
  delete from langganan_notifikasi where endpoint = any(coalesce(p_mati, '{}'));
end $$;

revoke all on function public.langganan_tambah(text, text, text), public.langganan_hapus(text),
  public.notif_ambil(text), public.notif_selesai(text, text[], text[]), public.notif_kunci_benar(text) from public;
grant execute on function public.langganan_tambah(text, text, text), public.langganan_hapus(text),
  public.notif_ambil(text), public.notif_selesai(text, text[], text[]) to anon, authenticated;
-- Libraryan: notifikasi juga untuk ebook baru di rak ebook.
-- Jalankan seluruh isi file ini sekali di Supabase > SQL Editor > New query > Run. Aman dijalankan ulang.

-- Ebook lama dianggap sudah diberitahukan; hanya Peta Kepulihan (dan ebook berikutnya) yang dikabarkan.
insert into public.notifikasi_terkirim (slug) values
  ('ebook:gpyjz3y8p3zg'), ('ebook:7qry3dq22rr0'), ('ebook:v3om4gpzdne4'),
  ('ebook:p1z77114on43'), ('ebook:jk67x878xp32')
on conflict do nothing;

-- Dipanggil GitHub Action: dari daftar kunci, mana yang sudah pernah diberitahukan.
create or replace function public.notif_sudah(kunci text, p_slug text[]) returns text[]
language plpgsql security definer set search_path = public as $$
begin
  if not notif_kunci_benar(kunci) then raise exception 'kunci salah'; end if;
  return coalesce((select array_agg(slug) from notifikasi_terkirim where slug = any(coalesce(p_slug, '{}'))), '{}');
end $$;

revoke all on function public.notif_sudah(text, text[]) from public;
grant execute on function public.notif_sudah(text, text[]) to anon, authenticated;
