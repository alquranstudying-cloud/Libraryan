// Mengirim notifikasi "artikel baru" ke perangkat pembaca yang menekan "Kabari saya".
// Dijalankan otomatis oleh GitHub Action (.github/workflows/notifikasi.yml).
// Butuh satu rahasia di GitHub: NOTIF_KUNCI_RAHASIA (kunci VAPID privat).
import { readFileSync } from "node:fs";
import webpush from "web-push";

const rahasia = (process.env.NOTIF_KUNCI_RAHASIA || "").trim();
const cekSaja = !!process.env.CEK_SAJA; // hanya memeriksa sambungan, tidak mengirim
if (!rahasia && cekSaja) throw new Error("Rahasia NOTIF_KUNCI_RAHASIA belum diisi di GitHub (Settings > Secrets and variables > Actions).");
if (!rahasia) {
  console.log("Rahasia NOTIF_KUNCI_RAHASIA belum diisi di GitHub, notifikasi dilewati.");
  process.exit(0);
}

const cfg = readFileSync("config.js", "utf8");
const ambil = k => (cfg.match(new RegExp(`${k}:\\s*"([^"]+)"`)) || [])[1];
const url = ambil("supabaseUrl"), key = ambil("supabaseKey"), publik = ambil("vapidPublicKey");
if (!url || !key || !publik) throw new Error("supabaseUrl, supabaseKey, atau vapidPublicKey tidak ditemukan di config.js");

const BASE = process.env.SITUS || "https://alquranstudying-cloud.github.io/Libraryan/";
webpush.setVapidDetails(BASE, publik, rahasia);

const rpc = async (fn, body) => {
  const res = await fetch(`${url}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Supabase menjawab ${res.status}: ${await res.text()} (apakah proyek Supabase sedang dijeda, atau file supabase-notifikasi.sql belum dijalankan?)`);
  const t = await res.text();
  return t ? JSON.parse(t) : null;
};

const { artikel, langganan } = await rpc("notif_ambil", { kunci: rahasia });

// Ebook baru di rak (ebook.js). Kuncinya "ebook:<kode produk lynk>", disimpan di tabel yang sama dengan artikel.
let ebookBaru = [];
try {
  const window = {};
  new Function("window", readFileSync("ebook.js", "utf8"))(window);
  const daftar = (window.LIBRARYAN_EBOOK?.daftar || []).map(e => ({
    ...e, kunciNotif: "ebook:" + ((String(e.tautan || "").match(/lynk\.id\/[^/]+\/([^/?#]+)/) || [])[1] || e.judul),
  }));
  const sudah = new Set(await rpc("notif_sudah", { kunci: rahasia, p_slug: daftar.map(e => e.kunciNotif) }) || []);
  ebookBaru = daftar.filter(e => !sudah.has(e.kunciNotif));
} catch (e) {
  console.log(`Pemeriksaan ebook dilewati: ${e.message} (sudahkah notifikasi-ebook.sql dijalankan di Supabase?)`);
}

if (cekSaja) {
  console.log(`Pemeriksaan berhasil: kunci cocok dengan Supabase. Artikel menunggu notifikasi: ${artikel.length}. Ebook menunggu: ${ebookBaru.length}. Pelanggan: ${langganan.length}. Tidak ada yang dikirim.`);
  process.exit(0);
}
if (!artikel.length && !ebookBaru.length) { console.log(`Tidak ada artikel atau ebook baru. Pelanggan: ${langganan.length}.`); process.exit(0); }
console.log(`Artikel baru: ${artikel.map(a => a.slug).join(", ") || "-"}. Ebook baru: ${ebookBaru.map(e => e.judul).join(", ") || "-"}. Pelanggan: ${langganan.length}.`);

// Banyak artikel sekaligus: cukup satu notifikasi ringkas agar tidak mengganggu.
const pesan = !artikel.length ? [] : artikel.length <= 3
  ? artikel.map(a => ({ title: "Artikel baru di Libraryan", body: a.judul, url: `${BASE}#baca-${a.slug}`, tag: a.slug }))
  : [{ title: "Libraryan", body: `${artikel.length} artikel baru sudah terbit. Ketuk untuk membaca.`, url: `${BASE}#artikel`, tag: "artikel-baru" }];
for (const e of ebookBaru.slice(0, 3)) pesan.push({ title: `${e.jenis || "Ebook"} baru di Libraryan`, body: e.judul, url: `${BASE}#ebook`, tag: e.kunciNotif });

const mati = new Set();
let terkirim = 0, gagal = 0;
for (const sub of langganan) {
  for (const p of pesan) {
    if (mati.has(sub.endpoint)) break;
    try {
      await webpush.sendNotification(sub, JSON.stringify(p), { TTL: 3 * 24 * 3600 });
      terkirim++;
    } catch (e) {
      if (e.statusCode === 404 || e.statusCode === 410) mati.add(sub.endpoint);
      else { gagal++; console.log(`Gagal (${e.statusCode || e.message}) ke ${new URL(sub.endpoint).host}`); }
    }
  }
}

await rpc("notif_selesai", { kunci: rahasia, p_slug: [...artikel.map(a => a.slug), ...ebookBaru.map(e => e.kunciNotif)], p_mati: [...mati] });
console.log(`Terkirim ${terkirim}, gagal ${gagal}, perangkat tidak aktif dihapus ${mati.size}.`);
