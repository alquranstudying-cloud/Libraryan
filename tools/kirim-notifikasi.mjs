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
if (cekSaja) {
  console.log(`Pemeriksaan berhasil: kunci cocok dengan Supabase. Artikel menunggu notifikasi: ${artikel.length}. Pelanggan: ${langganan.length}. Tidak ada yang dikirim.`);
  process.exit(0);
}
if (!artikel.length) { console.log(`Tidak ada artikel baru. Pelanggan: ${langganan.length}.`); process.exit(0); }
console.log(`Artikel baru: ${artikel.map(a => a.slug).join(", ")}. Pelanggan: ${langganan.length}.`);

// Banyak artikel sekaligus: cukup satu notifikasi ringkas agar tidak mengganggu.
const pesan = artikel.length <= 3
  ? artikel.map(a => ({ title: "Artikel baru di Libraryan", body: a.judul, url: `${BASE}#baca-${a.slug}`, tag: a.slug }))
  : [{ title: "Libraryan", body: `${artikel.length} artikel baru sudah terbit. Ketuk untuk membaca.`, url: `${BASE}#artikel`, tag: "artikel-baru" }];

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

await rpc("notif_selesai", { kunci: rahasia, p_slug: artikel.map(a => a.slug), p_mati: [...mati] });
console.log(`Terkirim ${terkirim}, gagal ${gagal}, perangkat tidak aktif dihapus ${mati.size}.`);
