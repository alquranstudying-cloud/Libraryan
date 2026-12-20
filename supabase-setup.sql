-- Libraryan: jalankan seluruh isi file ini sekali di Supabase > SQL Editor > New query > Run.

create table if not exists public.artikel (
  slug text primary key,           -- alamat artikel, huruf kecil dan tanda hubung, mis. menjaga-niat
  judul text not null,
  ringkasan text not null,         -- 1 kalimat, terlihat oleh semua pengunjung
  kategori text not null,          -- Islam, Kebiasaan, Edukasi, Pengembangan diri, Kehidupan
  menit int not null default 5,    -- perkiraan lama membaca
  isi text not null,               -- isi lengkap; pisahkan paragraf dengan baris kosong; subjudul diawali "## "
  terbit timestamptz not null default now(),
  tampil boolean not null default true  -- false = disembunyikan
);

alter table public.artikel enable row level security;

-- Isi lengkap boleh dibaca semua pengunjung (tanpa daftar/masuk).
grant select on public.artikel to anon, authenticated;
drop policy if exists "anggota boleh membaca" on public.artikel;
drop policy if exists "semua boleh membaca" on public.artikel;
create policy "semua boleh membaca" on public.artikel
  for select to anon, authenticated using (tampil);

-- Daftar judul + ringkasan untuk semua pengunjung (tanpa isi lengkap).
create or replace view public.daftar_artikel as
  select slug, judul, ringkasan, kategori, menit, terbit
  from public.artikel where tampil;
grant select on public.daftar_artikel to anon, authenticated;

-- Artikel contoh (boleh dihapus nanti di Table Editor).
insert into public.artikel (slug, judul, ringkasan, kategori, menit, isi, terbit) values
('menjaga-niat', 'Menjaga niat saat menuntut ilmu', 'Mengapa niat perlu diperiksa ulang, bukan hanya diucapkan di awal belajar.', 'Islam', 5, 'Dalam Islam, menuntut ilmu termasuk amal yang mulia. Namun nilainya sangat bergantung pada niat orang yang menjalaninya. Niat bukan sekadar kalimat di awal, melainkan arah yang perlu dijaga sepanjang jalan.

## Periksa niat secara berkala

Niat bisa bergeser tanpa terasa. Awalnya ingin mengamalkan, lalu perlahan berubah menjadi ingin dipuji atau terlihat pintar. Luangkan waktu sesekali untuk bertanya pada diri sendiri: untuk apa saya mempelajari ini?

## Ilmu untuk diamalkan

Ukuran keberhasilan belajar bukan banyaknya hafalan, tetapi seberapa banyak yang berubah dalam perilaku. Satu hal kecil yang diamalkan dengan istiqamah lebih bernilai daripada banyak hal yang hanya diketahui.

## Rendah hati di hadapan ilmu

Semakin banyak belajar, semakin terlihat betapa sedikit yang kita ketahui. Sikap rendah hati membuat kita tetap terbuka untuk dinasihati dan terus belajar dari siapa pun.

Semoga Allah meluruskan niat kita dan menjadikan ilmu yang kita pelajari bermanfaat.', now() - interval '0 day'),
('kebiasaan-membaca', 'Membaca 15 menit sehari, tanpa merasa terpaksa', 'Cara kecil membangun kebiasaan membaca yang bertahan lebih dari seminggu.', 'Kebiasaan', 5, 'Banyak orang ingin rajin membaca, tetapi berhenti setelah beberapa hari. Masalahnya jarang soal niat. Biasanya targetnya terlalu besar, misalnya satu buku seminggu, sehingga satu hari terlewat terasa seperti gagal total.

## Mulai dari waktu, bukan halaman

Pasang target 15 menit, bukan 30 halaman. Waktu lebih mudah dijaga daripada jumlah halaman, karena isi buku tidak selalu sama berat. Pada hari yang sibuk, 15 menit tetap bisa dicapai.

## Tempelkan pada kebiasaan lama

Pilih satu kegiatan yang sudah pasti Anda lakukan setiap hari, seperti minum kopi pagi atau naik kereta pulang kerja. Membaca dilakukan tepat setelah kegiatan itu. Otak lebih cepat menerima kebiasaan baru yang menumpang pada kebiasaan lama.

## Boleh berhenti di tengah buku

Jika sebuah buku tidak menarik setelah 50 halaman, tinggalkan. Memaksa diri menghabiskan buku yang membosankan adalah alasan paling umum orang berhenti membaca sama sekali.

Setelah tiga minggu, 15 menit biasanya berubah menjadi 25 menit dengan sendirinya. Yang penting bukan seberapa banyak, melainkan tidak putus.', now() - interval '1 day'),
('menulis-jelas', 'Tiga kebiasaan penulis yang tulisannya mudah dipahami', 'Kalimat pendek, satu gagasan per paragraf, dan membaca ulang dengan suara keras.', 'Pengembangan diri', 6, 'Tulisan yang mudah dipahami jarang lahir dari bakat. Ia lahir dari beberapa kebiasaan sederhana yang diulang setiap kali menulis.

## Satu kalimat, satu gagasan

Kalimat yang memuat tiga gagasan sekaligus memaksa pembaca bekerja keras. Pecah menjadi beberapa kalimat. Pembaca tidak akan merasa tulisan Anda terlalu sederhana; mereka akan merasa lega.

## Satu paragraf, satu pokok

Sebelum menulis paragraf, tanyakan: apa satu hal yang ingin saya sampaikan di sini? Jika jawabannya dua hal, buat dua paragraf.

## Baca dengan suara keras

Bagian yang membuat Anda tersandung saat dibaca keras hampir pasti membuat pembaca tersandung juga. Ini cara paling murah untuk menyunting tulisan sendiri.

Ketiga kebiasaan ini terasa lambat di awal. Setelah beberapa minggu, Anda akan menulis dengan cara ini tanpa perlu berpikir.', now() - interval '2 day'),
('catatan-keuangan', 'Mencatat pengeluaran tanpa aplikasi rumit', 'Satu buku kecil dan tiga kategori sudah cukup untuk tahu ke mana uang pergi.', 'Kehidupan', 4, 'Banyak orang berhenti mencatat keuangan karena aplikasinya terlalu rinci. Puluhan kategori membuat setiap transaksi terasa seperti pekerjaan.

## Cukup tiga kategori

Bagi pengeluaran menjadi tiga: wajib (sewa, listrik, cicilan), harian (makan, transportasi), dan keinginan (hiburan, belanja). Tiga kategori ini sudah cukup menunjukkan pola.

## Catat di malam hari

Sediakan lima menit sebelum tidur untuk menyalin pengeluaran hari itu dari ingatan dan riwayat transfer. Mencatat sekaligus lebih ringan daripada mencatat setiap kali membayar.

## Lihat sekali seminggu

Setiap akhir pekan, jumlahkan tiap kategori. Anda tidak perlu langsung berhemat. Cukup sadari angkanya; kesadaran itu biasanya sudah mengubah kebiasaan belanja dengan sendirinya.', now() - interval '3 day'),
('belajar-cepat', 'Cara belajar hal baru dengan menjelaskannya ke orang lain', 'Jika Anda bisa menjelaskannya dengan bahasa sederhana, Anda benar-benar paham.', 'Edukasi', 5, 'Membaca ulang catatan terasa produktif, tetapi sering hanya membuat kita merasa paham. Cara yang lebih jujur untuk menguji pemahaman adalah mencoba menjelaskannya.

## Tulis penjelasan untuk anak sekolah

Ambil satu topik, lalu tulis penjelasannya seolah untuk murid SMP. Tanpa istilah teknis. Bagian yang sulit Anda jelaskan adalah bagian yang belum Anda pahami.

## Kembali ke sumber

Buka lagi buku atau catatan, khusus untuk bagian yang macet tadi. Kali ini Anda membaca dengan pertanyaan yang jelas, sehingga jauh lebih cepat.

## Sederhanakan lagi

Tulis ulang penjelasan Anda dengan lebih singkat. Ulangi sampai penjelasan itu bisa disampaikan dalam dua menit. Saat itulah topiknya benar-benar menjadi milik Anda.', now() - interval '4 day')
on conflict (slug) do nothing;
