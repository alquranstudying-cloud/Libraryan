// Membuat halaman artikel biasa (HTML statis) agar bisa dibaca dan diindeks Google.
// Dijalankan otomatis oleh GitHub Action (.github/workflows/seo.yml).
// Hasil: artikel/<slug>/index.html, artikel/index.html, sitemap.xml, dan daftar artikel di index.html.
import vm from "node:vm";
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync, existsSync } from "node:fs";

const GH_BASE = "https://alquranstudying-cloud.github.io/Libraryan/";
// Jika memakai domain sendiri, GitHub Pages menyimpan namanya di berkas CNAME; semua alamat ikut domain itu.
const CNAME = existsSync("CNAME") ? readFileSync("CNAME", "utf8").trim().replace(/^https?:\/\//, "").replace(/\/.*$/, "") : "";
// Tanpa CNAME, alamat diturunkan dari nama repo di GitHub Action (mis. organisasi/organisasi.github.io).
const REPO = process.env.GITHUB_REPOSITORY || "";
const [OWNER, NAME] = REPO.split("/");
const BASE = CNAME ? `https://${CNAME}/`
  : !REPO ? GH_BASE
  : NAME.toLowerCase() === `${OWNER.toLowerCase()}.github.io` ? `https://${NAME.toLowerCase()}/`
  : `https://${OWNER.toLowerCase()}.github.io/${NAME}/`;
const MOTO = "Tulisan singkat tentang Islam, kebiasaan, edukasi, pengembangan diri, dan juga seputar kehidupan.";

const cfg = readFileSync("config.js", "utf8");
const url = process.env.SUPABASE_URL || (cfg.match(/supabaseUrl:\s*"([^"]+)"/) || [])[1];
const key = process.env.SUPABASE_KEY || (cfg.match(/supabaseKey:\s*"([^"]+)"/) || [])[1];
if (!url || !key) throw new Error("Alamat atau kunci Supabase tidak ditemukan di config.js");

let rows;
if (process.env.ARTIKEL_JSON) {
  rows = JSON.parse(readFileSync(process.env.ARTIKEL_JSON, "utf8"));
} else {
  const res = await fetch(`${url}/rest/v1/artikel?select=slug,judul,ringkasan,kategori,menit,isi,terbit&order=terbit.desc`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
  });
  if (!res.ok) throw new Error(`Supabase menjawab ${res.status}: ${await res.text()} (apakah proyek Supabase sedang dijeda?)`);
  rows = await res.json();
}
const list = rows.filter(a => a && /^[a-z0-9][a-z0-9-]*$/.test(a.slug || "") && a.judul && a.isi);
if (!list.length) throw new Error("Tidak ada artikel yang termuat; berkas lama tidak diubah.");

// Gambar sampul dari gambar.js (slug -> gambar/<slug>.jpg)
const IMG = (() => { try { const w = {}; vm.runInNewContext(readFileSync("gambar.js", "utf8"), { window: w }); return w.LIBRARYAN_GAMBAR || {}; } catch { return {}; } })();
const imgOk = a => typeof IMG[a.slug] === "string" && /^gambar\/[\w.-]+$/.test(IMG[a.slug]) && existsSync(IMG[a.slug]);
const ogImg = a => imgOk(a) ? BASE + IMG[a.slug] : `${BASE}icons/icon-512.png`;

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
// Penanda di isi artikel: *miring* dan ==stabilo== (harus sama dengan app.js).
const inl = t => esc(t).replace(/==([^=\n]+)==/g, "<mark>$1</mark>").replace(/\*([^*\n]+)\*/g, "<em>$1</em>").replace(/\n/g, "<br>");
const bodyHtml = t => { let f = 0; return String(t || "").split(/\n\s*\n/).map(p => p.trim()).filter(Boolean)
  .map(p => p.startsWith("## ") ? `<h2>${inl(p.slice(3))}</h2>`
    : p.startsWith("^ ") ? `<p dir="auto" class="foot" style="font:15px/1.6 Manrope,system-ui,sans-serif;color:#555;${f++ ? "" : "border-top:1px solid #e2e2e2;padding-top:18px;margin-top:36px;"}">${inl(p.slice(2))}</p>`
    : `<p dir="auto">${inl(p)}</p>`).join("\n"); };
const COL = [["#ffffff", "#111111"], ["#111111", "#ffffff"], ["#e9e9e9", "#111111"], ["#333333", "#dddddd"], ["#f5f5f5", "#555555"]];
const art = (c, i) => `<svg viewBox="0 0 300 120" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" aria-hidden="true"><rect width="300" height="120" fill="${c[0]}"/>${[0, 1, 2, 3, 4].map(k => `<rect x="${30 + k * 48 + (i * 7) % 20}" y="${30 + ((k * 37 + i * 13) % 30)}" width="${24 + (k % 2) * 10}" height="${90 - ((k * 37 + i * 13) % 30)}" rx="3" fill="${c[1]}" opacity="${.55 + k * .09}"/>`).join("")}<rect y="112" width="300" height="8" fill="#000" opacity=".15"/></svg>`;
const day = d => new Date(d).toISOString().slice(0, 10);
const tanggal = d => new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" });
const artUrl = a => `${BASE}artikel/${a.slug}/`;

const pic = (a, i, pre, lazy = true) => imgOk(a) ? `<img src="${pre}${IMG[a.slug]}" alt=""${lazy ? ' loading="lazy"' : ""}>` : art(COL[i % COL.length], i);
// Hanya artikel yang diberi gambar di gambar.js yang memakai sampul; lainnya tanpa gambar.
const artBox = (a, i, pre, lazy = true) => imgOk(a) ? `<div class="art photo">${pic(a, i, pre, lazy)}</div>` : "";
const card = (a, i, pre) => `<a class="card" href="${pre}artikel/${a.slug}/">${artBox(a, i, pre)}<div class="bd"><div class="meta"><span class="tag">Gratis</span><span>${esc(a.kategori)}</span><span>${esc(a.menit)} menit baca</span></div><h3>${esc(a.judul)}</h3><p>${esc(a.ringkasan)}</p></div></a>`;

const page = ({ pre, title, desc, canonical, type = "website", head = "", main, image = `${BASE}icons/icon-512.png` }) => `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canonical}">
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="Libraryan">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${image}">
<meta name="twitter:card" content="${image.endsWith("icon-512.png") ? "summary" : "summary_large_image"}">
<meta property="og:locale" content="id_ID">
<meta name="theme-color" content="#ffffff">
<link rel="icon" type="image/svg+xml" href="${pre}icons/favicon.svg?v=2">
<link rel="icon" type="image/png" sizes="32x32" href="${pre}icons/favicon-32.png?v=2">
<link rel="apple-touch-icon" href="${pre}icons/apple-touch-icon.png">
<link rel="manifest" href="${pre}manifest.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,400;6..72,600&family=Manrope:wght@400;600;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${pre}style.css">
${head}</head>
<body>
<nav class="top"><div class="wrap">
  <a class="logo" href="${pre}"><i></i>Libraryan</a>
  <a class="l" href="${pre}artikel/">Artikel</a>
  <a class="l" href="${pre}#ebook">Ebook</a>
</div></nav>
<main>
${main}
</main>
<footer class="band" style="padding-block:24px"><div class="wrap">
  <span>Libraryan. Ebook dijual di lynk.id.</span>
  <span>Tulisan singkat tentang Islam, kebiasaan, edukasi, pengembangan diri, dan kehidupan.</span>
</div></footer>
<script>if("serviceWorker" in navigator)navigator.serviceWorker.register("${pre}sw.js").catch(()=>{});</script>
</body>
</html>
`;

// 1. Satu halaman per artikel
mkdirSync("artikel", { recursive: true });
const keep = new Set(list.map(a => a.slug));
for (const d of readdirSync("artikel", { withFileTypes: true }))
  if (d.isDirectory() && !keep.has(d.name)) rmSync(`artikel/${d.name}`, { recursive: true, force: true });

list.forEach((a, i) => {
  const nx = list[(i + 1) % list.length];
  const ld = { "@context": "https://schema.org", "@type": "Article", headline: a.judul, description: a.ringkasan, articleSection: a.kategori,
    inLanguage: "id", datePublished: new Date(a.terbit).toISOString(), author: { "@type": "Person", name: "Ibnukhoir" },
    publisher: { "@type": "Organization", name: "Libraryan", logo: { "@type": "ImageObject", url: `${BASE}icons/icon-512.png` } },
    image: ogImg(a), mainEntityOfPage: artUrl(a) };
  const main = `<section class="band"><article class="read">
<a class="back" href="../">Kembali ke artikel</a>
<div class="meta"><span>${esc(a.kategori)}</span><span>${esc(a.menit)} menit baca</span><span>Oleh Ibnukhoir</span><time datetime="${day(a.terbit)}">${tanggal(a.terbit)}</time></div>
<h1>${esc(a.judul)}</h1>
${artBox(a, i, "../../", false)}
<div class="body">
${bodyHtml(a.isi)}
</div>
${nx && nx !== a ? `<div class="gate" style="margin-top:36px;text-align:left"><p class="meta" style="margin:0 0 6px">Selanjutnya</p><a href="../${nx.slug}/" style="text-decoration:none"><h2>${esc(nx.judul)}</h2></a></div>` : ""}
</article></section>`;
  mkdirSync(`artikel/${a.slug}`, { recursive: true });
  writeFileSync(`artikel/${a.slug}/index.html`, page({
    pre: "../../", title: `${a.judul} | Libraryan`, desc: a.ringkasan, canonical: artUrl(a), type: "article", image: ogImg(a),
    head: `<meta property="article:published_time" content="${new Date(a.terbit).toISOString()}">\n<meta property="article:section" content="${esc(a.kategori)}">\n<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>\n`,
    main,
  }));
});

// 2. Halaman daftar semua artikel
writeFileSync("artikel/index.html", page({
  pre: "../", title: "Semua artikel | Libraryan", desc: MOTO, canonical: `${BASE}artikel/`,
  main: `<section class="band"><div class="wrap"><div class="sec-h"><div><h1 style="font-size:clamp(28px,3.4vw,40px)">Artikel gratis</h1><p class="note" style="font-size:15px;margin:8px 0 0">${esc(MOTO)}</p></div></div><div class="grid">${list.map((a, i) => card(a, i, "../")).join("")}</div></div></section>`,
}));

// 3. sitemap.xml
const urls = [[BASE, list[0].terbit], [`${BASE}artikel/`, list[0].terbit], ...list.map(a => [artUrl(a), a.terbit])];
writeFileSync("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([u, d]) => `  <url><loc>${u}</loc><lastmod>${day(d)}</lastmod></url>`).join("\n")}
</urlset>
`);

// 4. Daftar artikel terbaru di halaman utama (terlihat sebelum JavaScript berjalan)
const raw = readFileSync("index.html", "utf8");
const oldBase = (raw.match(/<link rel="canonical" href="([^"]+)"/) || [])[1] || GH_BASE;
const idx = raw.split(oldBase).join(BASE);
const re = /<!--seo:start-->[\s\S]*?<!--seo:end-->/;
{
  const block = `<!--seo:start--><section class="hero band"><div class="wrap"><div><h1>Libraryan</h1><p>${esc(MOTO)}</p><div class="acts"><a class="btn" href="artikel/">Mulai membaca</a></div></div></div></section><section class="band"><div class="wrap"><div class="sec-h"><h2>Artikel terbaru</h2><a class="back" href="artikel/">Lihat semua</a></div><div class="grid">${list.slice(0, 6).map((a, i) => card(a, i, "")).join("")}</div></div></section><!--seo:end-->`;
  writeFileSync("index.html", re.test(idx) ? idx.replace(re, block) : idx);
}
// 5. robots.txt (hanya dibaca Google jika situs berada di akar domain, mis. https://libraryan.github.io/)
writeFileSync("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${BASE}sitemap.xml\n`);

console.log(`Selesai: ${list.length} artikel.`);
