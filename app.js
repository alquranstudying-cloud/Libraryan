{
const CFG=window.LIBRARYAN||{};
const IMG=window.LIBRARYAN_GAMBAR||{};
const EB=window.LIBRARYAN_EBOOK||{toko:"",daftar:[]};
const app=document.getElementById("app");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const COL=[["#ffffff","#111111"],["#111111","#ffffff"],["#e9e9e9","#111111"],["#333333","#dddddd"],["#f5f5f5","#555555"]];
const art=(c,i)=>`<svg viewBox="0 0 300 120" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" aria-hidden="true"><rect width="300" height="120" fill="${c[0]}"/>${[0,1,2,3,4].map(k=>`<rect x="${30+k*48+(i*7)%20}" y="${30+((k*37+i*13)%30)}" width="${24+(k%2)*10}" height="${90-((k*37+i*13)%30)}" rx="3" fill="${c[1]}" opacity="${.55+k*.09}"/>`).join("")}<rect y="112" width="300" height="8" fill="#000" opacity=".15"/></svg>`;
const shelfSvg=`<svg viewBox="0 0 580 400" aria-hidden="true"><rect x="40" y="330" width="500" height="14" rx="3" fill="#111"/>${[[70,70,200,"#111"],[146,52,170,"#fff"],[204,66,220,"#e9e9e9"],[276,48,150,"#111"],[330,60,190,"#fff"],[396,56,210,"#333"]].map(([x,w,h,c])=>`<rect x="${x}" y="${330-h}" width="${w}" height="${h}" rx="4" fill="${c}" stroke="#111" stroke-width="2"/><rect x="${x+10}" y="${330-h+22}" width="${w-20}" height="3" fill="${c==="#fff"||c==="#e9e9e9"?"#111":"#fff"}"/>`).join("")}<g transform="rotate(18 490 330)"><rect x="462" y="160" width="58" height="170" rx="4" fill="#fff" stroke="#111" stroke-width="2"/><rect x="472" y="182" width="38" height="3" fill="#111"/></g></svg>`;
const pic=(a,i)=>IMG[a.slug]?`<img src="${esc(IMG[a.slug])}" alt="" loading="lazy">`:art(COL[i%COL.length],i);
const artBox=(a,i)=>IMG[a.slug]?`<div class="art photo">${pic(a,i)}</div>`:"";
const safeUrl=u=>/^https:\/\//.test(String(u||""))?String(u):"#";
const ebookList=()=>{const l=(EB.daftar||[]).filter(b=>b&&b.judul);return l.length?l:[{judul:"Koleksi ebook Libraryan",ringkasan:"Ebook karya Ibnukhoir tentang Islam, kebiasaan, edukasi, dan pengembangan diri. Lihat semua judul dan harganya di lynk.id.",jenis:"Ebook",harga:"",tautan:EB.toko,semua:true}]};
const ebookHtml=l=>`<div class="grid books">${l.map(b=>`<article class="book"><p class="kind">${esc(b.jenis||"Ebook")}${b.harga?` · ${esc(b.harga)}`:""}</p><h3>${esc(b.judul)}</h3>${b.ringkasan?`<p>${esc(b.ringkasan)}</p>`:""}<a class="btn ghost sm" href="${esc(safeUrl(b.tautan||EB.toko))}" target="_blank" rel="noopener">${b.semua?"Buka toko":"Lihat di toko"}</a></article>`).join("")}</div>`;
if(!CFG.supabaseUrl||!CFG.supabaseKey||!window.supabase){
  app.innerHTML='<section class="band"><div class="wrap empty">Website belum disambungkan ke Supabase. Isi file config.js terlebih dahulu.</div></section>';
} else {
const sb=window.supabase.createClient(CFG.supabaseUrl,CFG.supabaseKey,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
let list=null,cat="Semua";

const loadList=async()=>{
  if(list)return list;
  const {data,error}=await sb.from("daftar_artikel").select("slug,judul,ringkasan,kategori,menit,terbit").order("terbit",{ascending:false});
  if(error){console.error(error);return []}
  list=data||[];return list;
};
const cardsHtml=l=>l.length?l.map((a,i)=>`<a class="card" href="artikel/${esc(a.slug)}/">${artBox(a,i)}<div class="bd"><div class="meta"><span class="tag">Gratis</span><span>${esc(a.kategori)}</span><span>${esc(a.menit)} menit baca</span></div><h3>${esc(a.judul)}</h3><p>${esc(a.ringkasan)}</p></div></a>`).join(""):'<p class="empty">Belum ada artikel.</p>';
const inl=t=>esc(t).replace(/==([^=\n]+)==/g,"<mark>$1</mark>").replace(/\*([^*\n]+)\*/g,"<em>$1</em>").replace(/\n/g,"<br>");
const bodyHtml=t=>{let f=0;return String(t||"").split(/\n\s*\n/).map(p=>p.trim()).filter(Boolean).map(p=>p.startsWith("## ")?`<h2>${inl(p.slice(3))}</h2>`:p.startsWith("^ ")?`<p dir="auto" class="foot" style="font:15px/1.6 Manrope,system-ui,sans-serif;color:#555;${f++?"":"border-top:1px solid #e2e2e2;padding-top:18px;margin-top:36px;"}">${inl(p.slice(2))}</p>`:`<p dir="auto">${inl(p)}</p>`).join("")};


const V={
async beranda(){const l=await loadList();return `<section class="hero band"><div class="wrap"><div><h1>Libraryan</h1><p>Tulisan singkat tentang Islam, kebiasaan, edukasi, pengembangan diri, dan juga seputar kehidupan.</p><div class="acts"><a class="btn" href="#artikel">Mulai membaca</a><a class="btn ghost" href="#ebook">Lihat ebook</a></div></div><div class="fig">${shelfSvg}</div></div></section>
<section class="band"><div class="wrap shelves"><a href="#artikel"><span class="tag">Gratis</span><b>Artikel</b><p>Tulisan singkat yang bisa dibaca siapa saja, kapan saja.</p></a><a href="#ebook"><span class="tag paid">Berbayar</span><b>Ebook dan buku ilmiah</b><p>Tulisan yang lebih panjang dan mendalam. Pembelian dilakukan di lynk.id.</p></a></div></section>
<section class="band" style="padding-top:0"><div class="wrap"><div class="sec-h"><h2>Artikel terbaru</h2><a class="back" href="#artikel">Lihat semua</a></div><div class="grid">${cardsHtml(l.slice(0,3))}</div></div></section>
<section class="band" style="padding-top:0"><div class="wrap"><div class="sec-h"><h2>Karya tulis berbayar</h2><a class="back" href="#ebook">Lihat semua</a></div>${ebookHtml(ebookList().slice(0,3))}</div></section>`},
async ebook(){return `<section class="band"><div class="wrap"><div class="sec-h"><div><h2>Ebook dan buku ilmiah</h2><p class="note" style="font-size:15px;margin:8px 0 0">Tulisan berbayar. Pembayaran dan pengiriman file dilakukan di lynk.id.</p></div>${EB.toko&&/^https:/.test(EB.toko)?`<a class="btn ghost" href="${esc(EB.toko)}" target="_blank" rel="noopener">Buka toko lynk.id</a>`:""}</div>${ebookHtml(ebookList())}${EB.sedangDitulis?`<p class="note" style="font-size:15px;margin-top:24px"><b style="color:var(--ink)">Sedang ditulis:</b> ${esc(EB.sedangDitulis)}</p>`:""}</div></section>`},
async artikel(){const l=await loadList();const cats=["Semua",...new Set(l.map(a=>a.kategori))];const f=cat==="Semua"?l:l.filter(a=>a.kategori===cat);return `<section class="band"><div class="wrap"><div class="sec-h"><h2>Artikel gratis</h2><div class="chips">${cats.map(c=>`<button type="button" class="chip${c===cat?" on":""}" data-cat="${esc(c)}">${esc(c)}</button>`).join("")}</div></div><div class="grid">${cardsHtml(f)}</div></div></section>`},
async baca(slug){
  const l=await loadList();const i=l.findIndex(x=>x.slug===slug);const a=l[i];
  if(!a)return V.artikel();
  const head=`<a class="back" href="#artikel">Kembali ke artikel</a><div class="meta"><span>${esc(a.kategori)}</span><span>${esc(a.menit)} menit baca</span><span>Oleh Ibnukhoir</span></div><h1>${esc(a.judul)}</h1>${artBox(a,i)}`;
  const {data,error}=await sb.from("artikel").select("isi").eq("slug",slug).maybeSingle();
  const nx=l[(i+1)%l.length];
  return `<section class="band"><article class="read">${head}<div class="body">${error||!data?"<p>Artikel tidak dapat dimuat. Coba muat ulang halaman.</p>":bodyHtml(data.isi)}</div>${nx&&nx!==a?`<div class="gate" style="margin-top:36px;text-align:left"><p class="meta" style="margin:0 0 6px">Selanjutnya</p><a href="#baca-${esc(nx.slug)}" style="text-decoration:none"><h2>${esc(nx.judul)}</h2></a></div>`:""}</article></section>`;
}
};

let seq=0;
const render=async()=>{
  const n=++seq;
  let h=(location.hash||"#beranda").slice(1);
  if(h.includes("access_token")||h.includes("error"))h="beranda";
  document.querySelectorAll("[data-nav]").forEach(a=>a.classList.toggle("on",a.dataset.nav===h));
  const html=h.startsWith("baca-")?await V.baca(h.slice(5)):await (V[h]||V.beranda)();
  if(n!==seq)return;
  app.innerHTML=html;
  window.scrollTo(0,0);
};
app.addEventListener("click",async e=>{
  const c=e.target.closest("[data-cat]");if(c){cat=c.dataset.cat;render();return}
});
window.addEventListener("hashchange",render);
render();
}
}
