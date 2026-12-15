(function () {
"use strict";
const body=document.body,sidebar=document.getElementById("sidebar"),overlay=document.getElementById("mobileOverlay"),toggle=document.getElementById("sidebarToggle"),breadcrumb=document.getElementById("breadcrumbCurrent");
const names={dashboard:"Dashboard",umum:"Umum",persuratan:"Persuratan",blud:"Keuangan BLUD",bok:"Keuangan BOK",kepegawaian:"Kepegawaian",arsip:"Arsip Dokumen"};
const numberingItems=[
 {id:"surat-keluar",title:"Surat Keluar",desc:"Pencatatan dan pengelolaan nomor surat keluar.",icon:"send",tone:"blue",code:"01"},
 {id:"pb-blud",title:"Pemindahbukuan BLUD",desc:"Penomoran dokumen pemindahbukuan dana BLUD.",icon:"wallet",tone:"green",code:"02"},
 {id:"pb-bok",title:"Pemindahbukuan BOK",desc:"Penomoran dokumen pemindahbukuan dana BOK.",icon:"landmark",tone:"lime",code:"03"}
];
function mobile(){return matchMedia("(max-width:680px)").matches}
function closeNav(){sidebar.classList.remove("mobile-open");overlay.classList.remove("show");overlay.setAttribute("aria-hidden","true")}
function icons(){if(window.lucide)window.lucide.createIcons()}
function dates(){const d=new Date(),full=document.getElementById("fullDate"),top=document.getElementById("todayLabel"),year=document.getElementById("yearNow"),opts={weekday:"long",day:"numeric",month:"long",year:"numeric"};if(full)full.textContent=new Intl.DateTimeFormat("id-ID",opts).format(d);if(top)top.textContent=new Intl.DateTimeFormat("id-ID",{day:"numeric",month:"short",year:"numeric"}).format(d);if(year)year.textContent=d.getFullYear()}
function umumMarkup(selected){
 const active=numberingItems.find(x=>x.id===selected)||null;
 return '<section class="page-heading"><div><span class="eyebrow">AREA KERJA ADMINISTRASI</span><h1>Umum</h1><p>Pusat pengelolaan kebutuhan administrasi umum Manajemen Klaster 1.</p></div><div class="heading-date"><i data-lucide="calendar-days"></i><span id="fullDate"></span></div></section>'+
 '<nav class="module-headerbar" aria-label="Navigasi modul Umum"><a class="module-tab active" href="#umum" aria-current="page"><i data-lucide="hash"></i><span>Penomoran</span></a><span class="headerbar-caption">MODUL UMUM</span></nav>'+
 '<section class="workspace-intro"><div><span class="workspace-kicker">PENOMORAN DOKUMEN</span><h2>Kelola nomor administrasi</h2><p>Pilih jenis penomoran untuk melihat ruang kerja yang sesuai.</p></div><div class="workspace-symbol"><i data-lucide="file-digit"></i></div></section>'+
 '<section class="numbering-grid" aria-label="Jenis penomoran">'+numberingItems.map(x=>'<button type="button" class="numbering-card '+(selected===x.id?'selected':'')+'" data-numbering="'+x.id+'" aria-pressed="'+(selected===x.id)+'"><span class="numbering-card-top"><span class="numbering-icon '+x.tone+'"><i data-lucide="'+x.icon+'"></i></span><span class="numbering-index">'+x.code+'</span></span><strong>'+x.title+'</strong><small>'+x.desc+'</small><span class="numbering-card-link">Buka ruang kerja <i data-lucide="arrow-up-right"></i></span></button>').join("")+'</section>'+
 (active?'<section class="numbering-detail"><div class="detail-heading"><div><span class="workspace-kicker">RUANG KERJA PENOMORAN</span><h3>'+active.title+'</h3></div><span class="detail-status"><i data-lucide="clock-3"></i> Persiapan</span></div><div class="detail-placeholder"><span class="detail-placeholder-icon"><i data-lucide="clipboard-list"></i></span><div><strong>Ruang kerja '+active.title+' dipilih</strong><p>Kerangka tampilan sudah disiapkan. Pola nomor, periode penomoran, pencatatan, dan penyimpanan akan ditentukan sebelum fitur ini diaktifkan.</p></div></div></section>':'<section class="numbering-detail numbering-empty"><div class="detail-empty-icon"><i data-lucide="mouse-pointer-click"></i></div><strong>Pilih jenis penomoran</strong><p>Pilih salah satu kartu di atas untuk membuka ruang kerjanya.</p></section>');
}
function navigate(page,selected){
 if(!names[page])page="dashboard";
 document.querySelectorAll("[data-page]").forEach(a=>{const active=a.dataset.page===page;a.classList.toggle("active",active);if(active)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
 breadcrumb.textContent=names[page];
 const main=document.getElementById("mainContent");
 if(page==="dashboard"){location.hash="dashboard";location.reload();return}
 if(page==="umum"){
  main.innerHTML=umumMarkup(selected||null);
  main.querySelectorAll("[data-numbering]").forEach(card=>card.addEventListener("click",()=>{history.pushState({page:"umum",selected:card.dataset.numbering},"","#umum/"+card.dataset.numbering);navigate("umum",card.dataset.numbering)}));
 }else{
  const iconsByPage={persuratan:"mail",blud:"wallet",bok:"landmark",kepegawaian:"users",arsip:"archive"};
  main.innerHTML='<section class="page-heading"><div><span class="eyebrow">MODUL ADMINISTRASI</span><h1>'+names[page]+'</h1><p>Ruang kerja '+names[page]+' Manajemen Klaster 1.</p></div><div class="heading-date"><i data-lucide="calendar-days"></i><span id="fullDate"></span></div></section><section class="module-placeholder"><div class="placeholder-icon"><i data-lucide="'+iconsByPage[page]+'"></i></div><span class="placeholder-label">MODUL DALAM TAHAP PENGEMBANGAN</span><h2>'+names[page]+'</h2><p>Kerangka modul sudah disiapkan. Fitur dan alur kerja akan dibangun setelah kebutuhan operasional modul ini ditetapkan.</p><a href="#dashboard" class="back-dashboard" data-page-link="dashboard"><i data-lucide="arrow-left"></i>Kembali ke dashboard</a></section>';
 }
 icons();dates();if(mobile())closeNav();
}
toggle.addEventListener("click",()=>{if(mobile()){sidebar.classList.toggle("mobile-open");overlay.classList.toggle("show",sidebar.classList.contains("mobile-open"));overlay.setAttribute("aria-hidden",String(!sidebar.classList.contains("mobile-open")))}else body.classList.toggle("nav-collapsed")});
overlay.addEventListener("click",closeNav);
document.addEventListener("click",e=>{const link=e.target.closest("[data-page-link],[data-page]");if(!link)return;e.preventDefault();const page=link.dataset.pageLink||link.dataset.page;history.pushState({page},"","#"+page);navigate(page)});
window.addEventListener("popstate",()=>{const parts=location.hash.slice(1).split("/");const page=parts[0]||"dashboard";if(page==="dashboard")location.reload();else navigate(page,parts[1]||null)});
dates();const parts=location.hash.slice(1).split("/"),initial=parts[0]||"dashboard";if(initial!=="dashboard")navigate(initial,parts[1]||null);icons();
})();