(function(){
"use strict";
const body=document.body,sidebar=document.getElementById("sidebar"),overlay=document.getElementById("mobileOverlay"),toggle=document.getElementById("sidebarToggle"),breadcrumb=document.getElementById("breadcrumbCurrent");
const names={dashboard:"Dashboard",umum:"Umum",persuratan:"Persuratan",blud:"Keuangan BLUD",bok:"Keuangan BOK",kepegawaian:"Kepegawaian",arsip:"Arsip Dokumen"};
const numberingItems=[{id:"surat-keluar",title:"Penomoran Surat Keluar"},{id:"pb-blud",title:"Penomoran Pemindahbukuan BLUD"},{id:"pb-bok",title:"Penomoran Pemindahbukuan BOK"}];
let currentNumbering="surat-keluar",editingId=null,rows=[];const rowsCache={};
function mobile(){return matchMedia("(max-width:680px)").matches}
function closeNav(){sidebar.classList.remove("mobile-open");overlay.classList.remove("show");overlay.setAttribute("aria-hidden","true")}
function icons(){if(window.lucide)window.lucide.createIcons()}
function dates(){const d=new Date(),full=document.getElementById("fullDate"),top=document.getElementById("todayLabel"),year=document.getElementById("yearNow"),opts={weekday:"long",day:"numeric",month:"long",year:"numeric"};if(full)full.textContent=new Intl.DateTimeFormat("id-ID",opts).format(d);if(top)top.textContent=new Intl.DateTimeFormat("id-ID",{day:"numeric",month:"short",year:"numeric"}).format(d);if(year)year.textContent=d.getFullYear()}
function storageKey(){return "ruangtu-numbering-"+currentNumbering}
function loadRows(){if(Object.prototype.hasOwnProperty.call(rowsCache,currentNumbering)){rows=rowsCache[currentNumbering];return}try{const parsed=JSON.parse(localStorage.getItem(storageKey())||"[]");rows=Array.isArray(parsed)?parsed:[]}catch(e){rows=[]}rowsCache[currentNumbering]=rows}
function renderUmum(){
 const main=document.getElementById("mainContent");
 main.innerHTML='<section class="page-heading"><div><span class="eyebrow">AREA KERJA ADMINISTRASI</span><h1>Umum</h1><p>Administrasi umum Manajemen Klaster 1.</p></div><div class="heading-date"><i data-lucide="calendar-days"></i><span id="fullDate"></span></div></section>'+
 '<nav class="module-headerbar"><span class="module-tab active"><i data-lucide="hash"></i>Penomoran</span></nav>'+
 '<nav class="numbering-tabs" aria-label="Jenis penomoran">'+numberingItems.map(x=>'<button type="button" class="numbering-tab '+(currentNumbering===x.id?'active':'')+'" data-numbering="'+x.id+'">'+x.title+'</button>').join("")+'</nav>'+
 '<section class="numbering-table-panel"><div class="table-panel-heading"><h2 id="numberingTitle"></h2><button type="button" class="save-table-button" id="saveRows"><i data-lucide="save"></i> Simpan</button></div>'+
 '<form class="entry-form" id="entryForm"><input id="entryNumber" type="text" placeholder="Nomor" aria-label="Nomor" required><input id="entrySubject" type="text" placeholder="Perihal" aria-label="Perihal" required><button type="submit" id="entrySubmit"><i data-lucide="plus"></i> Tambah</button><button type="button" class="cancel-edit" id="cancelEdit" hidden>Batal</button></form>'+
 '<div class="table-scroll"><table class="simple-data-table"><thead><tr><th style="width:32%">Nomor</th><th>Perihal</th><th style="width:112px">Aksi</th></tr></thead><tbody id="numberingRows"></tbody></table></div><p class="table-empty" id="tableEmpty" hidden>Belum ada data penomoran.</p><p class="save-feedback" id="saveFeedback" aria-live="polite"></p></section>';
 main.querySelectorAll("[data-numbering]").forEach(btn=>btn.addEventListener("click",()=>{currentNumbering=btn.dataset.numbering;editingId=null;loadRows();renderUmum()}));
 document.getElementById("numberingTitle").textContent=numberingItems.find(x=>x.id===currentNumbering).title;
 document.getElementById("entryForm").addEventListener("submit",addOrUpdate);
 document.getElementById("saveRows").addEventListener("click",saveRows);
 document.getElementById("cancelEdit").addEventListener("click",resetForm);
 renderRows();icons();dates();
}
function renderRows(){
 const tbody=document.getElementById("numberingRows"),empty=document.getElementById("tableEmpty");
 tbody.innerHTML=rows.map((r,i)=>'<tr><td></td><td></td><td class="row-actions"><button type="button" class="row-action edit" data-edit="'+r.id+'" aria-label="Edit data"><i data-lucide="pencil"></i></button><button type="button" class="row-action delete" data-delete="'+r.id+'" aria-label="Hapus data"><i data-lucide="trash-2"></i></button></td></tr>').join("");
 rows.forEach((r,i)=>{const cells=tbody.rows[i].cells;cells[0].textContent=r.number;cells[1].textContent=r.subject});
 empty.hidden=rows.length>0;
 tbody.querySelectorAll("[data-edit]").forEach(b=>b.addEventListener("click",()=>editRow(b.dataset.edit)));
 tbody.querySelectorAll("[data-delete]").forEach(b=>b.addEventListener("click",()=>deleteRow(b.dataset.delete)));
 icons();
}
function addOrUpdate(e){
 e.preventDefault();
 const number=document.getElementById("entryNumber").value.trim(),subject=document.getElementById("entrySubject").value.trim();
 if(!number||!subject)return;
 if(editingId){const item=rows.find(x=>x.id===editingId);if(item){item.number=number;item.subject=subject}}
 else rows.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,7),number,subject});
 resetForm();renderRows();
}
function editRow(id){const item=rows.find(x=>x.id===id);if(!item)return;editingId=id;document.getElementById("entryNumber").value=item.number;document.getElementById("entrySubject").value=item.subject;document.getElementById("entrySubmit").innerHTML='<i data-lucide="check"></i> Perbarui';document.getElementById("cancelEdit").hidden=false;icons();document.getElementById("entryNumber").focus()}
function deleteRow(id){rows=rows.filter(x=>x.id!==id);if(editingId===id)resetForm();renderRows()}
function resetForm(){editingId=null;document.getElementById("entryForm").reset();document.getElementById("entrySubmit").innerHTML='<i data-lucide="plus"></i> Tambah';document.getElementById("cancelEdit").hidden=true;icons()}
function saveRows(){try{localStorage.setItem(storageKey(),JSON.stringify(rows));rowsCache[currentNumbering]=rows;const feedback=document.getElementById("saveFeedback");feedback.textContent="Data berhasil disimpan pada browser ini.";setTimeout(()=>{if(feedback)feedback.textContent=""},3500)}catch(e){document.getElementById("saveFeedback").textContent="Penyimpanan gagal. Periksa ruang penyimpanan browser."}}
function navigate(page,sub){
 if(!names[page])page="dashboard";
 document.querySelectorAll("[data-page]").forEach(a=>{const active=a.dataset.page===page;a.classList.toggle("active",active);if(active)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
 breadcrumb.textContent=names[page];const main=document.getElementById("mainContent");
 if(page==="dashboard"){location.hash="dashboard";location.reload();return}
 if(page==="umum"){if(sub&&numberingItems.some(x=>x.id===sub))currentNumbering=sub;loadRows();renderUmum()}
 else{const ic={persuratan:"mail",blud:"wallet",bok:"landmark",kepegawaian:"users",arsip:"archive"};main.innerHTML='<section class="page-heading"><div><span class="eyebrow">MODUL ADMINISTRASI</span><h1>'+names[page]+'</h1><p>Ruang kerja '+names[page]+' Manajemen Klaster 1.</p></div><div class="heading-date"><i data-lucide="calendar-days"></i><span id="fullDate"></span></div></section><section class="module-placeholder"><div class="placeholder-icon"><i data-lucide="'+ic[page]+'"></i></div><span class="placeholder-label">MODUL DALAM TAHAP PENGEMBANGAN</span><h2>'+names[page]+'</h2><p>Kerangka modul sudah disiapkan. Fitur dan alur kerja akan dibangun setelah kebutuhan operasional modul ini ditetapkan.</p><a href="#dashboard" class="back-dashboard" data-page-link="dashboard"><i data-lucide="arrow-left"></i>Kembali ke dashboard</a></section>';icons();dates()}
 if(mobile())closeNav();
}
toggle.addEventListener("click",()=>{if(mobile()){sidebar.classList.toggle("mobile-open");overlay.classList.toggle("show",sidebar.classList.contains("mobile-open"));overlay.setAttribute("aria-hidden",String(!sidebar.classList.contains("mobile-open")))}else body.classList.toggle("nav-collapsed")});
overlay.addEventListener("click",closeNav);
document.addEventListener("click",e=>{const link=e.target.closest("[data-page-link],[data-page]");if(!link)return;e.preventDefault();const page=link.dataset.pageLink||link.dataset.page;history.pushState({page},"","#"+page);navigate(page)});
window.addEventListener("popstate",()=>{const parts=location.hash.slice(1).split("/"),page=parts[0]||"dashboard";if(page==="dashboard")location.reload();else navigate(page,parts[1]||null)});
dates();const parts=location.hash.slice(1).split("/"),initial=parts[0]||"dashboard";if(initial!=="dashboard")navigate(initial,parts[1]||null);icons();
})();