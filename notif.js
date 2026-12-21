// Tombol "Kabari saya": pembaca mengizinkan notifikasi, lalu diberi tahu saat ada artikel baru.
// Pengirimannya oleh GitHub Action (tools/kirim-notifikasi.mjs).
{
const CFG = window.LIBRARYAN || {};
const btn = document.getElementById("notif");
const tip = document.getElementById("notifTip"), msg = document.getElementById("notifMsg");
const say = t => { msg.textContent = t; tip.hidden = false; };
document.getElementById("notifClose").addEventListener("click", () => { tip.hidden = true; });

const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const standalone = navigator.standalone || matchMedia("(display-mode: standalone)").matches;
const bisa = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

const rpc = (fn, body) => fetch(`${CFG.supabaseUrl}/rest/v1/rpc/${fn}`, {
  method: "POST",
  headers: { apikey: CFG.supabaseKey, Authorization: `Bearer ${CFG.supabaseKey}`, "Content-Type": "application/json" },
  body: JSON.stringify(body),
}).then(r => { if (!r.ok) throw new Error(r.status); });
const simpan = s => { const j = s.toJSON(); return rpc("langganan_tambah", { p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth }); };
const kunci = b64 => { const s = atob((b64 + "=".repeat((4 - b64.length % 4) % 4)).replace(/-/g, "+").replace(/_/g, "/")); return Uint8Array.from(s, c => c.charCodeAt(0)); };
const tampil = aktif => { btn.textContent = aktif ? "Notifikasi aktif" : "Kabari saya"; btn.title = aktif ? "Ketuk untuk mematikan notifikasi artikel baru" : "Dapatkan notifikasi saat ada artikel baru"; btn.dataset.aktif = aktif ? "1" : ""; };

if (CFG.supabaseUrl && CFG.vapidPublicKey && (bisa || (ios && !standalone))) {
  btn.hidden = false;
  tampil(false);
  if (bisa && Notification.permission === "granted") {
    navigator.serviceWorker.ready.then(r => r.pushManager.getSubscription()).then(s => {
      if (s) { tampil(true); simpan(s).catch(() => {}); }
    }).catch(() => {});
  }
  let sibuk = false;
  btn.addEventListener("click", async () => {
    if (sibuk) return;
    if (!bisa) { say("Di iPhone, pasang Libraryan dulu: ketuk Bagikan di Safari, pilih Tambahkan ke Layar Utama, lalu buka Libraryan dari layar utama dan tekan Kabari saya."); return; }
    sibuk = true;
    try {
      const reg = await navigator.serviceWorker.ready;
      const ada = await reg.pushManager.getSubscription();
      if (btn.dataset.aktif && ada) {
        await rpc("langganan_hapus", { p_endpoint: ada.endpoint }).catch(() => {});
        await ada.unsubscribe();
        tampil(false);
        say("Notifikasi dimatikan. Tekan Kabari saya kapan saja untuk menyalakannya lagi.");
        return;
      }
      const izin = await Notification.requestPermission();
      if (izin !== "granted") { say("Notifikasi belum diizinkan. Klik ikon gembok di samping alamat website, ubah Notifikasi menjadi Izinkan, lalu tekan Kabari saya lagi."); return; }
      const s = ada || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: kunci(CFG.vapidPublicKey) });
      await simpan(s);
      tampil(true);
      say("Notifikasi aktif. Anda akan diberi tahu setiap ada artikel baru di Libraryan.");
    } catch (e) {
      console.error(e);
      say("Maaf, notifikasi belum bisa dinyalakan. Coba muat ulang halaman lalu tekan Kabari saya lagi.");
    } finally { sibuk = false; }
  });
}
}
