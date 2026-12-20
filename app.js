{
const CFG=window.LIBRARYAN||{};
const EB=window.LIBRARYAN_EBOOK||{toko:"",daftar:[]};
const app=document.getElementById("app");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const COL=[["#ffffff","#111111"],["#111111","#ffffff"],["#e9e9e9","#111111"],["#333333","#dddddd"],["#f5f5f5","#555555"]];
const art=(c,i)=>`<svg viewBox="0 0 300 120" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" aria-hidden="true"><rect width="300" height="120" fill="${c[0]}"/>${[0,1,2,3,4].map(k=>`<rect x="${30+k*48+(i*7)%20}" y="${30+((k*37+i*13)%30)}" width="${24+(k%2)*10}" height="${90-((k*37+i*13)%30)}" rx="3" fill="${c[1]}" opacity="${.55+k*.09}"/>`).join("")}<rect y="112" width="300" height="8" fill="#000" opacity=".15"/></svg>`;
const cardSvg=u=>`<svg viewBox="0 0 580 400" aria-label="Kartu anggota"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#f1f1f1"/></linearGradient></defs>
<rect x="46" y="52" width="500" height="310" rx="22" fill="#111111" opacity=".12"/>
<rect x="30" y="30" width="500" height="310" rx="22" fill="url(#g)" stroke="#111111" stroke-width="2"/>
<rect x="30" y="30" width="500" height="74" rx="22" fill="#111111"/><rect x="30" y="80" width="500" height="24" fill="#111111"/>
<text x="60" y="76" font-family="Newsreader,Georgia,serif" font-size="28" font-weight="600" fill="#ffffff">Kartu Anggota</text>
<text x="500" y="76" text-anchor="end" font-family="Manrope,sans-serif" font-size="16" font-weight="600" fill="#ffffff">Libraryan</text>
<rect x="60" y="134" width="110" height="130" rx="12" fill="#111111"/><circle cx="115" cy="182" r="26" fill="#ffffff"/><path d="M73 264c4-34 22-48 42-48s38 14 42 48z" fill="#ffffff"/>
<text x="200" y="152" font-family="Manrope,sans-serif" font-size="15" fill="#5b6070">Nama</text>
<text x="200" y="184" font-family="Newsreader,Georgia,serif" font-size="30" font-weight="600" fill="#161616">${esc(u?u.name.slice(0,18):"Nama Anda")}</text>
<text x="200" y="222" font-family="Manrope,sans-serif" font-size="15" fill="#5b6070">Status</text>
<text x="200" y="250" font-family="Manrope,sans-serif" font-size="20" font-weight="800" fill="${u?"#111111":"#999999"}">${u?"Anggota aktif":"Belum terdaftar"}</text>
${[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17].map(k=>`<rect x="${60+k*13}" y="292" width="${k%3?4:8}" height="30" fill="#161616"/>`).join("")}
${u?`<g class="stamp" style="transform-origin:440px 290px"><circle cx="440" cy="290" r="44" fill="none" stroke="#111111" stroke-width="5"/><text x="440" y="297" text-anchor="middle" font-family="Manrope,sans-serif" font-size="18" font-weight="800" fill="#111111">BOLEH</text><text x="440" y="316" text-anchor="middle" font-family="Manrope,sans-serif" font-size="12" font-weight="600" fill="#111111">MEMBACA</text></g>`:""}</svg>`;
const safeUrl=u=>/^https:\/\//.test(String(u||""))?String(u):"#";
const cover=(t,i)=>{const dark=i%2===0;const bg=dark?"#111111":"#f3f3f3",fg=dark?"#ffffff":"#111111";const w=String(t||"Ebook").split(/\s+/);const lines=[];let cur="";w.forEach(x=>{if((cur+" "+x).trim().length>12&&cur){lines.push(cur);cur=x}else cur=(cur+" "+x).trim()});if(cur)lines.push(cur);
return `<svg viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" aria-hidden="true"><rect width="300" height="200" fill="#e9e9e9"/><rect x="104" y="22" width="104" height="160" rx="4" fill="#000" opacity=".15"/><rect x="96" y="16" width="104" height="160" rx="4" fill="${bg}" stroke="#111" stroke-width="2"/><rect x="96" y="16" width="10" height="160" fill="#000" opacity=".25"/>${lines.slice(0,5).map((l,k)=>`<text x="152" y="${52+k*16}" text-anchor="middle" font-family="Newsreader,Georgia,serif" font-size="14" font-weight="600" fill="${fg}">${esc(l)}</text>`).join("")}<rect x="132" y="150" width="40" height="2" fill="${fg}"/><text x="152" y="166" text-anchor="middle" font-family="Manrope,sans-serif" font-size="8" font-weight="600" fill="${fg}">LIBRARYAN</text></svg>`};
const ebookList=()=>{const l=(EB.daftar||[]).filter(b=>b&&b.judul);return l.length?l:[{judul:"Koleksi ebook Libraryan",ringkasan:"Ebook karya Ahmad tentang Islam, kebiasaan, edukasi, dan pengembangan diri. Lihat semua judul dan harganya di lynk.id.",jenis:"Ebook",harga:"",tautan:EB.toko,semua:true}]};
const ebookHtml=l=>`<div class="grid">${l.map((b,i)=>`<a class="card book" href="${esc(safeUrl(b.tautan||EB.toko))}" target="_blank" rel="noopener"><div class="art">${cover(b.judul,i)}</div><div class="bd"><div class="meta"><span class="tag paid">Berbayar</span><span>${esc(b.jenis||"Ebook")}</span>${b.halaman?`<span>${esc(b.halaman)} halaman</span>`:""}</div><h3>${esc(b.judul)}</h3>${b.ringkasan?`<p>${esc(b.ringkasan)}</p>`:""}<div class="buy">${b.harga?`<span>${b.coret?`<s class="note">${esc(b.coret)}</s> `:""}<b>${esc(b.harga)}</b></span>`:"<span></span>"}<span class="btn sm">${b.semua?"Lihat di lynk.id":"Beli di lynk.id"}</span></div></div></a>`).join("")}</div>`;
if(!CFG.supabaseUrl||!CFG.supabaseKey||!window.supabase){
  app.innerHTML='<section class="band"><div class="wrap empty">Website belum disambungkan ke Supabase. Isi file config.js terlebih dahulu.</div></section>';
} else {
const sb=window.supabase.createClient(CFG.supabaseUrl,CFG.supabaseKey);
let user=null,list=null,cat="Semua",after=null;
try{after=sessionStorage.getItem("lib_after")}catch(e){}
const setAfter=v=>{after=v;try{v?sessionStorage.setItem("lib_after",v):sessionStorage.removeItem("lib_after")}catch(e){}};
const nameOf=u=>u?(u.user_metadata?.full_name||u.user_metadata?.name||(u.email||"Anggota").split("@")[0]):"";
const me=()=>user?{name:nameOf(user)}:null;

const loadList=async()=>{
  if(list)return list;
  const {data,error}=await sb.from("daftar_artikel").select("slug,judul,ringkasan,kategori,menit,terbit").order("terbit",{ascending:false});
  if(error){console.error(error);return []}
  list=data||[];return list;
};
const cardsHtml=l=>l.length?l.map((a,i)=>`<a class="card" href="#baca-${esc(a.slug)}"><div class="art">${art(COL[i%COL.length],i)}</div><div class="bd"><div class="meta"><span class="tag">Gratis</span><span>${esc(a.kategori)}</span><span>${esc(a.menit)} menit baca</span></div><h3>${esc(a.judul)}</h3><p>${esc(a.ringkasan)}</p>${user?"":`<span class="lock">Daftar untuk membaca</span>`}</div></a>`).join(""):'<p class="empty">Belum ada artikel.</p>';
const bodyHtml=t=>String(t||"").split(/\n\s*\n/).map(p=>p.trim()).filter(Boolean).map(p=>p.startsWith("## ")?`<h2>${esc(p.slice(3))}</h2>`:`<p>${esc(p).replace(/\n/g,"<br>")}</p>`).join("");

let prov={google:false,facebook:false};
const provReady=fetch(CFG.supabaseUrl+"/auth/v1/settings",{headers:{apikey:CFG.supabaseKey}}).then(r=>r.json()).then(j=>{prov={google:!!j.external?.google,facebook:!!j.external?.facebook}}).catch(()=>{});
const oauthHtml=()=>{const b=[prov.google?`<button class="btn" type="button" data-oauth="google">Lanjut dengan Google</button>`:"",prov.facebook?`<button class="btn" type="button" data-oauth="facebook">Lanjut dengan Facebook</button>`:""].join("");return b?`<div class="oauth">${b}</div><div class="or">atau dengan email</div>`:""};

const V={
async beranda(){const l=await loadList();const u=me();return `<section class="hero band"><div class="wrap"><div><p class="kicker">Jurnal Libraryan</p><h1>Artikel gratis dan ebook pilihan</h1><p>Tulisan singkat tentang Islam, kebiasaan, edukasi, pengembangan diri, dan juga seputar kehidupan. Daftar sekali, lalu baca semua artikel kapan saja.</p><div class="acts">${u?`<a class="btn" href="#artikel">Mulai membaca</a>`:`<a class="btn" href="#daftar">Daftar gratis</a><a class="btn ghost" href="#masuk">Sudah punya akun</a>`}</div></div><div class="fig">${cardSvg(u)}</div></div></section>
<section class="band"><div class="wrap shelves"><a href="#artikel"><span class="tag">Gratis</span><b>Artikel</b><p>Tulisan singkat yang bisa dibaca semua anggota. Cukup daftar akun gratis sekali.</p></a><a href="#ebook"><span class="tag paid">Berbayar</span><b>Ebook dan buku ilmiah</b><p>Tulisan yang lebih panjang dan mendalam. Pembelian dilakukan di lynk.id.</p></a></div></section>
<section class="band" style="padding-top:0"><div class="wrap"><div class="sec-h"><h2>Artikel terbaru</h2><a class="back" href="#artikel">Lihat semua</a></div><div class="grid">${cardsHtml(l.slice(0,3))}</div></div></section>
<section class="band" style="padding-top:0"><div class="wrap"><div class="sec-h"><h2>Ebook dan buku</h2><a class="back" href="#ebook">Lihat semua</a></div>${ebookHtml(ebookList().slice(0,3))}</div></section>`},
async ebook(){return `<section class="band"><div class="wrap"><div class="sec-h"><div><h2>Ebook dan buku ilmiah</h2><p class="note" style="font-size:15px;margin:8px 0 0">Tulisan berbayar. Pembayaran dan pengiriman file dilakukan di lynk.id.</p></div>${EB.toko&&/^https:/.test(EB.toko)?`<a class="btn ghost" href="${esc(EB.toko)}" target="_blank" rel="noopener">Buka toko lynk.id</a>`:""}</div>${ebookHtml(ebookList())}</div></section>`},
async artikel(){const l=await loadList();const cats=["Semua",...new Set(l.map(a=>a.kategori))];const f=cat==="Semua"?l:l.filter(a=>a.kategori===cat);return `<section class="band"><div class="wrap"><div class="sec-h"><h2>Artikel gratis</h2><div class="chips">${cats.map(c=>`<button type="button" class="chip${c===cat?" on":""}" data-cat="${esc(c)}">${esc(c)}</button>`).join("")}</div></div><div class="grid">${cardsHtml(f)}</div></div></section>`},
async daftar(){await provReady;const oauth=oauthHtml();return `<section class="band"><form class="form" id="fDaftar" novalidate><h1>Buat akun</h1><div class="msg${after?" info":""}" id="m">${after?"Daftar atau masuk dulu untuk membaca artikel itu.":""}</div>${oauth}<label>Nama<input id="dNama" autocomplete="name" required></label><label>Email<input id="dEmail" type="email" autocomplete="email" required></label><label>Kata sandi (min. 6 karakter)<input id="dPass" type="password" autocomplete="new-password" required></label><button class="btn" type="submit">Daftar</button><p class="alt">Sudah punya akun? <a href="#masuk">Masuk</a></p></form></section>`},
async masuk(){await provReady;const oauth=oauthHtml();return `<section class="band"><form class="form" id="fMasuk" novalidate><h1>Masuk</h1><div class="msg${after?" info":""}" id="m">${after?"Masuk dulu untuk membaca artikel itu.":""}</div>${oauth}<label>Email<input id="mEmail" type="email" autocomplete="email" required></label><label>Kata sandi<input id="mPass" type="password" autocomplete="current-password" required></label><button class="btn" type="submit">Masuk</button><p class="alt">Belum punya akun? <a href="#daftar">Daftar gratis</a></p></form></section>`},
async baca(slug){
  const l=await loadList();const i=l.findIndex(x=>x.slug===slug);const a=l[i];
  if(!a)return V.artikel();
  const head=`<a class="back" href="#artikel">Kembali ke artikel</a><div class="meta"><span>${esc(a.kategori)}</span><span>${esc(a.menit)} menit baca</span><span>Oleh Ahmad</span></div><h1>${esc(a.judul)}</h1><div class="art">${art(COL[i%COL.length],i)}</div>`;
  if(!user)return `<section class="band"><article class="read">${head}<div class="body fade"><p>${esc(a.ringkasan)}</p></div><div class="gate"><h2>Lanjutkan membaca dengan akun gratis</h2><p>Artikel ini khusus anggota. Daftar sekali untuk membuka semua artikel.</p><div class="acts"><a class="btn" href="#daftar" data-after="${esc(a.slug)}">Daftar gratis</a><a class="btn ghost" href="#masuk" data-after="${esc(a.slug)}">Masuk</a></div></div></article></section>`;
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
  const u=me();
  document.getElementById("navOut").hidden=!!u;
  document.getElementById("navIn").hidden=!u;
  document.getElementById("hi").textContent=u?"Halo, "+u.name.split(" ")[0]:"";
  document.querySelectorAll("[data-nav]").forEach(a=>a.classList.toggle("on",a.dataset.nav===h));
  if((h==="daftar"||h==="masuk")&&u){location.hash=after?"baca-"+after:"artikel";setAfter(null);return}
  const html=h.startsWith("baca-")?await V.baca(h.slice(5)):await (V[h]||V.beranda)();
  if(n!==seq)return;
  app.innerHTML=html;
  if(h==="artikel"||h==="beranda")setAfter(null);
  window.scrollTo(0,0);
};
const msg=(t,c="err")=>{const m=document.getElementById("m");if(m){m.className="msg "+c;m.textContent=t}};
const ID={"Invalid login credentials":"Email atau kata sandi salah.","User already registered":"Email ini sudah terdaftar. Silakan masuk.","Email not confirmed":"Email belum dikonfirmasi. Cek kotak masuk email Anda."};

app.addEventListener("click",async e=>{
  const c=e.target.closest("[data-cat]");if(c){cat=c.dataset.cat;render();return}
  const g=e.target.closest("[data-after]");if(g)setAfter(g.dataset.after);
  const o=e.target.closest("[data-oauth]");
  if(o){const {error}=await sb.auth.signInWithOAuth({provider:o.dataset.oauth,options:{redirectTo:location.origin+location.pathname}});if(error)msg("Belum bisa masuk dengan "+(o.dataset.oauth==="google"?"Google":"Facebook")+". "+error.message)}
});
app.addEventListener("submit",async e=>{
  e.preventDefault();
  if(e.target.id==="fDaftar"){
    const n=document.getElementById("dNama").value.trim(),em=document.getElementById("dEmail").value.trim(),p=document.getElementById("dPass").value;
    if(!n)return msg("Nama belum diisi.");
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em))return msg("Alamat email belum benar.");
    if(p.length<6)return msg("Kata sandi minimal 6 karakter.");
    const {data,error}=await sb.auth.signUp({email:em,password:p,options:{data:{full_name:n},emailRedirectTo:location.origin+location.pathname}});
    if(error)return msg(ID[error.message]||error.message);
    if(!data.session)msg("Hampir selesai. Kami sudah mengirim tautan konfirmasi ke "+em+". Buka email itu untuk mengaktifkan akun.","info");
  }
  if(e.target.id==="fMasuk"){
    const em=document.getElementById("mEmail").value.trim(),p=document.getElementById("mPass").value;
    const {error}=await sb.auth.signInWithPassword({email:em,password:p});
    if(error)return msg(ID[error.message]||error.message);
  }
});
document.getElementById("logout").addEventListener("click",async()=>{await sb.auth.signOut();location.hash="beranda"});
window.addEventListener("hashchange",render);
sb.auth.onAuthStateChange((ev,session)=>{
  const before=!!user;user=session?.user||null;
  if(ev==="SIGNED_IN"&&!before&&after){const s=after;setAfter(null);if(location.hash!=="#baca-"+s){location.hash="baca-"+s;return}}
  if(ev==="SIGNED_IN"&&!before&&/#(daftar|masuk)?$|access_token/.test(location.hash||"#")&&!after){if(/daftar|masuk|access_token/.test(location.hash)){location.hash="artikel";return}}
  render();
});
}
}
