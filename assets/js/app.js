(function(){
"use strict";
const body=document.body,sidebar=document.getElementById("sidebar"),overlay=document.getElementById("mobileOverlay"),toggle=document.getElementById("sidebarToggle"),breadcrumb=document.getElementById("breadcrumbCurrent");
const dashboardMarkup=document.getElementById("mainContent").innerHTML;
window.addEventListener("error",function(event){try{let box=document.getElementById("ruangtu-runtime-error");if(!box){box=document.createElement("div");box.id="ruangtu-runtime-error";box.style.cssText="position:fixed;left:12px;right:12px;bottom:12px;z-index:99999;padding:12px 14px;background:#fff1f0;border:1px solid #e5a09a;border-radius:10px;color:#842b24;font:12px/1.5 Arial,sans-serif;box-shadow:0 6px 24px #0002";document.body.appendChild(box)}box.textContent="RUANG TU mengalami kesalahan saat menjalankan aplikasi: "+(event.message||"Kesalahan JavaScript")+". Muat ulang halaman dan kirimkan pesan ini kepada pengelola."}catch(_){}});
const names={dashboard:"Dashboard",umum:"Umum",persuratan:"Persuratan",blud:"Keuangan BLUD",bok:"Keuangan BOK",kepegawaian:"Kepegawaian",arsip:"Arsip Dokumen"};
const numberingItems=[{id:"surat-keluar",title:"Penomoran Surat Keluar"},{id:"pb-blud",title:"Penomoran Pemindahbukuan BLUD"},{id:"pb-bok",title:"Penomoran Pemindahbukuan BOK"}];
const umumSections=[{id:"penomoran",title:"Penomoran",desc:"Pengelolaan nomor surat keluar dan pemindahbukuan."},{id:"notulen",title:"Notulen",desc:"Ruang pengelolaan notulen rapat dan hasil pembahasan."},{id:"bend26",title:"Bend26",desc:"Ruang administrasi Bend26."},{id:"materi-lokmin",title:"Materi Lokmin",desc:"Ruang pengelolaan materi Lokakarya Mini."}];
let currentUmumSection="penomoran",currentNumbering="surat-keluar",editingId=null,rows=[];const rowsCache={};
function mobile(){return matchMedia("(max-width:680px)").matches}
function closeNav(){sidebar.classList.remove("mobile-open");overlay.classList.remove("show");overlay.setAttribute("aria-hidden","true")}
function icons(){if(window.lucide)window.lucide.createIcons()}
function dates(){const d=new Date(),full=document.getElementById("fullDate"),top=document.getElementById("todayLabel"),year=document.getElementById("yearNow"),opts={weekday:"long",day:"numeric",month:"long",year:"numeric"};if(full)full.innerHTML=new Intl.DateTimeFormat("id-ID",opts).format(d)+" <span class=\"live-clock\">"+new Intl.DateTimeFormat("id-ID",{hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:false}).format(d)+" WIB</span>";if(top)top.textContent="";if(year)year.textContent=d.getFullYear()}
function storageKey(){return "ruangtu-numbering-"+currentNumbering}
function loadRows(){if(Object.prototype.hasOwnProperty.call(rowsCache,currentNumbering)){rows=rowsCache[currentNumbering];return}try{const parsed=JSON.parse(localStorage.getItem(storageKey())||"[]");rows=Array.isArray(parsed)?parsed:[]}catch(e){rows=[]}rowsCache[currentNumbering]=rows}
function renderUmum(){
 const main=document.getElementById("mainContent"),section=umumSections.find(x=>x.id===currentUmumSection)||umumSections[0];
 main.innerHTML='<section class="page-heading"><div><span class="eyebrow">AREA KERJA ADMINISTRASI</span><h1>Umum</h1><p>Administrasi umum Manajemen Klaster 1.</p></div><div class="heading-date"><i data-lucide="calendar-days"></i><span id="fullDate"></span></div></section>'+
 '<nav class="module-headerbar umum-headerbar" aria-label="Submenu Umum">'+umumSections.map(x=>'<button type="button" class="module-tab '+(currentUmumSection===x.id?'active':'')+'" data-umum-section="'+x.id+'">'+x.title+'</button>').join("")+'</nav>'+
 (currentUmumSection==="penomoran"?
 '<nav class="numbering-tabs" aria-label="Jenis penomoran">'+numberingItems.map(x=>'<button type="button" class="numbering-tab '+(currentNumbering===x.id?'active':'')+'" data-numbering="'+x.id+'">'+x.title+'</button>').join("")+'</nav>'+
 '<section class="numbering-table-panel"><div class="table-panel-heading"><h2 id="numberingTitle"></h2><button type="button" class="save-table-button" id="saveRows"><i data-lucide="save"></i> Simpan</button></div>'+
 '<form class="entry-form" id="entryForm"><input id="entryNumber" type="text" placeholder="Nomor" aria-label="Nomor" required><input id="entrySubject" type="text" placeholder="Perihal" aria-label="Perihal" required><button type="submit" id="entrySubmit"><i data-lucide="plus"></i> Tambah</button><button type="button" class="cancel-edit" id="cancelEdit" hidden>Batal</button></form>'+
 '<div class="table-scroll"><table class="simple-data-table"><thead><tr><th style="width:32%">Nomor</th><th>Perihal</th><th style="width:112px">Aksi</th></tr></thead><tbody id="numberingRows"></tbody></table></div><p class="table-empty" id="tableEmpty" hidden>Belum ada data penomoran.</p><p class="save-feedback" id="saveFeedback" aria-live="polite"></p></section>'
 :
 '<section class="umum-placeholder"><span class="umum-placeholder-icon"><i data-lucide="'+(currentUmumSection==="notulen"?"notebook-text":currentUmumSection==="bend26"?"file-spreadsheet":"presentation")+'"></i></span><span class="workspace-kicker">AREA KERJA UMUM</span><h2>'+section.title+'</h2><p>'+section.desc+'</p><span class="umum-placeholder-note"><i data-lucide="info"></i> Submenu telah disiapkan. Fitur pengelolaan akan dikembangkan pada tahap berikutnya.</span></section>');
 main.querySelectorAll("[data-umum-section]").forEach(btn=>btn.addEventListener("click",()=>{currentUmumSection=btn.dataset.umumSection;editingId=null;if(currentUmumSection==="penomoran")loadRows();renderUmum()}));
 if(currentUmumSection!=="penomoran"){icons();dates();return}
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

const archiveCategories=[
 {id:"sk",title:"SK",desc:"Surat Keputusan Kepala Puskesmas dan penetapan tim."},
 {id:"sop",title:"SOP",desc:"Standar Operasional Prosedur pelayanan dan administrasi."},
 {id:"regulasi",title:"REGULASI",desc:"Undang-undang, Permenkes, Perbup, surat edaran, dan ketentuan."},
 {id:"notulen",title:"NOTULEN",desc:"Catatan rapat, lokakarya mini, dan hasil pembahasan."},
 {id:"lainnya",title:"DOKUMEN LAINNYA",desc:"Dokumen administrasi lain di luar kategori utama."}
];
let currentArchive="sk",editingArchiveId=null,archiveRows=[],archiveViewMode="table";
function archiveJsonp(params){
 const endpoint=(employeeConfig().GAS_WEB_APP_URL||"").trim();if(!endpoint)return Promise.reject(new Error("URL backend belum dikonfigurasi."));
 return new Promise(async(resolve,reject)=>{try{await ensurePortalSession();const callback="__ruangtuArchive_"+Date.now()+"_"+Math.random().toString(36).slice(2,8),script=document.createElement("script");let done=false;const cleanup=()=>{if(done)return;done=true;delete window[callback];script.remove();clearTimeout(timer)};const timer=setTimeout(()=>{cleanup();reject(new Error("Permintaan arsip melewati batas waktu."))},25000);window[callback]=data=>{cleanup();if(data&&data.ok)resolve(data);else reject(new Error(data?.message||"Data arsip gagal dibaca."))};script.onerror=()=>{cleanup();reject(new Error("Tidak dapat menghubungi backend arsip."))};script.src=endpoint+(endpoint.includes("?")?"&":"?")+new URLSearchParams({...params,session_token:portalSessionToken,callback}).toString();document.head.appendChild(script)}catch(e){reject(e)}});
}
function archivePost(payload){
 return new Promise(async(resolve,reject)=>{try{await ensurePortalSession();const endpoint=(employeeConfig().GAS_WEB_APP_URL||"").trim();if(!endpoint)throw new Error("URL backend belum dikonfigurasi.");const requestId="archive"+Date.now()+Math.random().toString(36).slice(2),frame=document.createElement("iframe"),name="archivePost"+requestId,form=document.createElement("form");payload.requestId=requestId;payload.sessionToken=portalSessionToken;frame.name=name;frame.hidden=true;form.method="POST";form.action=endpoint;form.target=name;form.style.display="none";const input=document.createElement("input");input.type="hidden";input.name="payload";input.value=JSON.stringify(payload);form.appendChild(input);let done=false,timer;const cleanup=()=>{clearTimeout(timer);window.removeEventListener("message",handler);frame.remove();form.remove()};const finish=err=>{if(done)return;done=true;cleanup();if(err)reject(new Error(err));else resolve()};const handler=e=>{const d=e.data;if(!d||d.type!=="RUANGTU_SURATKU_RESULT"||d.requestId!==requestId)return;if(!d.ok)finish(d.message||"Penyimpanan arsip gagal.");else finish()};window.addEventListener("message",handler);document.body.append(frame,form);timer=setTimeout(()=>finish("Tidak menerima konfirmasi dari backend arsip."),60000);form.submit()}catch(e){reject(e)}});
}
async function loadArchiveRows(){const data=await archiveJsonp({action:"archive_list"});archiveRows=Array.isArray(data.rows)?data.rows:[];return archiveRows}
async function renderArsip(){
 const main=document.getElementById("mainContent"),cat=archiveCategories.find(x=>x.id===currentArchive)||archiveCategories[0];
 main.innerHTML='<section class="page-heading"><div><span class="eyebrow">PENGELOLAAN DOKUMEN</span><h1>Arsip Dokumen</h1><p>Pusat penyimpanan, pencarian, dan penelusuran dokumen UPT Puskesmas Lendah I.</p></div><div class="heading-date"><i data-lucide="calendar-days"></i><span id="fullDate"></span></div></section>'+
 '<section class="archive-summary-grid"><div class="archive-summary-card"><i data-lucide="files"></i><div><strong id="archiveTotal">—</strong><span>Total dokumen</span></div></div><div class="archive-summary-card"><i data-lucide="file-check-2"></i><div><strong id="archiveActive">—</strong><span>Dokumen aktif</span></div></div><div class="archive-summary-card"><i data-lucide="folder-open"></i><div><strong id="archiveCategoryCount">10</strong><span>Kategori arsip</span></div></div></section>'+
 '<nav class="module-headerbar archive-headerbar" aria-label="Kategori arsip"><button type="button" class="archive-tab '+(currentArchive==="all"?"active":"")+'" data-archive="all">Semua Dokumen</button>'+archiveCategories.map(x=>'<button type="button" class="archive-tab '+(x.id===currentArchive?'active':'')+'" data-archive="'+x.id+'">'+x.title+'</button>').join("")+'</nav>'+
 '<section class="archive-workspace"><div class="archive-heading"><div><h2 id="archiveTitle">'+(currentArchive==="all"?"Semua Dokumen":cat.title)+'</h2><p id="archiveDesc">'+(currentArchive==="all"?"Telusuri seluruh dokumen dari semua kategori.":cat.desc)+'</p></div><button type="button" class="archive-add-toggle" id="archiveAddToggle"><i data-lucide="upload"></i> Unggah Dokumen</button></div>'+
 '<form class="archive-entry" id="archiveForm" hidden><div class="archive-form-title"><strong id="archiveFormTitle">Tambah dokumen baru</strong><span>Informasi dokumen dan file asli akan disimpan ke Google Drive.</span></div><div class="archive-form-grid"><label>Nama dokumen *<input id="archiveName" required maxlength="180" placeholder="Contoh: SK Penetapan Tim Mutu Tahun 2026"></label><label>Kategori *<select id="archiveCategory" required>'+archiveCategories.map(x=>'<option value="'+x.id+'">'+x.title+'</option>').join("")+'</select></label><label>Nomor / Identitas dokumen<input id="archiveNumber" placeholder="Nomor dokumen (opsional)"></label><label>Tahun dokumen *<input id="archiveYear" type="number" min="1990" max="2100" required value="'+new Date().getFullYear()+'"></label><label>Tanggal dokumen<input id="archiveDate" type="date"></label><label>Status dokumen<select id="archiveStatus"><option value="Aktif">Aktif</option><option value="Tidak Aktif">Tidak Aktif</option></select></label><label class="archive-file-field">File dokumen <span id="archiveFileRequired">*</span><input id="archiveFile" type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"></label><label class="archive-description">Keterangan<textarea id="archiveDescription" rows="2" placeholder="Keterangan tambahan (opsional)"></textarea></label></div><div class="archive-form-actions"><span class="archive-file-hint" id="archiveFileHint">PDF, Word, Excel, atau gambar · Maksimal 5 MB.</span><div><button type="button" class="archive-cancel" id="archiveCancel">Batal</button><button type="submit" class="archive-submit" id="archiveSubmit">Simpan Dokumen</button></div></div></form>'+
 '<div class="archive-toolbar archive-filterbar"><label class="archive-search"><i data-lucide="search"></i><input id="archiveSearch" type="search" placeholder="Cari nama, nomor, keterangan, atau nama file..."></label><select id="archiveYearFilter" aria-label="Filter tahun"><option value="">Semua tahun</option></select><select id="archiveStatusFilter" aria-label="Filter status"><option value="">Semua status</option><option>Aktif</option><option>Tidak Aktif</option></select><div class="archive-view-switch"><button type="button" class="active" data-archive-view="table" title="Tampilan tabel"><i data-lucide="list"></i></button><button type="button" data-archive-view="cards" title="Tampilan kartu"><i data-lucide="layout-grid"></i></button></div><span class="archive-count" id="archiveCount"></span></div>'+
 '<div class="table-scroll" id="archiveTableWrap"><table class="simple-data-table archive-table"><thead><tr><th>Nama Dokumen</th><th>Kategori</th><th>Nomor / Identitas</th><th>Tahun</th><th>Status</th><th>Aksi</th></tr></thead><tbody id="archiveRows"></tbody></table></div><div class="archive-card-grid" id="archiveCardGrid" hidden></div><p class="table-empty" id="archiveEmpty" hidden>Belum ada dokumen yang sesuai dengan pencarian.</p><p class="archive-storage-note" id="archiveStorageNote"><i data-lucide="cloud"></i> File tersimpan di Google Drive dan informasi dokumen tercatat di spreadsheet arsip. Penghapusan dilakukan dengan menonaktifkan dokumen, bukan menghapus file asli.</p></section>';
 main.querySelectorAll("[data-archive]").forEach(b=>b.addEventListener("click",()=>{currentArchive=b.dataset.archive;editingArchiveId=null;renderArsip()}));
 document.getElementById("archiveAddToggle").addEventListener("click",()=>{const f=document.getElementById("archiveForm");f.hidden=!f.hidden;if(!f.hidden){document.getElementById("archiveCategory").value=currentArchive==="all"?"sk":currentArchive;document.getElementById("archiveName").focus()}});
 document.getElementById("archiveCancel").addEventListener("click",resetArchiveForm);
 document.getElementById("archiveForm").addEventListener("submit",saveArchiveForm);
 document.getElementById("archiveSearch").addEventListener("input",renderArchiveRows);
 document.getElementById("archiveYearFilter").addEventListener("change",renderArchiveRows);
 document.getElementById("archiveStatusFilter").addEventListener("change",renderArchiveRows);
 main.querySelectorAll("[data-archive-view]").forEach(b=>b.addEventListener("click",()=>{archiveViewMode=b.dataset.archiveView;main.querySelectorAll("[data-archive-view]").forEach(x=>x.classList.toggle("active",x===b));renderArchiveRows()}));
 document.getElementById("archiveFile").addEventListener("change",e=>{const f=e.target.files[0];document.getElementById("archiveFileHint").textContent=f?f.name+" · "+formatBytes(f.size):"PDF, Word, Excel, atau gambar · Maksimal 5 MB."});
 try{await loadArchiveRows();document.getElementById("archiveStorageNote").innerHTML='<i data-lucide="cloud-check"></i> File tersimpan di Google Drive. Metadata dikelola melalui spreadsheet arsip.';const years=[...new Set(archiveRows.map(x=>String(x.year||"")).filter(Boolean))].sort().reverse();document.getElementById("archiveYearFilter").innerHTML='<option value="">Semua tahun</option>'+years.map(y=>'<option value="'+y+'">'+y+'</option>').join("")}
 catch(e){document.getElementById("archiveStorageNote").textContent=e.message||"Gagal memuat arsip.";suratkuNotify(e.message||"Arsip tidak dapat dimuat.","error")}
 renderArchiveRows();icons();dates();
}
function formatBytes(n){if(n<1024)return n+" B";if(n<1048576)return (n/1024).toFixed(1)+" KB";return (n/1048576).toFixed(1)+" MB"}
function renderArchiveRows(){
 const tbody=document.getElementById("archiveRows");if(!tbody)return;
 const q=(document.getElementById("archiveSearch").value||"").toLocaleLowerCase("id"),year=document.getElementById("archiveYearFilter").value,status=document.getElementById("archiveStatusFilter").value;
 const filtered=archiveRows.filter(x=>(currentArchive==="all"||archiveCategoryId(x.category)===currentArchive)&&(!year||String(x.year)===year)&&(!status||x.status===status)&&[x.name,x.number,x.description,x.fileName,x.category,x.year].join(" ").toLocaleLowerCase("id").includes(q));
 tbody.innerHTML=filtered.map(x=>'<tr><td><div class="archive-doc-name"><span class="archive-file-icon '+archiveFileTone(x.fileName)+'"><i data-lucide="'+archiveFileIcon(x.fileName)+'"></i></span><div><strong>'+escapeEmployeeHtml(x.name)+'</strong><small>'+escapeEmployeeHtml(x.fileName||"File belum tersedia")+'</small></div></div></td><td>'+escapeEmployeeHtml(archiveCategoryTitle(x.category))+'</td><td>'+escapeEmployeeHtml(x.number||"—")+'</td><td>'+escapeEmployeeHtml(x.year||"—")+'</td><td><span class="archive-status '+(x.status==="Aktif"?"valid":"archived")+'">'+escapeEmployeeHtml(x.status||"Aktif")+'</span></td><td class="row-actions"><button type="button" class="row-action view" data-view="'+escapeEmployeeHtml(x.id)+'" title="Preview"><i data-lucide="eye"></i></button><button type="button" class="row-action edit" data-aedit="'+escapeEmployeeHtml(x.id)+'" title="Edit"><i data-lucide="pencil"></i></button><button type="button" class="row-action delete" data-adelete="'+escapeEmployeeHtml(x.id)+'" title="Nonaktifkan"><i data-lucide="archive"></i></button></td></tr>').join("");
 const cards=document.getElementById("archiveCardGrid");cards.innerHTML=filtered.map(x=>'<article class="archive-doc-card"><div class="archive-doc-card-top"><span class="archive-file-icon '+archiveFileTone(x.fileName)+'"><i data-lucide="'+archiveFileIcon(x.fileName)+'"></i></span><span class="archive-status '+(x.status==="Aktif"?"valid":"archived")+'">'+escapeEmployeeHtml(x.status||"Aktif")+'</span></div><strong>'+escapeEmployeeHtml(x.name)+'</strong><small>'+escapeEmployeeHtml(archiveCategoryTitle(x.category))+' · '+escapeEmployeeHtml(x.year||"")+'</small><p>'+escapeEmployeeHtml(x.description||x.fileName||"Tidak ada keterangan")+'</p><div class="archive-card-actions"><button type="button" data-view="'+escapeEmployeeHtml(x.id)+'"><i data-lucide="eye"></i> Preview</button><button type="button" data-aedit="'+escapeEmployeeHtml(x.id)+'"><i data-lucide="pencil"></i></button><button type="button" data-adelete="'+escapeEmployeeHtml(x.id)+'"><i data-lucide="archive"></i></button></div></article>').join("");
 document.getElementById("archiveTableWrap").hidden=archiveViewMode!=="table";cards.hidden=archiveViewMode!=="cards";document.getElementById("archiveEmpty").hidden=filtered.length>0;document.getElementById("archiveCount").textContent=filtered.length+" dari "+archiveRows.filter(x=>currentArchive==="all"||archiveCategoryId(x.category)===currentArchive).length+" dokumen";
 document.getElementById("archiveTotal").textContent=archiveRows.length;document.getElementById("archiveActive").textContent=archiveRows.filter(x=>x.status==="Aktif").length;
 tbody.querySelectorAll("[data-aedit]").forEach(b=>b.addEventListener("click",()=>editArchive(b.dataset.aedit)));cards.querySelectorAll("[data-aedit]").forEach(b=>b.addEventListener("click",()=>editArchive(b.dataset.aedit)));
 document.querySelectorAll("#archiveRows [data-adelete],#archiveCardGrid [data-adelete]").forEach(b=>b.addEventListener("click",()=>removeArchive(b.dataset.adelete)));
 document.querySelectorAll("#archiveRows [data-view],#archiveCardGrid [data-view]").forEach(b=>b.addEventListener("click",()=>openArchiveFile(b.dataset.view)));
 icons();
}
function archiveCategoryId(id){return archiveCategories.some(x=>x.id===String(id||"").toLowerCase())?String(id||"").toLowerCase():"lainnya"}
function archiveCategoryTitle(id){return archiveCategories.find(x=>x.id===archiveCategoryId(id))?.title||"DOKUMEN LAINNYA"}
function archiveFileIcon(name){const n=String(name||"").toLowerCase();return n.endsWith(".pdf")?"file-pdf":/\.(doc|docx)$/.test(n)?"file-ms-word":/\.(xls|xlsx)$/.test(n)?"file-ms-excel":/\.(jpg|jpeg|png)$/.test(n)?"file-image":"file"}
function archiveFileTone(name){const n=String(name||"").toLowerCase();return n.endsWith(".pdf")?"pdf":/\.(doc|docx)$/.test(n)?"word":/\.(xls|xlsx)$/.test(n)?"excel":"image"}
async function saveArchiveForm(e){
 e.preventDefault();const old=archiveRows.find(x=>x.id===editingArchiveId),file=document.getElementById("archiveFile").files[0];
 if(file&&file.size>5*1024*1024){suratkuNotify("Ukuran file maksimal 5 MB.","error");return}
 if(!old&&!file){suratkuNotify("Pilih file dokumen yang akan diunggah.","error");return}
 const record={id:editingArchiveId||"",category:document.getElementById("archiveCategory").value,name:document.getElementById("archiveName").value.trim(),number:document.getElementById("archiveNumber").value.trim(),year:Number(document.getElementById("archiveYear").value),date:document.getElementById("archiveDate").value,status:document.getElementById("archiveStatus").value,description:document.getElementById("archiveDescription").value.trim()};
 if(!record.name||!record.category||record.year<1990||record.year>2100){suratkuNotify("Lengkapi nama, kategori, dan tahun dokumen.","error");return}
 const btn=document.getElementById("archiveSubmit");btn.disabled=true;suratkuLoading(true,old?"Memperbarui arsip dokumen":"Mengunggah dokumen","File dan metadata sedang disimpan. Mohon tunggu…");
 try{let fileData=null;if(file){fileData=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result).split(",")[1]||"");reader.onerror=()=>reject(new Error("File gagal dibaca."));reader.readAsDataURL(file)})}await archivePost({action:old?"update":"add",channel:"archive",record,file:fileData?{name:file.name,mimeType:file.type||"application/octet-stream",data:fileData}:null});await loadArchiveRows();resetArchiveForm();renderArchiveRows();suratkuNotify(old?"Dokumen berhasil diperbarui.":"Dokumen berhasil diunggah.","success")}
 catch(err){suratkuNotify(err.message||"Penyimpanan arsip gagal.","error")}
 finally{suratkuLoading(false);btn.disabled=false}
}
function editArchive(id){const x=archiveRows.find(v=>v.id===id);if(!x)return;editingArchiveId=id;document.getElementById("archiveForm").hidden=false;document.getElementById("archiveFormTitle").textContent="Ubah informasi dokumen";document.getElementById("archiveName").value=x.name||"";document.getElementById("archiveCategory").value=archiveCategoryId(x.category);document.getElementById("archiveNumber").value=x.number||"";document.getElementById("archiveYear").value=x.year||new Date().getFullYear();document.getElementById("archiveDate").value=x.date||"";document.getElementById("archiveStatus").value=x.status||"Aktif";document.getElementById("archiveDescription").value=x.description||"";document.getElementById("archiveFileHint").textContent="File saat ini: "+(x.fileName||"tersedia")+" · pilih file baru bila ingin mengganti.";document.getElementById("archiveFileRequired").textContent="(opsional saat edit)";document.getElementById("archiveSubmit").textContent="Simpan Perubahan";document.getElementById("archiveAddToggle").scrollIntoView({behavior:"smooth",block:"center"})}
function resetArchiveForm(){editingArchiveId=null;const form=document.getElementById("archiveForm");form.reset();form.hidden=true;document.getElementById("archiveFormTitle").textContent="Tambah dokumen baru";document.getElementById("archiveSubmit").textContent="Simpan Dokumen";document.getElementById("archiveFileRequired").textContent="*";document.getElementById("archiveFileHint").textContent="PDF, Word, Excel, atau gambar · Maksimal 5 MB."}
async function removeArchive(id){const x=archiveRows.find(v=>v.id===id);if(!x||!confirm("Nonaktifkan dokumen ini? File asli tetap tersimpan di Google Drive."))return;try{await archivePost({action:"deactivate",channel:"archive",record:{id}});await loadArchiveRows();renderArchiveRows();suratkuNotify("Dokumen dinonaktifkan. File asli tetap aman.","success")}catch(e){suratkuNotify(e.message||"Dokumen gagal dinonaktifkan.","error")}}
function openArchiveFile(id){const x=archiveRows.find(v=>v.id===id);if(!x)return;const url=x.previewUrl||x.fileUrl;if(!url){suratkuNotify("Tautan file belum tersedia.","error");return}window.open(url,"_blank","noopener")}


const employeeSections=[
 {id:"ringkasan",title:"Ringkasan",icon:"layout-dashboard",desc:"Ikhtisar jumlah pegawai dan komposisi jabatan."},
 {id:"data-pegawai",title:"Data Pegawai",icon:"users",desc:"Direktori dan informasi setiap pegawai."},
 {id:"peta-jabatan",title:"Peta Jabatan",icon:"network",desc:"Diagram struktur jabatan dan kebutuhan organisasi."},
 {id:"cuti",title:"CUTI",icon:"calendar-days",desc:"Kendali pencatatan cuti pegawai."},
 {id:"simanja",title:"SIMANJA",icon:"chart-no-axes-combined",desc:"Sistem Manajemen Penilaian Kinerja dan monitoring presensi."}
];
let currentEmployeeSection="ringkasan";
let currentCutiCategory="pns";
let simanjaDate=new Date().toLocaleDateString("en-CA"),simanjaMonth=new Date().toLocaleDateString("en-CA").slice(0,7),simanjaRangeStart=new Date(new Date().getFullYear(),new Date().getMonth(),1).toLocaleDateString("en-CA"),simanjaRangeEnd=new Date().toLocaleDateString("en-CA"),simanjaKind="apel",simanjaData=null,simanjaLoading=false;

let cutiRows=[],cutiRowsLoaded=false,cutiRowsLoading=false,cutiEditingId="";
let employeeRows=[],employeeRowsLoaded=false,employeeRowsLoading=false,portalSessionToken="",portalLoginPromise=null;
function portalLogin(code){
 if(portalLoginPromise)return portalLoginPromise;
 const endpoint=(employeeConfig().GAS_WEB_APP_URL||"").trim();if(!endpoint)return Promise.reject(new Error("URL backend belum dikonfigurasi."));
 portalLoginPromise=new Promise((resolve,reject)=>{
  const requestId="auth"+Date.now()+Math.random().toString(36).slice(2),frame=document.createElement("iframe"),name="portalAuth"+requestId,form=document.createElement("form");
  frame.name=name;frame.hidden=true;frame.setAttribute("aria-hidden","true");form.method="POST";form.action=endpoint;form.target=name;form.style.display="none";
  const input=document.createElement("input");input.type="hidden";input.name="payload";input.value=JSON.stringify({action:"login",accessCode:code,requestId});form.appendChild(input);
  let done=false,timer;const cleanup=()=>{clearTimeout(timer);window.removeEventListener("message",handler);frame.remove();form.remove();portalLoginPromise=null};
  const finish=(err,token)=>{if(done)return;done=true;cleanup();if(err)reject(new Error(err));else{portalSessionToken=token;resolve(token)}};
  const handler=e=>{const d=e.data;if(!d||d.type!=="RUANGTU_AUTH_RESULT"||d.requestId!==requestId)return;if(!d.ok||!d.token){finish(d.message||"Kode akses tidak valid.");return}finish("",d.token)};
  window.addEventListener("message",handler);document.body.append(frame,form);timer=setTimeout(()=>finish("Login tidak mendapat respons dari backend."),20000);try{form.submit()}catch(err){finish(err.message||"Login gagal.")}
 });return portalLoginPromise;
}
let portalLoginUiPromise=null;
function ensurePortalSession(){
 if(portalSessionToken)return Promise.resolve(portalSessionToken);
 if(portalLoginUiPromise)return portalLoginUiPromise;
 portalLoginUiPromise=new Promise((resolve,reject)=>{
  let settled=false;
  const finish=(error,token)=>{if(settled)return;settled=true;portalLoginUiPromise=null;layer.remove();body.classList.remove("portal-auth-active");if(error)reject(new Error(error));else resolve(token)};
  const layer=document.createElement("main");layer.className="portal-login-page";layer.setAttribute("aria-label","Halaman login RUANG TU");
  layer.innerHTML='<section class="portal-login-showcase"><div class="portal-login-brand"><img src="logo-puskesmas.png" alt="Logo Puskesmas Lendah I"><span><strong>UPT PUSKESMAS LENDAH I</strong><small>LAYANAN ADMINISTRASI INTERNAL</small></span></div><div class="portal-login-showcase-copy"><span class="portal-login-eyebrow">DIGITAL ADMINISTRATION WORKSPACE</span><h1>Satu ruang untuk<br><em>urusan administrasi.</em></h1><p>RUANG TU menghubungkan pengelolaan administrasi, persuratan, kepegawaian, dan dokumen dalam satu lingkungan kerja digital.</p><div class="portal-login-feature"><span><i data-lucide="shield-check"></i></span><div><strong>Akses internal terlindungi</strong><small>Data dan layanan hanya untuk pengguna berwenang.</small></div></div></div><div class="portal-login-showcase-foot">RUANG TU <span>•</span> MANAJEMEN KLASTER 1</div><div class="portal-login-orb portal-login-orb-one"></div><div class="portal-login-orb portal-login-orb-two"></div></section><section class="portal-login-panel"><div class="portal-login-panel-inner"><div class="portal-login-mobile-brand"><img src="logo-puskesmas.png" alt=""><span>UPT PUSKESMAS LENDAH I</span></div><div class="portal-login-panel-icon"><i data-lucide="lock-keyhole"></i></div><span class="portal-login-panel-kicker">SELAMAT DATANG</span><h2>Masuk ke RUANG TU</h2><p class="portal-login-description">Gunakan kode akses portal untuk melanjutkan ke ruang kerja internal.</p><form class="portal-login-form"><label for="portalLoginCode">Kode akses</label><div class="portal-login-input-wrap"><i data-lucide="key-round"></i><input id="portalLoginCode" type="password" autocomplete="current-password" placeholder="Masukkan kode akses" required><button type="button" class="portal-login-toggle" aria-label="Lihat kode akses"><i data-lucide="eye"></i></button></div><p class="portal-login-error" role="alert" aria-live="polite"></p><button class="portal-login-submit" type="submit"><span>Masuk ke portal</span><i data-lucide="arrow-right"></i></button></form><div class="portal-login-security"><i data-lucide="shield-check"></i><span>Koneksi akses internal · Sesi terlindungi</span></div><div class="portal-login-copyright">© '+new Date().getFullYear()+' RUANG TU · UPT Puskesmas Lendah I</div></div></section>';
  body.classList.add("portal-auth-active");body.appendChild(layer);if(window.lucide)window.lucide.createIcons({root:layer});
  const form=layer.querySelector(".portal-login-form"),input=layer.querySelector("#portalLoginCode"),submit=layer.querySelector(".portal-login-submit"),error=layer.querySelector(".portal-login-error"),toggle=layer.querySelector(".portal-login-toggle");
  document.getElementById("portalLogout")?.addEventListener("click",portalLogout);
toggle.addEventListener("click",()=>{const show=input.type==="password";input.type=show?"text":"password";toggle.innerHTML=show?'<i data-lucide="eye-off"></i>':'<i data-lucide="eye"></i>';toggle.setAttribute("aria-label",show?"Sembunyikan kode akses":"Lihat kode akses");if(window.lucide)window.lucide.createIcons({root:toggle})});
  form.addEventListener("submit",async e=>{e.preventDefault();const code=input.value.trim();if(!code){error.textContent="Masukkan kode akses terlebih dahulu.";return}submit.disabled=true;submit.innerHTML='<span>Memverifikasi akses…</span><i data-lucide="loader-circle"></i>';if(window.lucide)window.lucide.createIcons({root:submit});error.textContent="";
   try{const token=await portalLogin(code);finish("",token)}catch(err){error.textContent=err.message||"Login gagal. Periksa kode akses dan koneksi.";submit.disabled=false;submit.innerHTML='<span>Coba masuk kembali</span><i data-lucide="arrow-right"></i>';if(window.lucide)window.lucide.createIcons({root:submit});input.focus()}
  });
  input.focus();
 });
 return portalLoginUiPromise;
}
function portalLogout(){portalSessionToken="";employeeRows=[];window.location.reload()}
function employeeConfig(){return window.RUANGTU_CONFIG||{}}
function employeeMessage(message,type){const el=document.getElementById("employeeAuthMessage");if(!el)return;el.textContent=message;el.className="employee-auth-message "+(type||"")}
function employeePanel(){return '<section class="employee-data-panel"><div class="employee-access-card"><div class="employee-access-icon"><i data-lucide="users"></i></div><div class="employee-access-copy"><strong>Direktori pegawai Puskesmas Lendah I</strong><p>Masukkan kode akses bersama untuk membuka direktori pegawai.</p></div><span class="employee-session-note"><i data-lucide="shield-check"></i> Terlindungi oleh login portal RUANG TU</span></div><p id="employeeAuthMessage" class="employee-auth-message" aria-live="polite">Akses terbatas untuk pengguna yang memiliki kode.</p><section id="employeeDataContent" class="employee-data-content" hidden><div class="employee-data-toolbar"><label class="employee-search"><i data-lucide="search"></i><input id="employeeSearch" type="search" placeholder="Cari nama, NIP, jabatan, atau status..."></label><button type="button" class="employee-refresh" id="employeeRefresh"><i data-lucide="refresh-cw"></i><span>Muat ulang</span></button><button type="button" class="employee-signout" id="employeeSignout">Kunci</button></div><div class="employee-data-meta"><strong id="employeeCount">0 pegawai</strong><span>Data dibaca langsung dari spreadsheet induk</span></div><div class="table-scroll employee-table-scroll"><table class="simple-data-table employee-data-table"><colgroup><col style="width:64px"><col style="width:220px"><col style="width:68px"><col style="width:140px"><col style="width:110px"><col style="width:65px"><col style="width:160px"><col style="width:160px"><col style="width:240px"><col style="width:130px"><col style="width:150px"><col style="width:150px"><col style="width:120px"><col style="width:150px"><col style="width:150px"><col style="width:90px"><col style="width:130px"></colgroup><thead><tr class="employee-group-row"><th colspan="6">IDENTITAS PEGAWAI</th><th colspan="7">DATA KEPEGAWAIAN</th><th colspan="4">KUALIFIKASI &amp; KONTAK</th></tr><tr class="employee-column-row"><th>No.</th><th>Nama</th><th>L/P</th><th>Tempat Lahir</th><th>Tgl Lahir</th><th>Umur</th><th>NIP / No Pegawai</th><th>NIK</th><th>Jabatan</th><th>Pendidikan</th><th>No. STR</th><th>No. SIP</th><th>Unit</th><th>Status Bekerja</th><th>Pangkat</th><th>Golongan</th><th>No. WA</th></tr></thead><tbody id="employeeRows"></tbody></table></div><p class="employee-table-empty" id="employeeTableEmpty" hidden>Tidak ada data yang sesuai dengan pencarian.</p></section></section>'}
function initEmployeeData(){
 const gasUrl=(employeeConfig().GAS_WEB_APP_URL||"").trim();
 if(!gasUrl){employeeMessage("URL Web App GAS belum diatur pada assets/js/config.js.","warning");return}
 requestEmployeeRows();
}
async function requestEmployeeRows(){
 if(employeeRowsLoading)return;employeeRowsLoading=true;employeeMessage("Mengambil data pegawai…","loading");
 try{const token=await ensurePortalSession(),base=(employeeConfig().GAS_WEB_APP_URL||"").trim();
 const data=await new Promise((resolve,reject)=>{const callback="__ruangtuEmployee_"+Date.now()+"_"+Math.random().toString(36).slice(2,8),script=document.createElement("script");let finished=false,timer;const cleanup=()=>{if(finished)return;finished=true;delete window[callback];script.remove();if(timer)clearTimeout(timer)};timer=setTimeout(()=>{cleanup();reject(new Error("Permintaan melewati batas waktu."))},20000);window[callback]=result=>{cleanup();resolve(result)};script.onerror=()=>{cleanup();reject(new Error("Gagal menghubungi backend."))};script.src=base+(base.includes("?")?"&":"?")+"action=employees&callback="+encodeURIComponent(callback)+"&session_token="+encodeURIComponent(token);document.head.appendChild(script)});
 if(!data||!data.success)throw new Error(data?.message||"Data pegawai tidak dapat dibaca.");employeeRows=Array.isArray(data.rows)?data.rows:[];employeeRowsLoaded=true;employeeMessage("Akses portal aktif. "+employeeRows.length+" data pegawai dimuat.","success");const panel=document.getElementById("employeeDataContent");if(panel)panel.hidden=false;renderEmployeeRows();if(currentEmployeeSection==="cuti"||currentEmployeeSection==="simanja")renderKepegawaian();
 }catch(error){employeeMessage(error.message||"Data pegawai tidak dapat dimuat.","error");const state=document.getElementById("leaveRosterState");if(state)state.textContent=error.message||"Data pegawai tidak dapat dimuat."}finally{employeeRowsLoading=false}
}
function renderEmployeeRows(){
 const tbody=document.getElementById("employeeRows"),search=document.getElementById("employeeSearch");if(!tbody)return;
 const q=(search?.value||"").toLocaleLowerCase("id"),filtered=employeeRows.filter(r=>Object.values(r).join(" ").toLocaleLowerCase("id").includes(q));
 const cols=["no","nama","lp","tempatLahir","tglLahir","umur","nip","nik","jabatan","pendidikan","noStr","noSip","unit","status","pangkat","golongan","noWa"];
 tbody.innerHTML=filtered.map((r,i)=>{const status=String(r.status||"").toLocaleLowerCase("id");const statusClass=status.includes("pppk paruh")||status.includes("pppkpw")?"pppkpw":status.includes("pns")?"pns":status.includes("pppk")?"pppk":status.includes("blud")?"blud":"other";return "<tr>"+cols.map((k,j)=>"<td>"+(j===1?"<strong>"+escapeEmployeeHtml(r[k]||"—")+"</strong>":j===13?"<span class=\"employee-status-pill "+statusClass+"\">"+escapeEmployeeHtml(r[k]||"—")+"</span>":escapeEmployeeHtml(r[k]||"—"))+"</td>").join("")+"</tr>"}).join("");
 const count=document.getElementById("employeeCount"),empty=document.getElementById("employeeTableEmpty");if(count)count.textContent=filtered.length+" dari "+employeeRows.length+" pegawai";if(empty)empty.hidden=filtered.length>0;
}
function escapeEmployeeHtml(value){return String(value==null?"":value).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]))}
function signOutEmployee(){employeeRows=[];const panel=document.getElementById("employeeDataContent");if(panel)panel.hidden=true;const search=document.getElementById("employeeSearch");if(search)search.value="";const input=document.getElementById("employeeAccessCode");if(input)input.value="";employeeMessage("Direktori dikunci kembali.","");}
const persuratanSections=[
 {id:"suratku",title:"SURATKU",icon:"mail"},
 {id:"srikandi",title:"SRIKANDI",icon:"file-check-2"},
 {id:"konvensional",title:"KONVENSIONAL",icon:"file-text"}
];
let currentPersuratanSection="suratku";
let currentSuratkuYear="2027",currentSuratkuQuarter="tb1";
let suratkuDataCache=null,suratkuIsLoading=false,suratkuLoadError="",suratkuSelectedRecipients=[];
async function suratkuJsonp(params){
 const endpoint=window.RUANGTU_CONFIG?.SURATKU_GAS_WEB_APP_URL||window.RUANGTU_CONFIG?.GAS_WEB_APP_URL||"";
 if(!endpoint)throw new Error("Backend SURATKU belum dikonfigurasi.");
 return new Promise((resolve,reject)=>{
  const callback="ruangtuSuratkuCb"+Date.now()+Math.random().toString(36).slice(2);
  const script=document.createElement("script");
  const timer=setTimeout(()=>{cleanup();reject(new Error("Waktu koneksi habis."))},20000);
  function cleanup(){clearTimeout(timer);delete window[callback];script.remove()}
  window[callback]=data=>{cleanup();if(data&&data.ok)resolve(data);else reject(new Error(data?.message||"Permintaan gagal."))};
  script.src=endpoint+(endpoint.includes("?")?"&":"?")+new URLSearchParams({...params,session_token:portalSessionToken,callback}).toString();
  script.onerror=()=>{cleanup();reject(new Error("Tidak dapat menghubungi backend SURATKU."))};
  document.head.appendChild(script);
 });
}
let suratkuLiveMode=false,suratkuEditingRow=null,suratkuSpreadsheetUrl="";
async function loadSuratkuData(){
 if(suratkuIsLoading)return null;
 suratkuIsLoading=true;suratkuLoadError="";
 try{
  const endpoint=window.RUANGTU_CONFIG?.SURATKU_GAS_WEB_APP_URL||window.RUANGTU_CONFIG?.GAS_WEB_APP_URL||"";
  let data;
  if(!endpoint)throw new Error("URL backend belum dikonfigurasi. Data persuratan tidak tersedia secara publik.");
  await ensurePortalSession();
  data=await suratkuJsonp({action:"list",year:currentSuratkuYear});suratkuLiveMode=true
  if(!data||!["tb1","tb2","tb3","tb4"].every(key=>Array.isArray(data[key])))throw new Error("Format data tidak sesuai");
  if(!Array.isArray(data.tb1))data.tb1=[];if(!Array.isArray(data.tb2))data.tb2=[];
  suratkuSpreadsheetUrl=data.spreadsheetUrl||"";suratkuDataCache=data;return data;
 }catch(error){suratkuLoadError="Data SURATKU belum dapat dimuat: "+error.message;return null}
 finally{suratkuIsLoading=false}
}
function dateToInput(value){const m=String(value||"").match(/^(\d{2})\/(\d{2})\/(\d{4})$/);return m?m[3]+"-"+m[2]+"-"+m[1]:""}
function inputToDate(value){if(!value)return "";const p=value.split("-");return p.length===3?p[2]+"/"+p[1]+"/"+p[0]:""}
function renderSuratkuRows(){
 const tbody=document.getElementById("suratkuRows");if(!tbody)return;
 const data=suratkuDataCache?.[currentSuratkuQuarter]||[];
 const q=(document.getElementById("suratkuSearch")?.value||"").trim().toLocaleLowerCase("id");
 const filtered=data.filter(r=>[r.no,r.nomorSurat,r.tglMasuk,r.asal,r.perihal,r.tglPelaksanaan,r.disposisi,r.keterangan,r.via,r.status].join(" ").toLocaleLowerCase("id").includes(q));
 const esc=escapeEmployeeHtml;
 tbody.innerHTML=filtered.map(r=>{
  const status=r.status||"Belum diproses";
  const cls=status==="Selesai"?"done":status==="Menunggu tindak lanjut"?"waiting":status==="Sudah didisposisikan"?"disposed":"pending";
  const action=suratkuLiveMode?'<button type="button" class="suratku-edit" data-suratku-edit="'+(r.rowNumber||"")+'" title="Edit surat"><i data-lucide="pencil"></i></button>':"—";
  return '<tr><td>'+esc(r.no)+'</td><td>'+esc(r.nomorSurat)+'</td><td>'+esc(r.tglMasuk)+'</td><td>'+esc(r.asal)+'</td><td>'+esc(r.perihal)+'</td><td>'+esc(r.tglPelaksanaan)+'</td><td class="suratku-disposition">'+esc(r.disposisi||"—").replace(/\n/g,"<br>")+'</td><td class="suratku-notes">'+(r.keterangan?esc(r.keterangan).replace(/(https?:\/\/[^\\s]+)/g,'<a href="$1" target="_blank" rel="noopener">$1</a>'):"—")+'</td><td>'+esc(r.via||"—")+'</td><td><span class="suratku-status '+cls+'">'+esc(status)+'</span></td><td class="suratku-row-actions">'+action+'</td></tr>';
 }).join("");
 const total=document.getElementById("suratkuTotal");if(total)total.innerHTML='<strong>'+filtered.length+'</strong> dari '+data.length+' surat';
 const empty=document.getElementById("suratkuEmpty");if(empty){empty.hidden=filtered.length>0;empty.textContent=data.length?"Tidak ada surat yang cocok dengan pencarian.":"Data surat belum tersedia."}
 tbody.querySelectorAll("[data-suratku-edit]").forEach(b=>b.addEventListener("click",()=>openSuratkuEntry(Number(b.dataset.suratkuEdit))));
 const add=document.getElementById("suratkuAdd");if(add)add.disabled=!suratkuLiveMode;
 const mode=document.getElementById("suratkuModeNote");if(mode)mode.textContent=suratkuLiveMode?"Data siap dikelola.":"";
 if(window.lucide)window.lucide.createIcons();
}
function openSuratkuEntry(rowNumber){
 if(!suratkuLiveMode)return;
 const item=rowNumber?(suratkuDataCache?.[currentSuratkuQuarter]||[]).find(x=>Number(x.rowNumber)===rowNumber):null;
 suratkuEditingRow=item?rowNumber:null;
 const form=document.getElementById("suratkuEntryForm");if(!form)return;
 form.hidden=false;
 document.getElementById("suratkuEntryTitle").textContent=item?"Edit Data Surat":"Tambah Surat Masuk";
 document.getElementById("suratkuEntryNo").value=item?.nomorSurat||"";
 document.getElementById("suratkuEntryDate").value=dateToInput(item?.tglMasuk);
 document.getElementById("suratkuEntryOrigin").value=item?.asal||"";
 document.getElementById("suratkuEntrySubject").value=item?.perihal||"";
 document.getElementById("suratkuEntryEventDate").value=dateToInput(item?.tglPelaksanaan);
 suratkuSelectedRecipients=Array.isArray(item?.disposisi)?item.disposisi.slice(0,3):(item?.disposisi?String(item.disposisi).split(/\s*;\s*/).slice(0,3):[]);renderSuratkuDispositionOptions();
 document.getElementById("suratkuEntryNotes").value=item?.keterangan||"";
 document.getElementById("suratkuEntryVia").value=item?.via||"Suratku";
 document.getElementById("suratkuEntryStatus").value=item?.status||"Sudah didisposisikan";

 document.getElementById("suratkuEntryDelete").hidden=!item;
 form.scrollIntoView({behavior:"smooth",block:"start"});
}
const suratkuRecipientOptions=["dr. ISTI ALFRADIANTINA, M.P.H.","dr. USWATUN KHASANAH","dr. Farizca Noviantia Wahyuningtyas","RINI AGUSTINA,A.Md.Kep","RINI WIJAYANTI,A.Md.Kep","TRI ERAWATI LAFRANA,A.Md.Kep","RYAN AGUNG RAMADHAN, A.MK","DEVITA FITRIANINGRUM, A.Md.Kep","KAPRANANING TYAS,A.MK","SIGIT KUSWANTO, A.Md.Kep","drg. TRI KRISTYANTO HADIWARSITO","GANJAR WALUYA,AMKG.","FAJARIYAH,A.Md.Keb","ASIH SUBEKTI,A.Md.Keb","RINA SETYANINGRUM A.Md.Keb","DIAH FIKA NUR RAHMAPUTRA,A.Md.Keb","KISMIYATI,A.Md.Keb","FERANITA RINANINGRUM,A.Md.Keb","ISTI RAHAYU,A.Md","YUSTINA MIA DWI LESTARI,A.Md.Ak","OFY ARUM SUBEKTI,S.Farm.apt","Apt.OFY ARUM SUBEKTI,S.Farm.","SUPRIYATI,A.Md Farm","DRAJAT TEGUH WIYATNO","SEPTIA RAHMATULAILI","AGNES BERTY DWI ANGGORO,A.Md.","DIA WINDY ADESTYA","IRA FITRIYA,S.KM","DEWI RAHMAWATI,S.Tr.Gz","RETNO DEWI PRABANDARI,A.Md","FITRI DENY WIDIASTUTI, S.K.M.","KLARA TRI MEIYANA,S.Gz","SITI FATIMAH, S.KM.","MARIYANTO","MARYANTO","KARTINAH,S.E","APRILIA WIDYASTUTI,S.Pd","GALUH SEPTIKA WURI, S.AK","GALUH PAMBUDI SETIAWAN","BAGYA","SEMUA","SEMUA ASN","SEMUA NON ASN/BLUD"];
function renderSuratkuDispositionOptions(){
 const host=document.getElementById("suratkuDispositionOptions");if(!host)return;
 const q=(document.getElementById("suratkuDispositionSearch")?.value||"").toLocaleLowerCase("id");
 host.innerHTML=suratkuRecipientOptions.filter(n=>n.toLocaleLowerCase("id").includes(q)).map(n=>'<label class="suratku-recipient-option"><input type="checkbox" value="'+escapeEmployeeHtml(n)+'" '+(suratkuSelectedRecipients.includes(n)?"checked":"")+' '+(suratkuSelectedRecipients.length>=3&&!suratkuSelectedRecipients.includes(n)?"disabled":"")+'><span>'+escapeEmployeeHtml(n)+'</span></label>').join("");
 host.querySelectorAll("input").forEach(input=>input.addEventListener("change",()=>{if(input.checked){if(suratkuSelectedRecipients.length<3)suratkuSelectedRecipients.push(input.value)}else suratkuSelectedRecipients=suratkuSelectedRecipients.filter(n=>n!==input.value);renderSuratkuDispositionOptions();updateSuratkuDispositionSummary()}));
 updateSuratkuDispositionSummary();
}
function updateSuratkuDispositionSummary(){const el=document.getElementById("suratkuDispositionSummary");if(el)el.textContent=suratkuSelectedRecipients.length?suratkuSelectedRecipients.join(", "):"Pilih penerima disposisi";}
function closeSuratkuEntry(){const f=document.getElementById("suratkuEntryForm");if(f)f.hidden=true;suratkuEditingRow=null}
function suratkuSubmitPost(payload){
 return new Promise((resolve,reject)=>{
  const endpoint=(window.RUANGTU_CONFIG?.GAS_WEB_APP_URL||"").trim();
  if(!endpoint){reject(new Error("URL backend belum dikonfigurasi."));return}
  const requestId="st"+Date.now()+Math.random().toString(36).slice(2);
  payload.requestId=requestId;payload.sessionToken=portalSessionToken;
  const frame=document.createElement("iframe"),name="suratkuPost"+requestId;
  frame.name=name;frame.hidden=true;frame.setAttribute("aria-hidden","true");
  const form=document.createElement("form");form.method="POST";form.action=endpoint;form.target=name;form.style.display="none";
  const input=document.createElement("input");input.type="hidden";input.name="payload";input.value=JSON.stringify(payload);form.appendChild(input);
  let done=false,timer;
  const cleanup=()=>{clearTimeout(timer);window.removeEventListener("message",onMessage);form.remove();frame.remove()};
  const finish=(error)=>{if(done)return;done=true;cleanup();if(error)reject(new Error(error));else resolve()};
  const onMessage=async(event)=>{
   const data=event.data;
   if(!data||data.type!=="RUANGTU_SURATKU_RESULT"||data.requestId!==requestId)return;
   if(!data.ok){finish(data.message||"Backend menolak perubahan.");return}
   try{
    suratkuDataCache=null;const fresh=await loadSuratkuData();
    if(!fresh)throw new Error("Perubahan diterima backend, tetapi data gagal dimuat ulang: "+suratkuLoadError);
    renderSuratkuRows();closeSuratkuEntry();finish();
   }catch(err){finish(err.message)}
  };
  window.addEventListener("message",onMessage);
  document.body.appendChild(frame);document.body.appendChild(form);
  timer=setTimeout(()=>finish("Tidak menerima konfirmasi dari GAS. Periksa koneksi backend dan deployment."),30000);
  try{form.submit()}catch(err){finish(err.message||"Formulir gagal dikirim.")}
 });
}
async function submitSuratkuEntry(event){
 if(event&&event.preventDefault)event.preventDefault();
 if(!suratkuLiveMode){suratkuNotify("Backend SURATKU belum terhubung. Muat ulang halaman dan periksa koneksi.","error");return}
 const ids=["suratkuEntryNo","suratkuEntryDate","suratkuEntryOrigin","suratkuEntrySubject"];
 const missing=ids.find(id=>!document.getElementById(id)?.value.trim());
 if(missing){const el=document.getElementById(missing);suratkuNotify("Lengkapi semua kolom wajib.","error");el?.focus();return}
 const record={
  nomorSurat:document.getElementById("suratkuEntryNo").value.trim(),
  tglMasuk:inputToDate(document.getElementById("suratkuEntryDate").value),
  asal:document.getElementById("suratkuEntryOrigin").value.trim(),
  perihal:document.getElementById("suratkuEntrySubject").value.trim(),
  tglPelaksanaan:inputToDate(document.getElementById("suratkuEntryEventDate")?.value||""),
  disposisi:suratkuSelectedRecipients.slice(0,3),
  keterangan:(document.getElementById("suratkuEntryNotes")?.value||"").trim(),
  via:(document.getElementById("suratkuEntryVia")?.value||"Suratku").trim(),
  status:document.getElementById("suratkuEntryStatus")?.value||"Belum diproses"
 };
 suratkuLoading(true,suratkuEditingRow?"Memperbarui surat":"Menyimpan surat","Menyimpan perubahan…");
 try{
  await suratkuSubmitPost({action:suratkuEditingRow?"update":"add",year:currentSuratkuYear,quarter:currentSuratkuQuarter,rowNumber:suratkuEditingRow,record});
  suratkuNotify(suratkuEditingRow?"Data surat berhasil diperbarui.":"Surat berhasil ditambahkan.","success");
 }catch(error){suratkuNotify(error.message||"Penyimpanan gagal.","error")}
 finally{suratkuLoading(false)}
}
async function deleteSuratkuEntry(){
 if(!suratkuEditingRow||!confirm("Hapus surat ini dari spreadsheet?"))return;

 suratkuLoading(true,"Menghapus surat","Memproses penghapusan…");
 try{await suratkuSubmitPost({action:"delete",year:currentSuratkuYear,quarter:currentSuratkuQuarter,rowNumber:suratkuEditingRow,});suratkuNotify("Surat berhasil dihapus.","success")}
 catch(error){suratkuNotify(error.message,"error")}
 finally{suratkuLoading(false)}
}
function exportSuratkuPdf(){const rows=suratkuDataCache?.[currentSuratkuQuarter]||[];const title="TRIWULAN "+({tb1:"I",tb2:"II",tb3:"III",tb4:"IV"}[currentSuratkuQuarter]||"I");const period=({tb1:"Januari – Maret",tb2:"April – Juni",tb3:"Juli – September",tb4:"Oktober – Desember"}[currentSuratkuQuarter]||"")+" "+currentSuratkuYear;const esc=escapeEmployeeHtml;const w=window.open("","_blank");if(!w){suratkuNotify("Izinkan pop-up untuk membuat laporan PDF.","error");return}const body=rows.map((r,i)=>"<tr><td>"+(i+1)+"</td><td>"+esc(r.nomorSurat||"")+"</td><td>"+esc(r.tglMasuk||"")+"</td><td>"+esc(r.asal||"")+"</td><td>"+esc(r.perihal||"")+"</td><td>"+esc(r.tglPelaksanaan||"")+"</td><td>"+esc(Array.isArray(r.disposisi)?r.disposisi.join(", "):r.disposisi||"")+"</td><td>"+esc(r.keterangan||"")+"</td><td>"+esc(r.via||"")+"</td><td>"+esc(r.status||"")+"</td></tr>").join("");w.document.write("<!doctype html><html><head><meta charset='utf-8'><title>Laporan "+title+"</title><style>@page{size:A4 landscape;margin:12mm}body{font:10px Arial;color:#173746}h1{font-size:18px;margin:0 0 5px}p{margin:0 0 14px;color:#526b79}table{width:100%;border-collapse:collapse}th,td{border:1px solid #b8c9ce;padding:5px 6px;text-align:left;vertical-align:top}th{background:#e9f5f3;font-size:9px}tr{break-inside:avoid}</style></head><body><h1>LAPORAN SURAT MASUK "+title+"</h1><p>UPT Puskesmas Lendah I · "+period+" · Total "+rows.length+" surat</p><table><thead><tr><th>No</th><th>Nomor Surat</th><th>Tanggal Masuk</th><th>Asal Surat</th><th>Perihal</th><th>Tanggal Pelaksanaan</th><th>Disposisi</th><th>Keterangan</th><th>Via</th><th>Status</th></tr></thead><tbody>"+body+"</tbody></table><script>window.onload=function(){setTimeout(function(){window.print()},300)};<\/script></body></html>");w.document.close()}async function renderPersuratan(){
 const main=document.getElementById("mainContent");
 const quarter=currentSuratkuQuarter;
 const quarterMeta={tb1:{title:"TRIWULAN I",period:"Januari – Maret",sheet:"SURATKU TB I"},tb2:{title:"TRIWULAN II",period:"April – Juni",sheet:"SURATKU TB II"},tb3:{title:"TRIWULAN III",period:"Juli – September",sheet:"SURATKU TB III"},tb4:{title:"TRIWULAN IV",period:"Oktober – Desember",sheet:"SURATKU TB IV"}};
 const quarterData=quarterMeta[quarter]||quarterMeta.tb1;
 const counts={tb1:suratkuDataCache?.tb1?.length||0,tb2:suratkuDataCache?.tb2?.length||0,tb3:suratkuDataCache?.tb3?.length||0,tb4:suratkuDataCache?.tb4?.length||0};
 const tabs='<nav class="module-headerbar correspondence-headerbar" aria-label="Kategori Persuratan">'+persuratanSections.map(x=>'<button type="button" class="correspondence-tab '+(x.id===currentPersuratanSection?'active':'')+'" data-correspondence="'+x.id+'"><i data-lucide="'+x.icon+'"></i><span>'+x.title+'</span></button>').join("")+'</nav>';
 let body='';
 if(currentPersuratanSection==="suratku"){
  body='<section class="suratku-workspace"><div class="suratku-toolbar"><div><span class="suratku-eyebrow">KENDALI SURAT MASUK</span><h2>Data Surat Masuk</h2><p>Rekapitulasi surat masuk berdasarkan data SURATKU.</p></div><div class="suratku-toolbar-actions"><button type="button" class="suratku-export-button" id="suratkuExportPdf"><i data-lucide="file-down"></i><span>Export Laporan PDF</span></button><a class="suratku-source-link" id="suratkuSourceLink" href="https://docs.google.com/spreadsheets/d/1fYrSpGmCpcbcOJsTn_9BhuvvG3gsNG5N6pIsv83uAeo/edit" target="_blank" rel="noopener"><i data-lucide="external-link"></i><span>Buka Spreadsheet</span></a></div></div>'+
   '<div class="suratku-year-bar"><label for="suratkuYear">TAHUN ARSIP</label><select id="suratkuYear"><option value="2026" '+(currentSuratkuYear==="2026"?"selected":"")+' >2026</option><option value="2027" '+(currentSuratkuYear==="2027"?"selected":"")+' >2027</option></select><span class="suratku-year-hint">Arsip tiap tahun tersimpan terpisah</span></div>'+
   '<div class="suratku-quarter-tabs">'+Object.keys(quarterMeta).map(key=>{const q=quarterMeta[key],enabled=currentSuratkuYear!=="2026"||key==="tb3"||key==="tb4";return '<button type="button" class="suratku-quarter '+(quarter===key?"active":"")+(enabled?"":" is-unavailable")+'" data-quarter="'+key+'" '+(enabled?"":"disabled")+'><span>'+q.title+'</span><strong>'+counts[key]+'</strong><small>'+q.period+' '+currentSuratkuYear+'</small></button>'}).join("")+'</div>'+
   '<div class="suratku-data-head"><div><h3>'+quarterData.title+'</h3><p>'+quarterData.period+" "+currentSuratkuYear+' · '+quarterData.sheet+'</p></div><span class="suratku-total" id="suratkuTotal"><strong>'+counts[quarter]+'</strong> surat tercatat</span></div>'+
   '<div class="suratku-entry-toolbar"><button type="button" class="suratku-add-button" id="suratkuAdd" disabled><i data-lucide="plus"></i> Tambah Surat</button><span class="suratku-mode-note" id="suratkuModeNote"></span></div>'+
   '<form class="suratku-entry-form" id="suratkuEntryForm" hidden><div class="suratku-entry-heading"><div><span class="suratku-eyebrow">FORMULIR SURAT MASUK</span><h3 id="suratkuEntryTitle">Tambah Surat Masuk</h3></div><button type="button" class="suratku-close-entry" id="suratkuEntryClose"><i data-lucide="x"></i></button></div><div class="suratku-entry-grid">'+
   '<label>Nomor Surat<input id="suratkuEntryNo" required></label><label>Tanggal Surat Masuk<input id="suratkuEntryDate" type="date" required></label><label>Asal Surat<select id="suratkuEntryOrigin" required><option value="">Pilih asal naskah…</option><option>BAPELKES DIY</option><option>BAPPERIDA</option><option>BKAD</option><option>BKAD Kulon Progo</option><option>BKPSDM Kulon Progo</option><option>DISPERINDAG</option><option>Dinas Kesehatan Kulon Progo</option><option>Kapanewon Lendah</option><option>Panitia HKN Dinas Kesehatan Kabupaten Kulon Progo</option><option>Pemkab Kulon Progo</option><option>RSUD NAS</option><option>RSUD WATES</option><option>Sekretariat Kabupaten</option><option>Sektretariat Kabupaten</option></select></label><label>Perihal<input id="suratkuEntrySubject" required></label><label>Tanggal Pelaksanaan<input id="suratkuEntryEventDate" type="date"></label><label class="suratku-disposition-field">Disposisi (maksimal 3 orang)<div class="suratku-multi-select" id="suratkuDispositionPicker"><button type="button" class="suratku-multi-trigger" id="suratkuDispositionTrigger"><span id="suratkuDispositionSummary">Pilih penerima disposisi</span><i data-lucide="chevron-down"></i></button><div class="suratku-multi-menu" id="suratkuDispositionMenu" hidden><input type="search" id="suratkuDispositionSearch" placeholder="Cari nama pegawai…"><div id="suratkuDispositionOptions"></div></div></div></label><label>Keterangan<input id="suratkuEntryNotes"></label><label>Via<select id="suratkuEntryVia"><option>Suratku</option><option>SRIKANDI</option><option>Konvensional</option><option>Email</option><option>Lainnya</option></select></label><label>Status Tindak Lanjut<select id="suratkuEntryStatus"><option>Belum diproses</option><option>Menunggu tindak lanjut</option><option>Sudah didisposisikan</option><option>Selesai</option></select></label></div><div class="suratku-entry-actions"><button type="button" class="suratku-cancel-button" id="suratkuEntryCancel">Batal</button><button type="button" class="suratku-delete-button" id="suratkuEntryDelete" hidden>Hapus</button><button type="button" class="suratku-save-button" id="suratkuSaveButton"><i data-lucide="save"></i> Simpan Data</button></div></form>'+
   '<div class="suratku-filterbar"><label class="suratku-search"><i data-lucide="search"></i><input type="search" id="suratkuSearch" placeholder="Cari nomor surat, asal surat, atau perihal..."></label><span class="suratku-filter-note">Kolom mengikuti susunan Excel</span></div>'+
   '<div class="suratku-table-wrap"><table class="suratku-table"><thead><tr><th>NO</th><th>NOMOR SURAT</th><th>TGL SURAT MASUK</th><th>ASAL SURAT</th><th>PERIHAL</th><th>TGL PELAKSANAAN</th><th>DISPOSISI</th><th>KETERANGAN</th><th>VIA</th><th>STATUS</th><th>AKSI</th></tr></thead><tbody id="suratkuRows"><tr><td colspan="11">Memuat data surat…</td></tr></tbody></table></div><p class="table-empty" id="suratkuEmpty" hidden></p><p class="save-feedback" id="suratkuSaveFeedback" aria-live="polite"></p>'+
   '<div class="suratku-footnote"><i data-lucide="info"></i><span></span></div></section>';
 }else{
  const label=currentPersuratanSection==="srikandi"?"SRIKANDI":"KONVENSIONAL";
  body=buildOtherChannelMarkup(label);
 }
 main.innerHTML='<section class="page-heading correspondence-page-heading"><div><span class="eyebrow">ADMINISTRASI PERSURATAN</span><h1>Kendali Digital Surat Masuk dan Disposisi</h1><p>Pengelolaan surat masuk dan proses disposisi melalui kanal persuratan.</p></div><div class="heading-date"><i data-lucide="calendar-days"></i><span id="fullDate"></span></div></section>'+tabs+body;
 main.querySelectorAll("[data-correspondence]").forEach(b=>b.addEventListener("click",()=>{currentPersuratanSection=b.dataset.correspondence;renderPersuratan()}));
 document.getElementById("suratkuYear")?.addEventListener("change",async event=>{currentSuratkuYear=event.target.value;currentSuratkuQuarter=currentSuratkuYear==="2026"?"tb3":"tb1";suratkuDataCache=null;await loadSuratkuData();renderPersuratan()});
 main.querySelectorAll("[data-quarter]").forEach(b=>b.addEventListener("click",()=>{if(b.disabled)return;currentSuratkuQuarter=b.dataset.quarter;renderPersuratan()}));
 const search=document.getElementById("suratkuSearch");if(search)search.addEventListener("input",renderSuratkuRows);
 document.getElementById("suratkuAdd")?.addEventListener("click",()=>openSuratkuEntry(null));document.getElementById("suratkuExportPdf")?.addEventListener("click",exportSuratkuPdf);
 document.getElementById("suratkuEntryForm")?.addEventListener("submit",submitSuratkuEntry);
 document.getElementById("suratkuSaveButton")?.addEventListener("click",async(event)=>{event.preventDefault();const button=event.currentTarget;if(button.dataset.busy==="1")return;button.dataset.busy="1";button.disabled=true;const original=button.innerHTML;button.textContent="Memproses…";try{const form=document.getElementById("suratkuEntryForm");if(!form)throw new Error("Formulir tidak ditemukan.");await submitSuratkuEntry({preventDefault:()=>{}})}catch(error){suratkuNotify(error?.message||"Terjadi kesalahan saat menyimpan.","error")}finally{button.dataset.busy="0";button.disabled=false;button.innerHTML=original;if(window.lucide)window.lucide.createIcons()}});
 document.getElementById("suratkuDispositionTrigger")?.addEventListener("click",()=>{const menu=document.getElementById("suratkuDispositionMenu");if(menu)menu.hidden=!menu.hidden});document.getElementById("suratkuDispositionSearch")?.addEventListener("input",renderSuratkuDispositionOptions);document.addEventListener("click",e=>{const picker=document.getElementById("suratkuDispositionPicker"),menu=document.getElementById("suratkuDispositionMenu");if(picker&&menu&&!picker.contains(e.target))menu.hidden=true});document.getElementById("suratkuEntryClose")?.addEventListener("click",closeSuratkuEntry);
 document.getElementById("suratkuEntryCancel")?.addEventListener("click",closeSuratkuEntry);
 document.getElementById("suratkuEntryDelete")?.addEventListener("click",deleteSuratkuEntry);
 icons();dates();
 if(currentPersuratanSection==="suratku"){await loadSuratkuData();const sourceLink=document.getElementById("suratkuSourceLink");if(sourceLink&&suratkuSpreadsheetUrl)sourceLink.href=suratkuSpreadsheetUrl;renderSuratkuRows();if(suratkuLoadError){const empty=document.getElementById("suratkuEmpty");if(empty){empty.hidden=false;empty.textContent=suratkuLoadError}}}
 else{await loadOtherChannel();renderOtherChannelRows();bindOtherChannelForm();}
}

let otherChannelRows=[],otherChannelEditingRow=null,otherChannelBusy=false;
function channelLabel(){return currentPersuratanSection==="srikandi"?"SRIKANDI":"KONVENSIONAL"}
function buildOtherChannelMarkup(label){
 const sheetId=currentPersuratanSection==="srikandi"?"1aUrN0PljDSAuNs_F75oPAN_mlRhsjtqsoGBGtpWBGsI":"1m3Nn1CmL3WDLQXDb18-LUi6kmB_n5GZ61WbryPxNj2Q";
 return '<section class="suratku-workspace"><div class="suratku-toolbar"><div><span class="suratku-eyebrow">KENDALI SURAT MASUK</span><h2>Data Surat Masuk '+label+'</h2><p>Formulir dan pencatatan dengan struktur yang sama seperti SURATKU.</p></div><div class="suratku-toolbar-actions"><button type="button" class="suratku-export-button" id="otherExportPdf"><i data-lucide="file-down"></i> Export Laporan PDF</button><a class="suratku-source-link" href="https://docs.google.com/spreadsheets/d/'+sheetId+'/edit" target="_blank" rel="noopener"><i data-lucide="external-link"></i> Buka Spreadsheet</a></div></div>'+
 '<div class="suratku-data-head"><div><h3>'+label+'</h3><p>Database '+label+' · Sheet1</p></div><span class="suratku-total" id="otherTotal">Memuat data…</span></div>'+
 '<div class="suratku-entry-toolbar"><button type="button" class="suratku-add-button" id="otherAdd"><i data-lucide="plus"></i> Tambah Surat</button></div>'+
 '<form class="suratku-entry-form" id="otherEntryForm" hidden><div class="suratku-entry-heading"><div><span class="suratku-eyebrow">FORMULIR '+label+'</span><h3 id="otherEntryTitle">Tambah Surat Masuk</h3></div><button type="button" class="suratku-close-entry" id="otherClose"><i data-lucide="x"></i></button></div>'+
 '<div class="suratku-entry-grid"><label>Nomor Surat<input id="otherNo" required></label><label>Tanggal Surat Masuk<input id="otherDate" type="date" required></label><label>Asal Surat<input id="otherOrigin" required></label><label>Perihal<input id="otherSubject" required></label><label>Tanggal Pelaksanaan<input id="otherEventDate" type="date"></label><label class="suratku-disposition-field">Disposisi (maksimal 3 orang)<div class="suratku-multi-select" id="otherPicker"><button type="button" class="suratku-multi-trigger" id="otherTrigger"><span id="otherSummary">Pilih penerima disposisi</span><i data-lucide="chevron-down"></i></button><div class="suratku-multi-menu" id="otherMenu" hidden><input id="otherSearchNames" type="search" placeholder="Cari nama pegawai…"><div id="otherOptions"></div></div></div></label><label>Keterangan<input id="otherNotes"></label><label>Via<input id="otherVia" value="'+label+'"></label><label>Status Tindak Lanjut<select id="otherStatus"><option>Belum diproses</option><option>Menunggu tindak lanjut</option><option>Sudah didisposisikan</option><option>Selesai</option></select></label></div>'+
 '<div class="suratku-entry-actions"><button type="button" class="suratku-cancel-button" id="otherCancel">Batal</button><button type="button" class="suratku-delete-button" id="otherDelete" hidden>Hapus</button><button type="submit" class="suratku-save-button" id="otherSave"><i data-lucide="save"></i> Simpan Data</button></div></form>'+
 '<div class="suratku-filterbar"><label class="suratku-search"><i data-lucide="search"></i><input id="otherFilter" type="search" placeholder="Cari nomor surat, asal, atau perihal…"></label></div>'+
 '<div class="suratku-table-wrap"><table class="suratku-table"><thead><tr><th>NO</th><th>NOMOR SURAT</th><th>TGL SURAT MASUK</th><th>ASAL SURAT</th><th>PERIHAL</th><th>TGL PELAKSANAAN</th><th>DISPOSISI</th><th>KETERANGAN</th><th>VIA</th><th>STATUS</th><th>AKSI</th></tr></thead><tbody id="otherRows"><tr><td colspan="11">Memuat data…</td></tr></tbody></table></div><p class="table-empty" id="otherEmpty" hidden></p></section>';
}
async function loadOtherChannel(){
 try{await ensurePortalSession();const d=await suratkuJsonp({action:"entry_list",channel:currentPersuratanSection});otherChannelRows=Array.isArray(d.rows)?d.rows:[];}
 catch(e){otherChannelRows=[];suratkuLoadError="Data "+channelLabel()+" belum dapat dimuat: "+e.message;const empty=document.getElementById("otherEmpty");if(empty){empty.hidden=false;empty.textContent=suratkuLoadError}}
}
function renderOtherChannelRows(){
 const tbody=document.getElementById("otherRows");if(!tbody)return;
 const q=(document.getElementById("otherFilter")?.value||"").toLocaleLowerCase("id");
 const list=otherChannelRows.filter(r=>[r.no,r.nomorSurat,r.tglMasuk,r.asal,r.perihal,r.tglPelaksanaan,r.disposisi,r.keterangan,r.via,r.status].join(" ").toLocaleLowerCase("id").includes(q));
 tbody.innerHTML=list.map(r=>{const st=r.status||"Belum diproses",cls=st==="Selesai"?"done":st==="Menunggu tindak lanjut"?"waiting":st==="Sudah didisposisikan"?"disposed":"pending";return '<tr><td>'+escapeEmployeeHtml(r.no)+'</td><td>'+escapeEmployeeHtml(r.nomorSurat)+'</td><td>'+escapeEmployeeHtml(r.tglMasuk)+'</td><td>'+escapeEmployeeHtml(r.asal)+'</td><td>'+escapeEmployeeHtml(r.perihal)+'</td><td>'+escapeEmployeeHtml(r.tglPelaksanaan)+'</td><td>'+escapeEmployeeHtml((r.disposisi||[]).join("\\n")).replace(/\\n/g,"<br>")+'</td><td>'+escapeEmployeeHtml(r.keterangan||"")+'</td><td>'+escapeEmployeeHtml(r.via||"")+'</td><td><span class="suratku-status '+cls+'">'+escapeEmployeeHtml(st)+'</span></td><td class="suratku-row-actions"><button type="button" class="suratku-edit" aria-label="Edit surat '+escapeEmployeeHtml(r.nomorSurat)+'" data-other-edit="'+r.rowNumber+'"><i data-lucide="pencil"></i></button></td></tr>'}).join("");
 const total=document.getElementById("otherTotal");if(total)total.textContent=list.length+" dari "+otherChannelRows.length+" surat";
 document.getElementById("otherEmpty").hidden=list.length>0;
 tbody.querySelectorAll("[data-other-edit]").forEach(b=>b.addEventListener("click",()=>openOtherEntry(Number(b.dataset.otherEdit))));
 icons();
}
function bindOtherChannelForm(){
 document.getElementById("otherAdd")?.addEventListener("click",()=>openOtherEntry(null));
 document.getElementById("otherClose")?.addEventListener("click",closeOtherEntry);
 document.getElementById("otherCancel")?.addEventListener("click",closeOtherEntry);
 document.getElementById("otherEntryForm")?.addEventListener("submit",saveOtherEntry);
 document.getElementById("otherDelete")?.addEventListener("click",deleteOtherEntry);
 document.getElementById("otherFilter")?.addEventListener("input",renderOtherChannelRows);
 document.getElementById("otherTrigger")?.addEventListener("click",()=>{document.getElementById("otherMenu").hidden=!document.getElementById("otherMenu").hidden});
 document.getElementById("otherSearchNames")?.addEventListener("input",renderOtherDisposition);
 document.getElementById("otherExportPdf")?.addEventListener("click",exportOtherPdf);
 document.addEventListener("click",e=>{const p=document.getElementById("otherPicker"),m=document.getElementById("otherMenu");if(p&&m&&!p.contains(e.target))m.hidden=true});
}
function renderOtherDisposition(){
 const host=document.getElementById("otherOptions");if(!host)return;const q=(document.getElementById("otherSearchNames").value||"").toLocaleLowerCase("id");
 host.innerHTML=suratkuRecipientOptions.filter(n=>n.toLocaleLowerCase("id").includes(q)).map(n=>'<label class="suratku-recipient-option"><input type="checkbox" value="'+escapeEmployeeHtml(n)+'" '+(suratkuSelectedRecipients.includes(n)?"checked":"")+' '+(suratkuSelectedRecipients.length>=3&&!suratkuSelectedRecipients.includes(n)?"disabled":"")+'><span>'+escapeEmployeeHtml(n)+'</span></label>').join("");
 host.querySelectorAll("input").forEach(el=>el.addEventListener("change",()=>{if(el.checked&&suratkuSelectedRecipients.length<3)suratkuSelectedRecipients.push(el.value);else suratkuSelectedRecipients=suratkuSelectedRecipients.filter(x=>x!==el.value);renderOtherDisposition();updateOtherSummary()}));updateOtherSummary();
}
function updateOtherSummary(){const el=document.getElementById("otherSummary");if(el)el.textContent=suratkuSelectedRecipients.length?suratkuSelectedRecipients.join(", "):"Pilih penerima disposisi"}
function openOtherEntry(row){
 const item=row?otherChannelRows.find(x=>Number(x.rowNumber)===row):null;otherChannelEditingRow=item?row:null;suratkuSelectedRecipients=(item?.disposisi||[]).slice(0,3);
 document.getElementById("otherEntryForm").hidden=false;document.getElementById("otherEntryTitle").textContent=item?"Edit Data Surat":"Tambah Surat Masuk";
 document.getElementById("otherNo").value=item?.nomorSurat||"";document.getElementById("otherDate").value=dateToInput(item?.tglMasuk);document.getElementById("otherOrigin").value=item?.asal||"";document.getElementById("otherSubject").value=item?.perihal||"";document.getElementById("otherEventDate").value=dateToInput(item?.tglPelaksanaan);document.getElementById("otherNotes").value=item?.keterangan||"";document.getElementById("otherVia").value=item?.via||channelLabel();document.getElementById("otherStatus").value=item?.status||"Belum diproses";document.getElementById("otherDelete").hidden=!item;renderOtherDisposition();document.getElementById("otherEntryForm").scrollIntoView({behavior:"smooth",block:"start"});
}
function closeOtherEntry(){document.getElementById("otherEntryForm").hidden=true;otherChannelEditingRow=null}
async function postOtherChannel(payload){
 const endpoint=(window.RUANGTU_CONFIG?.GAS_WEB_APP_URL||"").trim();if(!endpoint)throw new Error("URL backend belum dikonfigurasi.");
 const requestId="oc"+Date.now()+Math.random().toString(36).slice(2),frame=document.createElement("iframe"),name="otherPost"+requestId;payload.requestId=requestId;payload.channel=currentPersuratanSection;payload.sessionToken=portalSessionToken;
 frame.name=name;frame.hidden=true;const form=document.createElement("form");form.method="POST";form.action=endpoint;form.target=name;form.style.display="none";const input=document.createElement("input");input.type="hidden";input.name="payload";input.value=JSON.stringify(payload);form.appendChild(input);
 return new Promise((resolve,reject)=>{let done=false;const cleanup=()=>{clearTimeout(timer);window.removeEventListener("message",handler);frame.remove();form.remove()};const finish=e=>{if(done)return;done=true;cleanup();e?reject(new Error(e)):resolve()};const handler=async e=>{const d=e.data;if(!d||d.type!=="RUANGTU_SURATKU_RESULT"||d.requestId!==requestId)return;if(!d.ok){finish(d.message);return}try{await loadOtherChannel();renderOtherChannelRows();closeOtherEntry();finish()}catch(err){finish(err.message)}};window.addEventListener("message",handler);document.body.append(frame,form);const timer=setTimeout(()=>finish("Tidak menerima konfirmasi dari GAS. Perbarui deployment backend."),30000);form.submit()});
}
async function saveOtherEntry(e){
 e.preventDefault();if(otherChannelBusy)return;const required=["otherNo","otherDate","otherOrigin","otherSubject"];if(required.some(id=>!document.getElementById(id).value.trim())){suratkuNotify("Lengkapi kolom wajib terlebih dahulu.","error");return}
 otherChannelBusy=true;const btn=document.getElementById("otherSave");btn.disabled=true;
 const record={nomorSurat:document.getElementById("otherNo").value.trim(),tglMasuk:inputToDate(document.getElementById("otherDate").value),asal:document.getElementById("otherOrigin").value.trim(),perihal:document.getElementById("otherSubject").value.trim(),tglPelaksanaan:inputToDate(document.getElementById("otherEventDate").value),disposisi:suratkuSelectedRecipients.slice(0,3),keterangan:document.getElementById("otherNotes").value.trim(),via:document.getElementById("otherVia").value.trim(),status:document.getElementById("otherStatus").value};
 try{await postOtherChannel({action:otherChannelEditingRow?"update":"add",rowNumber:otherChannelEditingRow,record});suratkuNotify("Data "+channelLabel()+" berhasil disimpan.","success")}
 catch(err){suratkuNotify(err.message,"error")}finally{otherChannelBusy=false;btn.disabled=false}
}
async function deleteOtherEntry(){if(!otherChannelEditingRow||!confirm("Hapus surat ini?"))return;try{await postOtherChannel({action:"delete",rowNumber:otherChannelEditingRow});suratkuNotify("Data berhasil dihapus.","success")}catch(e){suratkuNotify(e.message,"error")}}
function exportOtherPdf(){
 const list=otherChannelRows;const label=channelLabel(),esc=escapeEmployeeHtml;const w=window.open("","_blank");if(!w){suratkuNotify("Izinkan pop-up untuk membuat PDF.","error");return}
 const body=list.map((r,i)=>"<tr><td>"+(i+1)+"</td><td>"+esc(r.nomorSurat)+"</td><td>"+esc(r.tglMasuk)+"</td><td>"+esc(r.asal)+"</td><td>"+esc(r.perihal)+"</td><td>"+esc(r.tglPelaksanaan)+"</td><td>"+esc((r.disposisi||[]).join(", "))+"</td><td>"+esc(r.keterangan||"")+"</td><td>"+esc(r.via||"")+"</td><td>"+esc(r.status||"")+"</td></tr>").join("");
 w.document.write("<!doctype html><html><head><meta charset='utf-8'><title>Laporan "+label+"</title><style>@page{size:A4 landscape;margin:12mm}body{font:10px Arial;color:#173746}h1{font-size:18px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #bbc;padding:5px;text-align:left;vertical-align:top}th{background:#e9f5f3}</style></head><body><h1>LAPORAN SURAT MASUK "+label+"</h1><p>UPT Puskesmas Lendah I · "+list.length+" surat</p><table><thead><tr><th>No</th><th>Nomor</th><th>Tgl Masuk</th><th>Asal</th><th>Perihal</th><th>Tgl Pelaksanaan</th><th>Disposisi</th><th>Keterangan</th><th>Via</th><th>Status</th></tr></thead><tbody>"+body+"</tbody></table><script>window.onload=function(){setTimeout(function(){window.print()},300)};<\/script></body></html>");w.document.close();
}

function renderKepegawaian(){
 const main=document.getElementById("mainContent"),section=employeeSections.find(x=>x.id===currentEmployeeSection)||employeeSections[0];
 const tabs='<nav class="module-headerbar employee-headerbar" aria-label="Navigasi Kepegawaian">'+employeeSections.map(x=>'<button type="button" class="employee-tab '+(x.id===section.id?'active':'')+'" data-employee="'+x.id+'"><i data-lucide="'+x.icon+'"></i><span>'+x.title+'</span></button>').join("")+'</nav>';
 let content="";
 if(section.id==="ringkasan"){
  const pelaksana=[["Operator Layanan Operasional",4],["Pengadministrasi Perkantoran",4],["Pengolah Data dan Informasi",1]];
  const fungsional=[["Dokter",3],["Dokter Gigi",1],["Perawat",7],["Bidan",6],["Terapis Gigi dan Mulut",1],["Pranata Laboratorium Kesehatan",2],["Apoteker",1],["Perekam Medis",1],["Penyuluh Kesehatan",1],["Nutrisionis",2],["Sanitarian",1],["Epidemiolog",1],["Asisten Apoteker Mahir",1]];
  const detailList=(items)=>items.map(x=>'<div class="employee-breakdown-row"><span>'+x[0]+'</span><strong>'+x[1]+'</strong></div>').join("");
  content='<section class="employee-breakdown-wrap">'+
   '<div class="employee-status-overview"><div class="employee-status-overview-title"><div><span class="employee-card-kicker">DATA PEGAWAI TAHUN 2026</span><h2>37 <span>pegawai</span></h2></div><span class="employee-status-total-icon"><i data-lucide="users-round"></i></span></div><div class="employee-status-grid">'+
   '<div class="employee-status-item pns"><span>PNS</span><strong>18</strong><small>pegawai</small></div>'+
   '<div class="employee-status-item pppk"><span>PPPK</span><strong>6</strong><small>pegawai</small></div>'+
   '<div class="employee-status-item paruh-waktu"><span>PPPK Paruh Waktu</span><strong>6</strong><small>pegawai</small></div>'+
   '<div class="employee-status-item blud"><span>BLUD</span><strong>7</strong><small>pegawai</small></div>'+
   '</div></div>'+
   '<div class="employee-breakdown-heading"><div><h2>Rincian Jabatan Pegawai</h2><p>Pengelompokan berdasarkan nomenklatur jabatan pada data pegawai tahun 2026.</p></div></div>'+
   '<div class="employee-breakdown-grid">'+
   '<details class="employee-breakdown-card pelaksana"><summary class="employee-breakdown-card-head"><span class="employee-position-symbol pelaksana"><i data-lucide="clipboard-list"></i></span><div><h3>Jabatan Pelaksana</h3><span>Klik untuk melihat rincian jabatan</span></div><strong class="employee-breakdown-count">9</strong><i class="employee-breakdown-chevron" data-lucide="chevron-down"></i></summary><div class="employee-breakdown-list">'+detailList(pelaksana)+'</div></details>'+
   '<details class="employee-breakdown-card fungsional"><summary class="employee-breakdown-card-head"><span class="employee-position-symbol fungsional"><i data-lucide="stethoscope"></i></span><div><h3>Jabatan Fungsional</h3><span>Klik untuk melihat rincian jabatan</span></div><strong class="employee-breakdown-count">28</strong><i class="employee-breakdown-chevron" data-lucide="chevron-down"></i></summary><div class="employee-breakdown-list">'+detailList(fungsional)+'</div></details>'+
   '</div><p class="employee-data-note"><i data-lucide="info"></i> Jumlah jabatan dikelompokkan berdasarkan nomenklatur pada data pegawai. Total 37 pegawai: 9 pelaksana dan 28 fungsional.</p></section>';
 }else if(section.id==="data-pegawai"){
  content=employeePanel();
 }else{
  if(section.id==="peta-jabatan"){
   const functional=[
    ["Tenaga Sanitasi Lingkungan","Mahir",7,0,1,-1],["Tenaga Sanitasi Lingkungan","Penyelia",8,1,0,1],["Tenaga Sanitasi Lingkungan","Ahli Pertama",8,0,0,0],
    ["Dokter","Ahli Pertama",9,1,1,0],["Dokter","Ahli Muda",10,2,2,0],["Dokter","Ahli Madya",12,0,0,0],
    ["Dokter Gigi","Ahli Pertama",9,0,1,-1],["Dokter Gigi","Ahli Muda",10,1,1,0],
    ["Perawat","Terampil",6,5,5,0],["Perawat","Mahir",7,1,2,-1],["Perawat","Penyelia",8,1,1,0],
    ["Bidan","Terampil",6,3,4,-1],["Bidan","Mahir",7,2,2,0],["Bidan","Penyelia",8,1,1,0],["Bidan","Ahli Madya",11,1,1,0],
    ["Apoteker","Ahli Pertama",8,1,1,0],["Asisten Apoteker","Mahir",7,1,1,0],["Asisten Apoteker","Penyelia",8,0,0,0],
    ["Epidemiolog Kesehatan","Ahli Pertama",8,1,1,0],
    ["Promosi Kesehatan dan Ilmu Perilaku","Mahir",7,0,1,-1],["Promosi Kesehatan dan Ilmu Perilaku","Ahli Pertama",8,1,0,1],
    ["Nutrisionis","Terampil",6,0,1,-1],["Nutrisionis","Penyelia",8,1,0,1],["Nutrisionis","Ahli Pertama",8,1,0,1],
    ["Perekam Medis","Terampil",6,1,1,0],["Perekam Medis","Mahir",7,0,0,0],
    ["Terapis Gigi dan Mulut","Terampil",6,0,0,0],["Terapis Gigi dan Mulut","Mahir",7,0,1,-1],["Terapis Gigi dan Mulut","Penyelia",8,2,0,2],
    ["Pranata Laboratorium Kesehatan","Terampil",6,0,0,0],["Pranata Laboratorium Kesehatan","Mahir",7,0,1,-1],["Pranata Laboratorium Kesehatan","Penyelia",8,1,0,1]
   ];
   const support=[["Pengelola Layanan Kesehatan",6,0,1,-1],["Pengolah Data dan Informasi",6,1,1,0],["Pengadministrasi Perkantoran",5,6,4,2],["Operator Layanan Operasional",3,1,1,0]];
   const fmt=v=>v>0?"+"+v:String(v),cls=v=>v<0?"negative":v>0?"positive":"neutral";
   const functionalRows=functional.map(r=>'<tr><td>'+r[0]+'</td><td>'+r[1]+'</td><td>'+r[2]+'</td><td>'+r[3]+'</td><td>'+r[4]+'</td><td class="'+cls(r[5])+'">'+fmt(r[5])+'</td></tr>').join("");
   const supportRows=support.map(r=>'<tr><td>'+r[0]+'</td><td>'+r[1]+'</td><td>'+r[2]+'</td><td>'+r[3]+'</td><td class="'+cls(r[4])+'">'+fmt(r[4])+'</td></tr>').join("");
   content='<section class="job-map-workspace"><div class="job-map-intro"><div><span class="employee-placeholder-kicker">DASAR PENETAPAN</span><h2>Peta Jabatan Puskesmas Lendah I</h2><p>Disajikan mengikuti bagan pada SK Bupati Kulon Progo Nomor 144-A Tahun 2026, halaman 11.</p></div><span class="job-map-source"><i data-lucide="file-check-2"></i> DOKUMEN RESMI</span></div>'+
   '<div class="job-map-document"><div class="job-map-top"><div class="job-map-root"><small>PIMPINAN UNIT</small><strong>KEPALA PUSKESMAS</strong><em>JF</em></div><span class="job-map-stem"></span></div>'+
   '<div class="job-map-columns"><section class="job-map-column job-map-functional"><div class="job-map-column-title"><strong>JABATAN FUNGSIONAL</strong><span>B 29 · K 30 · -1</span></div><div class="job-map-table-wrap"><table class="job-map-table"><thead><tr><th>Jabatan</th><th>Jenjang</th><th>Kls</th><th>B</th><th>K</th><th>+/-</th></tr></thead><tbody>'+functionalRows+'</tbody></table></div></section>'+
   '<section class="job-map-column job-map-tatausaha"><div class="job-map-column-title"><strong>KEPALA SUBBAGIAN TATA USAHA</strong><span>Kls 8 · B 1 · K 1 · 0</span></div><div class="job-map-table-wrap"><table class="job-map-table support-table"><thead><tr><th>Jabatan</th><th>Kls</th><th>B</th><th>K</th><th>+/-</th></tr></thead><tbody>'+supportRows+'</tbody></table></div>'+
   '<div class="job-map-analysis"><div class="job-map-analysis-title">HASIL ANALISIS JABATAN</div><table class="job-map-table analysis-table"><thead><tr><th>No</th><th>Jabatan</th><th>B</th><th>K</th><th>+/-</th></tr></thead><tbody><tr><td>1</td><td>Jabatan Pimpinan Tinggi</td><td>0</td><td>0</td><td>0</td></tr><tr><td>2</td><td>Jabatan Administrator</td><td>0</td><td>0</td><td>0</td></tr><tr><td>3</td><td>Jabatan Pengawas</td><td>1</td><td>1</td><td>0</td></tr><tr><td>4</td><td>Jabatan Pelaksana</td><td>8</td><td>7</td><td>+1</td></tr><tr><td>5</td><td>Jabatan Fungsional</td><td>29</td><td>30</td><td>-1</td></tr><tr class="analysis-total"><td colspan="2">Jumlah</td><td>38</td><td>38</td><td>0</td></tr></tbody></table><div class="job-map-legend"><strong>Keterangan</strong><span>Kls: Kelas Jabatan</span><span>B: Bezetting / Ketersediaan Pegawai</span><span>K: Kebutuhan / Hasil ABK</span><span>+/-: Lebih atau Kurang</span></div></div></section></div></div><p class="job-map-footnote"><i data-lucide="info"></i> Seluruh nomenklatur, jenjang, kelas, bezetting, kebutuhan, dan selisih mengikuti dokumen SK.</p></section>';
  
  }else if(section.id==="cuti"){
   const categories=[{id:"pns",title:"CUTI PNS",icon:"briefcase-business",tone:"pns",desc:"Pegawai berstatus PNS"},{id:"pppk",title:"CUTI PPPK",icon:"users",tone:"pppk",desc:"Pegawai berstatus PPPK"},{id:"pppkpw",title:"CUTI PPPK PARUH WAKTU",icon:"user-round",tone:"paruh-waktu",desc:"Pegawai berstatus PPPK Paruh Waktu"},{id:"blud",title:"CUTI BLUD",icon:"building-2",tone:"blud",desc:"Pegawai berstatus BLUD"}];
   const selected=categories.find(x=>x.id===currentCutiCategory)||categories[0],statusKey=value=>String(value||"").toLocaleUpperCase("id").replace(/[^A-Z0-9]/g,"");
   const matches=employeeRows.filter(r=>{const v=statusKey(r.status);if(selected.id==="pppkpw")return v.includes("PPPKPARUHWAKTU")||v.includes("PPPKPW");if(selected.id==="pppk")return v.includes("PPPK")&&!v.includes("PARUHWAKTU")&&!v.includes("PPPKPW");return v.includes(selected.id.toUpperCase())});
   const edit=cutiRows.find(r=>r.id===cutiEditingId),editIndex=edit?matches.findIndex(r=>(r.nip||"")===edit.nipPegawai&&r.nama===edit.namaPegawai):-1;
   const options=matches.map((r,i)=>'<option value="'+i+'" '+(i===editIndex?"selected":"")+'>'+escapeEmployeeHtml(r.nama||"Tanpa nama")+' · '+escapeEmployeeHtml(r.nip||r.jabatan||"")+'</option>').join("");
   const delegationOptions=employeeRows.map(r=>'<option value="'+escapeEmployeeHtml(r.nama||"") +'" '+(edit?.pelimpahanTugas===(r.nama||"")?'selected':'')+' >'+escapeEmployeeHtml(r.nama||"Tanpa nama")+' · '+escapeEmployeeHtml(r.nip||r.jabatan||"") +'</option>').join("");
   const records=cutiRows.filter(r=>{const v=statusKey(r.statusPegawai);return selected.id==="pppkpw"?(v.includes("PPPKPARUHWAKTU")||v.includes("PPPKPW")):selected.id==="pppk"?(v.includes("PPPK")&&!v.includes("PARUHWAKTU")&&!v.includes("PPPKPW")):v.includes(selected.id.toUpperCase())});
   const table=records.length?'<div class="leave-roster-table-wrap"><table class="leave-roster-table leave-record-table"><thead><tr><th>PEGAWAI</th><th>JENIS CUTI</th><th>PERIODE</th><th>LAMA</th><th>PELIMPAHAN TUGAS</th><th>AKSI</th></tr></thead><tbody>'+records.map(r=>'<tr><td><strong>'+escapeEmployeeHtml(r.namaPegawai)+'</strong><small>'+escapeEmployeeHtml(r.statusPegawai)+'</small></td><td>'+escapeEmployeeHtml(r.jenisCuti)+'</td><td>'+escapeEmployeeHtml((r.tanggalCuti||[]).map(formatLeaveDate).join(', '))+'</td><td>'+escapeEmployeeHtml(r.lamaCuti)+' hari</td><td>'+escapeEmployeeHtml(r.pelimpahanTugas||"—")+'</td><td class="row-actions"><button type="button" class="row-action edit" data-cuti-edit="'+escapeEmployeeHtml(r.id)+'" title="Edit"><i data-lucide="pencil"></i></button><button type="button" class="row-action delete" data-cuti-delete="'+escapeEmployeeHtml(r.id)+'" title="Hapus"><i data-lucide="trash-2"></i></button></td></tr>').join("")+'</tbody></table></div>':'<div class="leave-roster-empty"><span class="leave-roster-empty-icon"><i data-lucide="calendar-check"></i></span><div><strong>Belum ada catatan cuti</strong><p>Catatan cuti untuk kategori ini akan tampil di sini setelah disimpan.</p></div></div>';
   content='<section class="leave-workspace"><div class="leave-category-grid">'+categories.map(x=>'<button type="button" class="leave-category-card '+x.tone+(x.id===selected.id?' active':'')+'" data-leave-category="'+x.id+'" aria-pressed="'+(x.id===selected.id)+'"><span class="leave-category-icon"><i data-lucide="'+x.icon+'"></i></span><span class="leave-category-copy"><strong>'+x.title+'</strong><small>'+x.desc+'</small></span></button>').join("")+'</div><section class="leave-roster-panel"><div class="leave-roster-heading"><div><span class="employee-placeholder-kicker">KENDALI ADMINISTRASI CUTI</span><h2>'+selected.title+'</h2><p>'+matches.length+' pegawai terdaftar · '+records.length+' catatan cuti</p></div><button type="button" class="leave-roster-refresh" data-leave-refresh><i data-lucide="refresh-cw"></i> Muat ulang</button></div><div class="leave-entry-toolbar"><div><strong>Formulir pencatatan cuti</strong><span>Formulir dibuka saat akan menambah atau mengubah catatan.</span></div><button type="button" class="leave-form-toggle" id="leaveFormToggle"><i data-lucide="plus"></i> Tambah pencatatan</button></div><form class="leave-entry-form" id="leaveEntryForm" hidden><input type="hidden" id="leaveRecordId" value="'+escapeEmployeeHtml(edit?.id||"")+'"><label class="leave-field leave-field-wide">Nama pegawai<select id="leaveEmployee" required><option value="">Pilih pegawai…</option>'+options+'</select></label><label class="leave-field">Jenis cuti<select id="leaveType" required><option value="">Pilih jenis cuti…</option>'+["Cuti Tahunan","Cuti Sakit","Cuti Melahirkan","Cuti Alasan Penting","Cuti Besar","Cuti di Luar Tanggungan Negara","Lainnya"].map(v=>'<option '+(edit?.jenisCuti===v?'selected':'')+'>'+v+'</option>').join("")+'</select></label><div class="leave-field leave-field-wide"><span>Tanggal cuti (dapat dipilih terpisah)</span><div id="leaveDateList" class="leave-date-list">'+(edit?.tanggalCuti?.length?edit.tanggalCuti:['']).map((d,i)=>'<div class="leave-date-row"><input type="date" class="leave-date-input" value="'+escapeEmployeeHtml(d)+'" required><button type="button" class="leave-date-remove" aria-label="Hapus tanggal" '+(i===0?'disabled':'')+'><i data-lucide="x"></i></button></div>').join('')+'</div><button type="button" class="leave-date-add" id="leaveAddDate"><i data-lucide="plus"></i> Tambah tanggal</button></div><label class="leave-field">Jumlah hari cuti<input id="leaveDuration" readonly value="'+escapeEmployeeHtml(edit?.lamaCuti||'')+' hari" placeholder="Otomatis dihitung"></label><label class="leave-field leave-field-wide">Pelimpahan tugas kepada<select id="leaveDelegation"><option value="">Tidak ada pelimpahan tugas</option>'+delegationOptions+'</select></label><label class="leave-field leave-field-wide">Keterangan<textarea id="leaveNotes" rows="2" placeholder="Catatan tambahan (opsional)">'+escapeEmployeeHtml(edit?.keterangan||"")+'</textarea></label><div class="leave-form-actions"><span id="leaveFormFeedback" aria-live="polite"></span><div><button type="button" class="archive-cancel" id="leaveCancelEdit" '+(edit?"":"hidden")+'>Batal edit</button><button type="submit" class="archive-submit" id="leaveSubmit">'+(edit?"Perbarui Catatan":"Simpan Catatan Cuti")+'</button></div></div></form><div class="leave-record-heading"><div><h3>Riwayat / Kendali Cuti</h3><p>Daftar catatan tersimpan pada spreadsheet.</p></div></div><div id="leaveRosterState" class="leave-roster-state">'+(cutiRowsLoading?"Mengambil catatan cuti…":"")+'</div>'+(cutiRowsLoaded?table:'<p class="leave-roster-state">Memuat catatan cuti dari database…</p>')+'</section></section>';

  }else if(section.id==="simanja"){
  const data=simanjaData||{},summary=data.summary||{},apelCounts=summary.apel||{},lokminCounts=summary.lokmin||{},contactList=data.kontak||[],japelRows=data.japel||[],settings=data.settings||{};
  const count=(o,k)=>Number(o[k]||0),totals=o=>Object.keys(o).filter(k=>k!=="Belum Diisi").reduce((n,k)=>n+count(o,k),0);
  const countsMarkup=o=>Object.entries(o).map(([k,v])=>'<span class="simanja-count-chip"><b>'+escapeEmployeeHtml(k)+'</b><strong>'+v+'</strong></span>').join("");
  const list=simanjaKind==="apel"?(data.apel||[]):(data.lokmin||[]);
  const cats=simanjaKind==="apel"?["Hadir","Tidak Hadir Apel","Tidak Hadir Kerja","Cuti","Ijin","Turun Jaga","Sakit","Dinas Luar"]:["Hadir","Tidak Hadir","Dinas Luar","Ijin","Turun Jaga","Cuti"];
  const money=simanjaMoney;
  const settingField=(key,label)=>'<label class="simanja-setting-field"><span>'+label+'</span><input type="number" min="0" step="1" data-simanja-setting="'+key+'" value="'+Number(settings[key]||0)+'"></label>';
  const attendanceTable='<div class="table-scroll"><table class="simple-data-table simanja-table simanja-attendance-recap"><thead><tr><th>No.</th><th>Nama Pegawai</th><th>Hadir</th><th>Tidak Hadir Apel</th><th>Tidak Hadir Kerja</th><th>Cuti</th><th>Ijin</th><th>Turun Jaga</th><th>Sakit</th><th>Dinas Luar</th></tr></thead><tbody>'+(data.rekapApel||[]).map((p,i)=>'<tr><td>'+(i+1)+'</td><td><strong>'+escapeEmployeeHtml(p.nama)+'</strong><small>'+escapeEmployeeHtml(p.status||"")+'</small></td><td>'+Number(p.hadir||0)+'</td><td>'+Number(p.tidakHadirApel||0)+'</td><td>'+Number(p.tidakHadirKerja||0)+'</td><td>'+Number(p.cuti||0)+'</td><td>'+Number(p.ijin||0)+'</td><td>'+Number(p.turunJaga||0)+'</td><td>'+Number(p.sakit||0)+'</td><td>'+Number(p.dinasLuar||0)+'</td></tr>').join("")+'</tbody></table></div>';
  const japelTable='<div class="table-scroll"><table class="simple-data-table simanja-table simanja-finance-table"><thead><tr><th>No.</th><th>Nama Pegawai</th><th>Japel Dasar</th><th>Denda Apel</th><th>Denda Lokmin</th><th>Reward Sehat</th><th>Reward Sakit</th><th>Penerimaan Kotor</th><th>Pajak</th><th>Penerimaan Bersih</th></tr></thead><tbody>'+japelRows.map((p,i)=>'<tr><td>'+(i+1)+'</td><td><strong>'+escapeEmployeeHtml(p.nama)+'</strong><small>'+escapeEmployeeHtml(p.status||"")+'</small></td><td>'+money(p.japelDasar)+'</td><td>'+money(p.dendaApel)+'</td><td>'+money(p.dendaLokmin)+'</td><td>'+money(p.rewardSehat)+'</td><td>'+money(p.rewardSakit)+'</td><td>'+money(p.penerimaanKotor)+'</td><td>'+money(p.pajak)+' <small>('+Number(p.pajakPersen||0)+'%)</small></td><td><strong>'+money(p.penerimaanBersih)+'</strong></td></tr>').join("")+'</tbody></table></div>';
  const tabs=[["apel","Presensi Apel","sunrise"],["lokmin","Presensi Lokmin","users"],["kontak","Entry Kontak","heart-pulse"],["rekapApel","Rekap Apel","calendar-check"],["rekapJapel","Rekap Japel","wallet"],["settings","Pengaturan","settings"]];
  content='<section class="simanja-workspace">'+
   '<div class="simanja-intro"><div><span class="employee-placeholder-kicker">SISTEM MANAJEMEN PENILAIAN KINERJA</span><h2>SIMANJA</h2><p>Monitoring presensi, reward, punishment, dan perhitungan jasa pelayanan pegawai. Master pegawai terhubung langsung dengan DATA PEGAWAI TERPADU.</p></div><span class="simanja-mark"><i data-lucide="chart-no-axes-combined"></i> SIMANJA</span></div>'+
   '<section class="simanja-entry-panel"><div class="simanja-entry-head"><div><span class="employee-placeholder-kicker">MODUL SIMANJA</span><h3>'+({apel:"Presensi Apel",lokmin:"Presensi Lokmin",kontak:"Entry Kontak Sehat & Sakit",japel:"Perhitungan Jasa Pelayanan",rekapApel:"Rekap Apel",rekapJapel:"Rekapitulasi Japel",settings:"Pengaturan SIMANJA"}[simanjaKind]||"SIMANJA")+'</h3><p>'+({apel:"Catat kehadiran apel pegawai berdasarkan tanggal.",lokmin:"Catat kehadiran Lokakarya Mini berdasarkan tanggal.",kontak:"Input realisasi kontak bulanan dengan reward otomatis.",japel:"Perhitungan Japel dasar dikurangi punishment ditambah reward, lalu dikurangi pajak.",rekapApel:"Rekap presensi apel berdasarkan rentang tanggal cut-off.",rekapJapel:"Rekapitulasi Japel berdasarkan rentang tanggal cut-off.",settings:"Atur target, reward, nominal punishment, Japel dasar, dan pajak pegawai."}[simanjaKind]||"")+'</p></div>'+(['rekapApel','rekapJapel'].includes(simanjaKind)?'<div class="simanja-range-filter"><label>Dari tanggal<input type="date" id="simanjaRangeStart" value="'+escapeEmployeeHtml(simanjaRangeStart)+'"></label><label>Sampai tanggal<input type="date" id="simanjaRangeEnd" value="'+escapeEmployeeHtml(simanjaRangeEnd)+'"></label><button type="button" class="archive-submit" id="simanjaApplyRange"><i data-lucide="filter"></i> Terapkan</button></div>':'<label class="simanja-date-field">'+(simanjaKind==="kontak"?"Periode bulan":"Tanggal presensi")+'<input type="'+(simanjaKind==="kontak"?"month":"date")+'" id="'+(simanjaKind==="kontak"?"simanjaMonth":"simanjaDate")+'" value="'+escapeEmployeeHtml(simanjaKind==="kontak"?simanjaMonth:simanjaDate)+'"></label>')+'</div>'+
   '<div class="simanja-kind-tabs">'+tabs.map(t=>'<button type="button" data-simanja-kind="'+t[0]+'" class="'+(simanjaKind===t[0]?"active":"")+'"><i data-lucide="'+t[2]+'"></i> '+t[1]+'</button>').join("")+'</div>'+
   (["apel","lokmin"].includes(simanjaKind)?'<div class="simanja-list-toolbar"><strong>'+(simanjaKind==="apel"?"Entry Apel Pegawai":"Entry Lokakarya Mini")+'</strong><span>'+list.length+' pegawai</span></div><div class="table-scroll"><table class="simple-data-table simanja-table"><thead><tr><th>No.</th><th>Nama Pegawai</th><th>Status</th><th>Kehadiran</th></tr></thead><tbody>'+list.map((p,i)=>'<tr><td>'+(i+1)+'</td><td><strong>'+escapeEmployeeHtml(p.nama)+'</strong><small>'+escapeEmployeeHtml(p.jabatan||p.nip||"")+'</small></td><td>'+escapeEmployeeHtml(p.status||"")+'</td><td><select class="simanja-attendance-select" data-simanja-employee="'+escapeEmployeeHtml(p.id)+'" '+(simanjaKind==="lokmin"&&p.autoLocked?"disabled":"")+'>'+cats.map(k=>'<option '+(p.kategori===k?"selected":"")+'>'+k+'</option>').join("")+'</select>'+(simanjaKind==="lokmin"&&p.autoLocked?'<small class="simanja-auto-note">Otomatis dari Apel</small>':"")+'</td></tr>').join("")+'</tbody></table></div><div class="simanja-entry-actions"><span>Perubahan belum tersimpan sampai tombol simpan ditekan.</span><button type="button" class="archive-submit" id="simanjaSave"><i data-lucide="save"></i> Simpan '+(simanjaKind==="apel"?"Apel":"Lokmin")+'</button></div>':
   simanjaKind==="kontak"?'<div class="simanja-list-toolbar"><strong>Entry Kontak Pegawai</strong><span>'+contactList.length+' pegawai</span></div><div class="table-scroll"><table class="simple-data-table simanja-table simanja-contact-table"><thead><tr><th>No.</th><th>Nama Pegawai</th><th>Kontak Sehat</th><th>Reward Sehat</th><th>Kontak Sakit</th><th>Reward Sakit</th><th>Total Reward</th></tr></thead><tbody>'+contactList.map((p,i)=>'<tr><td>'+(i+1)+'</td><td><strong>'+escapeEmployeeHtml(p.nama)+'</strong><small>'+escapeEmployeeHtml(p.jabatan||p.nip||"")+'</small></td><td><input type="number" min="0" step="1" class="simanja-contact-input" data-contact-id="'+escapeEmployeeHtml(p.id)+'" data-contact-field="sehat" value="'+Number(p.sehatVal||0)+'"></td><td class="simanja-reward">'+money(p.rewardSehat)+'</td><td><input type="number" min="0" step="1" class="simanja-contact-input" data-contact-id="'+escapeEmployeeHtml(p.id)+'" data-contact-field="sakit" value="'+Number(p.sakitVal||0)+'"></td><td class="simanja-reward">'+money(p.rewardSakit)+'</td><td class="simanja-reward simanja-reward-total">'+money(p.totalReward)+'</td></tr>').join("")+'</tbody></table></div><div class="simanja-entry-actions"><span>Target sehat '+Number(data.contactSettings?.targetSehat||170)+' dan sakit '+Number(data.contactSettings?.targetSakit||85)+'.</span><button type="button" class="archive-submit" id="simanjaContactSave"><i data-lucide="save"></i> Simpan Entry Kontak</button></div>':
   simanjaKind==="japel"?'<div class="simanja-list-toolbar"><strong>Perhitungan Japel '+escapeEmployeeHtml(simanjaMonth)+'</strong><span>'+japelRows.length+' pegawai</span></div>'+japelTable:
   simanjaKind==="rekapApel"?'<div class="simanja-list-toolbar"><strong>Rekap Apel</strong><span>'+escapeEmployeeHtml(simanjaRangeStart)+' s.d. '+escapeEmployeeHtml(simanjaRangeEnd)+'</span><button type="button" class="archive-submit" id="simanjaExportApel"><i data-lucide="download"></i> Ekspor Rekap Apel</button></div>'+attendanceTable:simanjaKind==="rekapJapel"?'<div class="simanja-list-toolbar"><strong>Rekapitulasi Japel</strong><span>'+escapeEmployeeHtml(simanjaRangeStart)+' s.d. '+escapeEmployeeHtml(simanjaRangeEnd)+'</span><button type="button" class="archive-submit" id="simanjaExportJapel"><i data-lucide="download"></i> Ekspor Rekap Japel</button></div>'+japelTable:
   '<div class="simanja-settings-intro"><div><span class="employee-placeholder-kicker">KONFIGURASI ADMIN</span><h4>Atur aturan SIMANJA</h4><p>Isi nilai yang diperlukan, lalu simpan. Pengaturan umum berlaku untuk semua pegawai kecuali Japel dan pajak khusus yang diatur per pegawai.</p></div><span class="simanja-settings-lock"><i data-lucide="sliders-horizontal"></i> Pengaturan admin</span></div>'+
   '<div class="simanja-settings-grid"><section class="simanja-settings-card"><div class="simanja-settings-card-title"><span class="simanja-settings-icon"><i data-lucide="heart-pulse"></i></span><div><h4>Reward Kontak</h4><p>Target bulanan dan reward jika target tercapai.</p></div></div><div class="simanja-settings-fields">'+settingField("TARGET_KONTAK_SEHAT","Target kontak sehat (orang)") +settingField("REWARD_KONTAK_SEHAT","Reward penuh sehat (Rp)")+settingField("TARGET_KONTAK_SAKIT","Target kontak sakit (orang)")+settingField("REWARD_KONTAK_SAKIT","Reward penuh sakit (Rp)")+'</div></section>'+
   '<section class="simanja-settings-card"><div class="simanja-settings-card-title"><span class="simanja-settings-icon"><i data-lucide="wallet"></i></span><div><h4>Japel & Punishment</h4><p>Nominal default dan potongan akibat ketidakhadiran.</p></div></div><div class="simanja-settings-fields">'+settingField("JAPEL_DASAR","Japel dasar default (Rp)")+settingField("DENDA_APEL_TIDAK_HADIR","Tidak hadir apel (Rp)")+settingField("DENDA_APEL_TIDAK_HADIR_KERJA","Tidak hadir kerja (Rp)")+settingField("DENDA_APEL_IJIN","Ijin apel (Rp)")+settingField("DENDA_LOKMIN_TIDAK_HADIR","Tidak hadir Lokmin (Rp)")+settingField("DENDA_LOKMIN_IJIN","Ijin Lokmin (Rp)")+'</div></section></div>'+
   '<section class="simanja-settings-card simanja-japel-settings"><div class="simanja-settings-card-title"><span class="simanja-settings-icon"><i data-lucide="users"></i></span><div><h4>Japel & Pajak per Pegawai</h4><p>Atur nominal khusus hanya jika berbeda dari nilai default.</p></div><span class="simanja-employee-count">'+japelRows.length+' pegawai</span></div><details class="simanja-japel-details"><summary><span>Lihat daftar dan atur Japel pegawai</span><i data-lucide="chevron-down"></i></summary><div class="simanja-japel-toolbar"><label class="simanja-japel-search"><i data-lucide="search"></i><input id="simanjaJapelSearch" type="search" placeholder="Cari nama pegawai..."></label><span>Japel dasar dan pajak (%)</span></div><div class="table-scroll"><table class="simple-data-table simanja-table simanja-japel-table"><thead><tr><th>Nama Pegawai</th><th>Japel Dasar (Rp)</th><th>Pajak (%)</th></tr></thead><tbody>'+japelRows.map(p=>'<tr data-japel-search="'+escapeEmployeeHtml((p.nama||"").toLocaleLowerCase("id"))+'"><td><strong>'+escapeEmployeeHtml(p.nama)+'</strong><small>'+escapeEmployeeHtml(p.status||"")+'</small></td><td><input type="number" min="0" class="simanja-japel-input" data-japel-id="'+escapeEmployeeHtml(p.id)+'" data-japel-field="nominal" value="'+Number(p.japelDasar||0)+'"></td><td><input type="number" min="0" max="100" step="0.01" class="simanja-japel-input" data-japel-id="'+escapeEmployeeHtml(p.id)+'" data-japel-field="pajak" value="'+Number(p.pajakPersen||0)+'"></td></tr>').join("")+'</tbody></table></div><div class="simanja-entry-actions"><span>Persentase pajak dihitung dari penerimaan kotor.</span><button type="button" class="archive-submit" id="simanjaJapelSave"><i data-lucide="save"></i> Simpan Japel Pegawai</button></div></details></section>'+
   '<div class="simanja-settings-footer"><span><i data-lucide="info"></i> Rumus: Japel − Denda + Reward = Kotor; Kotor − Pajak = Bersih.</span><button type="button" class="archive-submit" id="simanjaSettingsSave"><i data-lucide="save"></i> Simpan Pengaturan Umum</button></div>')+
   '<p class="simanja-footnote"><i data-lucide="shield-check"></i> Data tersimpan pada spreadsheet SIMANJA yang telah terhubung. Master pegawai tidak diduplikasi atau diubah.</p></section></section>';
 }else{
   content='<section class="employee-workspace"><div class="employee-placeholder"><span class="employee-placeholder-icon"><i data-lucide="'+section.icon+'"></i></span><span class="employee-placeholder-kicker">AREA KERJA KEPEGAWAIAN</span><h3>'+section.title+'</h3><p>Halaman ini disiapkan untuk pengembangan berikutnya.</p><span class="employee-placeholder-note"><i data-lucide="info"></i> Halaman disiapkan; belum menggunakan data contoh.</span></div></section>';
  }
 }
 main.innerHTML='<section class="page-heading"><div><span class="eyebrow">ADMINISTRASI SUMBER DAYA MANUSIA</span><h1>Kepegawaian</h1><p>Informasi data pegawai.</p></div><div class="heading-date"><i data-lucide="calendar-days"></i><span id="fullDate"></span></div></section>'+tabs+content;
 main.querySelectorAll("[data-employee]").forEach(b=>b.addEventListener("click",()=>{currentEmployeeSection=b.dataset.employee;renderKepegawaian()}));
 main.querySelectorAll("[data-simanja-kind]").forEach(b=>b.addEventListener("click",()=>{simanjaKind=b.dataset.simanjaKind;renderKepegawaian()}));
 main.querySelector("#simanjaDate")?.addEventListener("change",async e=>{simanjaDate=e.target.value;await loadSimanjaData();});
 main.querySelector("#simanjaMonth")?.addEventListener("change",async e=>{simanjaMonth=e.target.value;await loadSimanjaData();});
 main.querySelector("#simanjaContactSave")?.addEventListener("click",saveSimanjaContacts);
 main.querySelector("#simanjaSettingsSave")?.addEventListener("click",saveSimanjaSettings);
 main.querySelector("#simanjaJapelSave")?.addEventListener("click",saveSimanjaJapel);
 main.querySelector("#simanjaJapelSearch")?.addEventListener("input",e=>{const q=e.target.value.trim().toLocaleLowerCase("id");main.querySelectorAll("[data-japel-search]").forEach(row=>row.hidden=!row.dataset.japelSearch.includes(q))});
 main.querySelector("#simanjaExportApel")?.addEventListener("click",exportSimanjaApel);
 main.querySelector("#simanjaExportJapel")?.addEventListener("click",exportSimanjaJapel);
 main.querySelector("#simanjaApplyRange")?.addEventListener("click",async()=>{simanjaRangeStart=document.getElementById("simanjaRangeStart").value;simanjaRangeEnd=document.getElementById("simanjaRangeEnd").value;if(!simanjaRangeStart||!simanjaRangeEnd||simanjaRangeStart>simanjaRangeEnd){suratkuNotify("Rentang tanggal tidak valid.","error");return}await loadSimanjaData()});
 main.querySelectorAll(".simanja-contact-input").forEach(x=>x.addEventListener("input",updateSimanjaContactRewards));
 main.querySelector("#simanjaSave")?.addEventListener("click",saveSimanjaAttendance);
 main.querySelectorAll("[data-leave-category]").forEach(b=>b.addEventListener("click",()=>{currentCutiCategory=b.dataset.leaveCategory;cutiEditingId="";renderKepegawaian()}));
 main.querySelector("[data-leave-refresh]")?.addEventListener("click",()=>{employeeRowsLoaded=false;requestEmployeeRows()});
 main.querySelector("#leaveEntryForm")?.addEventListener("submit",submitLeaveRecord);
 main.querySelector("#leaveFormToggle")?.addEventListener("click",()=>{const form=document.getElementById("leaveEntryForm"),opening=form.hidden;form.hidden=!opening;document.getElementById("leaveFormToggle").innerHTML=opening?'<i data-lucide="x"></i> Tutup formulir':'<i data-lucide="plus"></i> Tambah pencatatan';icons();if(opening)document.getElementById("leaveEmployee")?.focus()});
 main.querySelector("#leaveDateList")?.addEventListener("change",updateLeaveDuration);
 main.querySelector("#leaveDateList")?.addEventListener("click",e=>{const btn=e.target.closest(".leave-date-remove");if(btn&&!btn.disabled){btn.closest(".leave-date-row").remove();updateLeaveDuration()}});
 main.querySelector("#leaveAddDate")?.addEventListener("click",()=>{const list=document.getElementById("leaveDateList"),row=document.createElement("div");row.className="leave-date-row";row.innerHTML='<input type="date" class="leave-date-input" required><button type="button" class="leave-date-remove" aria-label="Hapus tanggal"><i data-lucide="x"></i></button>';list.appendChild(row);icons();updateLeaveDuration()});
 main.querySelector("#leaveCancelEdit")?.addEventListener("click",()=>{cutiEditingId="";renderKepegawaian()});
 if(cutiEditingId){const form=document.getElementById("leaveEntryForm");if(form)form.hidden=false;const toggle=document.getElementById("leaveFormToggle");if(toggle)toggle.innerHTML='<i data-lucide="x"></i> Tutup formulir'}
 main.querySelectorAll("[data-cuti-edit]").forEach(btn=>btn.addEventListener("click",()=>{cutiEditingId=btn.dataset.cutiEdit;renderKepegawaian()}));
 main.querySelectorAll("[data-cuti-delete]").forEach(btn=>btn.addEventListener("click",()=>deleteLeaveRecord(btn.dataset.cutiDelete)));
 if(section.id==="cuti"&&employeeRowsLoaded&&!cutiRowsLoaded&&!cutiRowsLoading)loadLeaveRecords();
 if(section.id==="simanja"&&!employeeRowsLoaded&&!employeeRowsLoading)requestEmployeeRows();
 if(section.id==="simanja"&&employeeRowsLoaded&&!simanjaData&&!simanjaLoading)loadSimanjaData();

 if(section.id==="cuti"&&!employeeRowsLoaded&&!employeeRowsLoading)requestEmployeeRows();
 if(section.id==="data-pegawai"){
  initEmployeeData();
  const search=document.getElementById("employeeSearch");if(search)search.addEventListener("input",renderEmployeeRows);
  const refresh=document.getElementById("employeeRefresh");if(refresh)refresh.addEventListener("click",()=>requestEmployeeRows());
  const signout=document.getElementById("employeeSignout");if(signout)signout.addEventListener("click",signOutEmployee);
 }
 icons();dates();
}


async function saveSimanjaSettings(){const settings={};document.querySelectorAll("[data-simanja-setting]").forEach(x=>settings[x.dataset.simanjaSetting]=Math.max(0,Number(x.value)||0));try{suratkuLoading(true,"Menyimpan pengaturan SIMANJA","");await postLeaveRecord({action:"save_settings",channel:"simanja",settings});suratkuNotify("Pengaturan SIMANJA tersimpan.","success");await loadSimanjaData()}catch(e){suratkuNotify(e.message||"Pengaturan gagal disimpan.","error")}finally{suratkuLoading(false)}}
async function saveSimanjaJapel(){const map={};document.querySelectorAll(".simanja-japel-input").forEach(x=>{const id=x.dataset.japelId;map[id]=map[id]||{id,nominal:0,pajak:0};map[id][x.dataset.japelField]=Number(x.value)||0});try{suratkuLoading(true,"Menyimpan Japel pegawai","");await postLeaveRecord({action:"save_japel",channel:"simanja",rows:Object.values(map)});suratkuNotify("Japel dan pajak pegawai tersimpan.","success");await loadSimanjaData()}catch(e){suratkuNotify(e.message||"Pengaturan Japel gagal disimpan.","error")}finally{suratkuLoading(false)}}
function simanjaDownloadCsv(filename,headers,rows){const csv=[headers,...rows].map(row=>row.map(v=>'"'+String(v??"").replace(/"/g,'""')+'"').join(",")).join("\r\n"),blob=new Blob(["\\ufeff",csv],{type:"text/csv;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=filename;a.click();URL.revokeObjectURL(url)}
function exportSimanjaApel(){const rows=simanjaData?.rekapApel||[];if(!rows.length){suratkuNotify("Tidak ada data rekap apel.","error");return}const keys=["nama","status","hadir","tidakHadirApel","tidakHadirKerja","cuti","ijin","turunJaga","sakit","dinasLuar"],headers=["Nama Pegawai","Status","Hadir","Tidak Hadir Apel","Tidak Hadir Kerja","Cuti","Ijin","Turun Jaga","Sakit","Dinas Luar"];simanjaDownloadCsv("SIMANJA_Rekap_Apel_"+simanjaRangeStart+"_sd_"+simanjaRangeEnd+".csv",headers,rows.map(r=>keys.map(k=>r[k]??0)))}
function exportSimanjaJapel(){const rows=simanjaData?.japel||[];if(!rows.length){suratkuNotify("Tidak ada data rekap untuk diekspor.","error");return}const headers=["Nama Pegawai","Status","Hadir Apel","Tidak Hadir Apel","Tidak Hadir Kerja","Ijin Apel","Hadir Lokmin","Tidak Hadir Lokmin","Ijin Lokmin","Japel Dasar","Denda Apel","Denda Lokmin","Reward Sehat","Reward Sakit","Penerimaan Kotor","Pajak (%)","Nominal Pajak","Penerimaan Bersih"],keys=["nama","status","hadirApel","tidakHadirApel","tidakHadirKerja","ijinApel","hadirLokmin","tidakHadirLokmin","ijinLokmin","japelDasar","dendaApel","dendaLokmin","rewardSehat","rewardSakit","penerimaanKotor","pajakPersen","pajak","penerimaanBersih"];const csv=[headers,...rows.map(r=>keys.map(k=>r[k]??0))].map(row=>row.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(",")).join("\r\n");const blob=new Blob(["\\ufeff",csv],{type:"text/csv;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="SIMANJA_Rekap_Japel_"+simanjaRangeStart+"_sd_"+simanjaRangeEnd+".csv";a.click();URL.revokeObjectURL(url)}
function simanjaMoney(n){return "Rp "+Number(n||0).toLocaleString("id-ID")}
function updateSimanjaContactRewards(){const settings=simanjaData?.contactSettings||{targetSehat:170,rewardSehat:100000,targetSakit:85,rewardSakit:100000};document.querySelectorAll(".simanja-contact-table tbody tr").forEach(tr=>{const h=Number(tr.querySelector('[data-contact-field="sehat"]')?.value||0),s=Number(tr.querySelector('[data-contact-field="sakit"]')?.value||0),rh=settings.targetSehat>0?Math.round(settings.rewardSehat*Math.min(h/settings.targetSehat,1)):0,rs=settings.targetSakit>0?Math.round(settings.rewardSakit*Math.min(s/settings.targetSakit,1)):0,cells=tr.querySelectorAll(".simanja-reward");if(cells[0])cells[0].textContent=simanjaMoney(rh);if(cells[1])cells[1].textContent=simanjaMoney(rs);if(cells[2])cells[2].textContent=simanjaMoney(rh+rs)})}
async function saveSimanjaContacts(){const inputs=[...document.querySelectorAll(".simanja-contact-input")],map={};inputs.forEach(x=>{const id=x.dataset.contactId;map[id]=map[id]||{id,sehatVal:0,sakitVal:0};map[id][x.dataset.contactField==="sehat"?"sehatVal":"sakitVal"]=Math.max(0,Number(x.value)||0)});const rows=Object.values(map);if(!rows.length){suratkuNotify("Tidak ada data kontak untuk disimpan.","error");return}const btn=document.getElementById("simanjaContactSave");if(btn)btn.disabled=true;suratkuLoading(true,"Menyimpan Entry Kontak","Realisasi kontak bulanan sedang disimpan…");try{await postLeaveRecord({action:"save_contacts",channel:"simanja",month:simanjaMonth,rows,operator:"Admin RUANG TU"});suratkuNotify("Entry Kontak berhasil disimpan.","success");await loadSimanjaData()}catch(e){suratkuNotify(e.message||"Entry Kontak gagal disimpan.","error")}finally{suratkuLoading(false);const b=document.getElementById("simanjaContactSave");if(b)b.disabled=false}}
async function simanjaJsonp(params){const base=(employeeConfig().GAS_WEB_APP_URL||"").trim();if(!base)throw new Error("URL Web App GAS belum diatur.");await ensurePortalSession();return new Promise((resolve,reject)=>{const cb="__ruangtuSimanja_"+Date.now()+"_"+Math.random().toString(36).slice(2,8),script=document.createElement("script");let timer;const clean=()=>{clearTimeout(timer);delete window[cb];script.remove()};window[cb]=d=>{clean();if(d&&d.ok)resolve(d);else reject(new Error(d?.message||"Data SIMANJA gagal dimuat."))};script.onerror=()=>{clean();reject(new Error("Gagal menghubungi backend SIMANJA."))};timer=setTimeout(()=>{clean();reject(new Error("Permintaan SIMANJA melewati batas waktu."))},25000);script.src=base+(base.includes("?")?"&":"?")+new URLSearchParams({...params,session_token:portalSessionToken,callback:cb}).toString();document.head.appendChild(script)})}
async function loadSimanjaData(){if(simanjaLoading)return;simanjaLoading=true;try{simanjaData=await simanjaJsonp({action:"simanja_data",date:simanjaDate,month:simanjaMonth,rangeStart:simanjaRangeStart,rangeEnd:simanjaRangeEnd})}catch(e){suratkuNotify(e.message||"Data SIMANJA gagal dimuat.","error")}finally{simanjaLoading=false;if(currentEmployeeSection==="simanja")renderKepegawaian()}}
async function saveSimanjaAttendance(){const selects=[...document.querySelectorAll("[data-simanja-employee]")],rows=selects.map(x=>({id:x.dataset.simanjaEmployee,kategori:x.value}));if(!rows.length){suratkuNotify("Tidak ada data pegawai untuk disimpan.","error");return}const btn=document.getElementById("simanjaSave");if(btn)btn.disabled=true;suratkuLoading(true,"Menyimpan presensi SIMANJA","Data kehadiran sedang disimpan ke spreadsheet…");try{await postLeaveRecord({action:"save_attendance",channel:"simanja",kind:simanjaKind,date:simanjaDate,rows,operator:"Admin RUANG TU"});suratkuNotify("Presensi berhasil disimpan.","success");await loadSimanjaData()}catch(e){suratkuNotify(e.message||"Presensi gagal disimpan.","error")}finally{suratkuLoading(false);const b=document.getElementById("simanjaSave");if(b)b.disabled=false}}
async function leaveJsonp(params){const base=(employeeConfig().GAS_WEB_APP_URL||"").trim();if(!base)throw new Error("URL Web App GAS belum diatur.");return new Promise((resolve,reject)=>{const cb="__ruangtuCuti_"+Date.now()+"_"+Math.random().toString(36).slice(2,7),script=document.createElement("script");let timer;const clean=()=>{clearTimeout(timer);delete window[cb];script.remove()};window[cb]=data=>{clean();if(data&&data.ok)resolve(data);else reject(new Error(data?.message||"Data cuti gagal dibaca."))};script.onerror=()=>{clean();reject(new Error("Gagal menghubungi backend cuti."))};timer=setTimeout(()=>{clean();reject(new Error("Permintaan data cuti melewati batas waktu."))},20000);script.src=base+(base.includes("?")?"&":"?")+new URLSearchParams({...params,session_token:portalSessionToken,callback:cb}).toString();document.head.appendChild(script)})}
async function loadLeaveRecords(){if(cutiRowsLoading)return;cutiRowsLoading=true;try{await ensurePortalSession();const data=await leaveJsonp({action:"cuti_list"});cutiRows=Array.isArray(data.rows)?data.rows:[];cutiRowsLoaded=true}catch(e){cutiRowsLoaded=false;const state=document.getElementById("leaveRosterState");if(state)state.textContent=e.message||"Catatan cuti gagal dimuat."}finally{cutiRowsLoading=false;if(currentEmployeeSection==="cuti")renderKepegawaian()}}
function formatLeaveDate(value){if(!value)return "";const p=String(value).split("-");return p.length===3?p[2]+"/"+p[1]+"/"+p[0]:value}
function selectedLeaveDates(){return [...document.querySelectorAll("#leaveDateList .leave-date-input")].map(x=>x.value).filter(Boolean)}
function updateLeaveDuration(){const inputs=[...document.querySelectorAll("#leaveDateList .leave-date-input")],values=inputs.map(x=>x.value).filter(Boolean),out=document.getElementById("leaveDuration");if(out)out.value=new Set(values).size+" hari";inputs.forEach(x=>x.setCustomValidity(x.value&&values.filter(v=>v===x.value).length>1?"Tanggal tidak boleh dipilih dua kali.":""))}
async function submitLeaveRecord(e){
 e.preventDefault();
 const list=employeeRows.filter(r=>{const v=String(r.status||"").toUpperCase().replace(/[^A-Z0-9]/g,"");return currentCutiCategory==="pppkpw"?(v.includes("PPPKPARUHWAKTU")||v.includes("PPPKPW")):currentCutiCategory==="pppk"?(v.includes("PPPK")&&!v.includes("PARUHWAKTU")&&!v.includes("PPPKPW")):v.includes(currentCutiCategory.toUpperCase())});
 const employee=document.getElementById("leaveEmployee").value===""?null:list[Number(document.getElementById("leaveEmployee").value)],dates=selectedLeaveDates();
 if(!employee){suratkuNotify("Pilih pegawai terlebih dahulu.","error");return}
 if(!dates.length||dates.length!==document.querySelectorAll("#leaveDateList .leave-date-input").length){suratkuNotify("Pilih semua tanggal cuti.","error");return}
 if(new Set(dates).size!==dates.length){suratkuNotify("Tanggal cuti tidak boleh duplikat.","error");return}
 const record={id:document.getElementById("leaveRecordId").value,nipPegawai:employee.nip||"",namaPegawai:employee.nama||"",statusPegawai:employee.status||"",jabatan:employee.jabatan||"",unit:employee.unit||"",jenisCuti:document.getElementById("leaveType").value,tanggalCuti:dates,pelimpahanTugas:document.getElementById("leaveDelegation").value.trim(),keterangan:document.getElementById("leaveNotes").value.trim()};
 if(!record.jenisCuti){suratkuNotify("Pilih jenis cuti.","error");return}
 const btn=document.getElementById("leaveSubmit");if(btn)btn.disabled=true;
 suratkuLoading(true,"Menyimpan catatan cuti","Mohon tunggu, data sedang disimpan ke spreadsheet…");
 try{await postLeaveRecord({action:record.id?"update":"add",channel:"cuti",record});cutiEditingId="";suratkuNotify("Catatan cuti berhasil disimpan.","success");await loadLeaveRecords()}
 catch(err){suratkuNotify(err.message||"Catatan cuti gagal disimpan.","error")}
 finally{suratkuLoading(false);const button=document.getElementById("leaveSubmit");if(button)button.disabled=false}
}
function postLeaveRecord(payload){return new Promise((resolve,reject)=>{const endpoint=(employeeConfig().GAS_WEB_APP_URL||"").trim();if(!endpoint){reject(new Error("URL Web App GAS belum diatur."));return}const requestId="leave"+Date.now()+Math.random().toString(36).slice(2),frame=document.createElement("iframe"),name="leavePost"+requestId;payload.requestId=requestId;payload.sessionToken=portalSessionToken;frame.name=name;frame.hidden=true;const form=document.createElement("form");form.method="POST";form.action=endpoint;form.target=name;form.style.display="none";const input=document.createElement("input");input.type="hidden";input.name="payload";input.value=JSON.stringify(payload);form.appendChild(input);let done=false,timer;const clean=()=>{clearTimeout(timer);window.removeEventListener("message",onMessage);form.remove();frame.remove()};const finish=err=>{if(done)return;done=true;clean();if(err)reject(new Error(err));else resolve()};const onMessage=event=>{const d=event.data;if(!d||d.type!=="RUANGTU_SURATKU_RESULT"||d.requestId!==requestId)return;if(!d.ok){finish(d.message||"Backend menolak perubahan.");return}finish()};window.addEventListener("message",onMessage);document.body.appendChild(frame);document.body.appendChild(form);timer=setTimeout(()=>finish("Tidak menerima konfirmasi dari GAS. Periksa deployment backend."),30000);try{form.submit()}catch(err){finish(err.message)}})}
async function deleteLeaveRecord(id){if(!confirm("Hapus catatan cuti ini?"))return;try{await postLeaveRecord({action:"delete",channel:"cuti",record:{id}});suratkuNotify("Catatan cuti berhasil dihapus.","success");await loadLeaveRecords()}catch(e){suratkuNotify(e.message||"Penghapusan gagal.","error")}}

function navigate(page,sub){
 if(!names[page])page="dashboard";
 document.querySelectorAll("[data-page]").forEach(a=>{const active=a.dataset.page===page;a.classList.toggle("active",active);if(active)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
 breadcrumb.textContent=names[page];const main=document.getElementById("mainContent");
 if(page==="dashboard"){location.hash="dashboard";main.innerHTML=dashboardMarkup;breadcrumb.textContent=names.dashboard;icons();dates();if(mobile())closeNav();return}
 if(page==="umum"){if(sub&&umumSections.some(x=>x.id===sub))currentUmumSection=sub;if(sub&&numberingItems.some(x=>x.id===sub)){currentUmumSection="penomoran";currentNumbering=sub}if(currentUmumSection==="penomoran")loadRows();renderUmum()}
 else if(page==="arsip"){renderArsip()}else if(page==="kepegawaian"){renderKepegawaian()}else if(page==="persuratan"){renderPersuratan()}else{const ic={persuratan:"mail",blud:"wallet",bok:"landmark",kepegawaian:"users",arsip:"archive"};main.innerHTML='<section class="page-heading"><div><span class="eyebrow">MODUL ADMINISTRASI</span><h1>'+names[page]+'</h1><p>Ruang kerja '+names[page]+' Manajemen Klaster 1.</p></div><div class="heading-date"><i data-lucide="calendar-days"></i><span id="fullDate"></span></div></section><section class="module-placeholder"><div class="placeholder-icon"><i data-lucide="'+ic[page]+'"></i></div><span class="placeholder-label">MODUL DALAM TAHAP PENGEMBANGAN</span><h2>'+names[page]+'</h2><p>Kerangka modul sudah disiapkan. Fitur dan alur kerja akan dibangun setelah kebutuhan operasional modul ini ditetapkan.</p><a href="#dashboard" class="back-dashboard" data-page-link="dashboard"><i data-lucide="arrow-left"></i>Kembali ke dashboard</a></section>';icons();dates()}
 if(mobile())closeNav();
}
toggle.addEventListener("click",()=>{if(mobile()){sidebar.classList.toggle("mobile-open");overlay.classList.toggle("show",sidebar.classList.contains("mobile-open"));overlay.setAttribute("aria-hidden",String(!sidebar.classList.contains("mobile-open")))}else body.classList.toggle("nav-collapsed")});
overlay.addEventListener("click",closeNav);
document.addEventListener("click",e=>{const target=e.target&&e.target.nodeType===1?e.target:e.target?.parentElement;const link=target?.closest?.("[data-page-link],[data-page]");if(!link)return;e.preventDefault();const page=link.dataset.pageLink||link.dataset.page;if(!page)return;if(location.hash!=="#"+page)history.pushState({page},"","#"+page);navigate(page)},true);
window.addEventListener("popstate",()=>{const parts=location.hash.slice(1).split("/"),page=parts[0]||"dashboard";navigate(page,parts[1]||null)});
ensurePortalSession().catch(()=>{});dates();setInterval(dates,1000);const parts=location.hash.slice(1).split("/"),initial=parts[0]||"dashboard";if(initial!=="dashboard")navigate(initial,parts[1]||null);icons();
})();
// Central loading and alert UI for SURATKU
function suratkuEnsureFeedbackUI(){
 if(!document.getElementById("suratkuFeedbackLayer")){
  const layer=document.createElement("div");layer.id="suratkuFeedbackLayer";layer.innerHTML='<div class="suratku-feedback-card" role="status" aria-live="polite"><div class="suratku-loader-orbit"><span></span><span></span><span></span></div><strong id="suratkuFeedbackTitle">Memproses data</strong><p id="suratkuFeedbackText">Mohon tunggu sebentar…</p><div class="suratku-progress-track"><i></i></div></div>';document.body.appendChild(layer);
 }
 if(!document.getElementById("suratkuAlertStack")){
  const stack=document.createElement("div");stack.id="suratkuAlertStack";stack.setAttribute("aria-live","assertive");document.body.appendChild(stack);
 }
}
function suratkuLoading(show,title,text){
 suratkuEnsureFeedbackUI();
 const layer=document.getElementById("suratkuFeedbackLayer");
 if(!layer)return;
 const heading=document.getElementById("suratkuFeedbackTitle"),detail=document.getElementById("suratkuFeedbackText");
 if(heading)heading.textContent=title||"Memproses data";
 if(detail)detail.textContent=text||"Mohon tunggu sebentar…";
 layer.classList.toggle("show",!!show);
 layer.setAttribute("aria-hidden",String(!show));
 document.body.classList.toggle("suratku-is-loading",!!show);
}
function suratkuNotify(message,type){
 suratkuEnsureFeedbackUI();const stack=document.getElementById("suratkuAlertStack"),item=document.createElement("div");
 item.className="suratku-alert "+(type||"success");item.innerHTML='<span class="suratku-alert-icon">'+(type==="error"?"!":"✓")+'</span><div><strong>'+(type==="error"?"Belum berhasil":"Berhasil")+'</strong><p></p></div><button type="button" aria-label="Tutup">×</button>';
 item.querySelector("p").textContent=message||"Proses selesai.";item.querySelector("button").addEventListener("click",()=>item.remove());stack.appendChild(item);
 setTimeout(()=>{item.classList.add("hide");setTimeout(()=>item.remove(),250)},5000);
}
