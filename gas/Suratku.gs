/**
 * RUANG TU — SURATKU Spreadsheet API
 * Source spreadsheet: 1fYrSpGmCpcbcOJsTn_9BhuvvG3gsNG5N6pIsv83uAeo
 * Uses only SURATKU TB III and SURATKU TB IV.
 * Set Script Property SURATKU_ACCESS_CODE before deploying.
 */
const SURATKU_SPREADSHEET_ID="1fYrSpGmCpcbcOJsTn_9BhuvvG3gsNG5N6pIsv83uAeo";
const SURATKU_SHEETS={tb3:"SURATKU TB III",tb4:"SURATKU TB IV"};
const SURATKU_HEADER_ROW=6,SURATKU_FIRST_ROW=7,SURATKU_STATUS_COL=12;

function doGet(e){
 const p=e&&e.parameter||{},callback=String(p.callback||"");
 try{if(p.action!=="list")throw new Error("Aksi tidak dikenal.");return suratkuOutput_({ok:true,...suratkuReadAll_()},callback)}
 catch(err){return suratkuOutput_({ok:false,message:err.message||String(err)},callback)}
}
function doPost(e){
 try{
  const p=e&&e.parameter||{},payload=JSON.parse(p.payload||"{}");
  const expected=PropertiesService.getScriptProperties().getProperty("SURATKU_ACCESS_CODE");
  if(!expected)throw new Error("Script Property SURATKU_ACCESS_CODE belum diatur.");
  if(String(payload.accessCode||"")!==expected)throw new Error("Kode akses pengelola salah.");
  const name=SURATKU_SHEETS[String(payload.quarter||"")];if(!name)throw new Error("Triwulan tidak valid.");
  const sh=SpreadsheetApp.openById(SURATKU_SPREADSHEET_ID).getSheetByName(name);if(!sh)throw new Error("Sheet tidak ditemukan.");
  suratkuEnsureStatusColumn_(sh);let message="";
  if(payload.action==="add"){
   const r=suratkuValidate_(payload.record),row=suratkuLastDataRow_(sh)+1;
   sh.getRange(row,1,1,12).setValues([[suratkuNextNumber_(sh),r.nomorSurat,suratkuParseDate_(r.tglMasuk),r.asal,r.perihal,suratkuParseDate_(r.tglPelaksanaan),r.disposisi,"","",r.keterangan,r.via,r.status]]);
   message="Surat berhasil ditambahkan.";
  }else if(payload.action==="update"){
   const row=Number(payload.rowNumber);if(!Number.isInteger(row)||row<SURATKU_FIRST_ROW||row>suratkuLastDataRow_(sh)||!sh.getRange(row,2).getValue())throw new Error("Baris data tidak valid.");
   const r=suratkuValidate_(payload.record);
   sh.getRange(row,2,1,5).setValues([[r.nomorSurat,suratkuParseDate_(r.tglMasuk),r.asal,r.perihal,suratkuParseDate_(r.tglPelaksanaan)]]);
   sh.getRange(row,7).setValue(r.disposisi);sh.getRange(row,10,1,3).setValues([[r.keterangan,r.via,r.status]]);
   message="Surat berhasil diperbarui.";
  }else if(payload.action==="delete"){
   const row=Number(payload.rowNumber);if(!Number.isInteger(row)||row<SURATKU_FIRST_ROW||row>suratkuLastDataRow_(sh)||!sh.getRange(row,2).getValue())throw new Error("Baris data tidak valid.");
   sh.getRange(row,1,1,12).clearContent();message="Surat berhasil dihapus.";
  }else throw new Error("Aksi tidak dikenal.");
  return HtmlService.createHtmlOutput("<!doctype html><html><body>"+message+"</body></html>");
 }catch(err){return HtmlService.createHtmlOutput("<!doctype html><html><body>ERROR: "+suratkuEscape_(err.message||String(err))+"</body></html>")}
}
function suratkuReadAll_(){
 const ss=SpreadsheetApp.openById(SURATKU_SPREADSHEET_ID),out={tb3:[],tb4:[]};
 Object.keys(SURATKU_SHEETS).forEach(key=>{
  const sh=ss.getSheetByName(SURATKU_SHEETS[key]);if(!sh)throw new Error("Sheet "+SURATKU_SHEETS[key]+" tidak ditemukan.");
  suratkuEnsureStatusColumn_(sh);const last=suratkuLastDataRow_(sh);if(last<SURATKU_FIRST_ROW)return;
  sh.getRange(SURATKU_FIRST_ROW,1,last-SURATKU_FIRST_ROW+1,12).getValues().forEach((r,i)=>{
   if(!r[1])return;out[key].push({rowNumber:SURATKU_FIRST_ROW+i,no:r[0]||out[key].length+1,nomorSurat:String(r[1]||""),tglMasuk:suratkuFormatDate_(r[2]),asal:String(r[3]||""),perihal:String(r[4]||""),tglPelaksanaan:suratkuFormatDate_(r[5]),disposisi:String(r[6]||""),keterangan:String(r[9]||""),via:String(r[10]||""),status:String(r[11]||"Belum diproses")});
  });
 });return out;
}
function suratkuLastDataRow_(sh){
 const last=sh.getLastRow();if(last<SURATKU_FIRST_ROW)return SURATKU_FIRST_ROW-1;
 const v=sh.getRange(SURATKU_FIRST_ROW,2,last-SURATKU_FIRST_ROW+1,1).getValues();
 for(let i=v.length-1;i>=0;i--)if(v[i][0])return SURATKU_FIRST_ROW+i;
 return SURATKU_FIRST_ROW-1;
}
function suratkuEnsureStatusColumn_(sh){
 if(String(sh.getRange(SURATKU_HEADER_ROW,SURATKU_STATUS_COL).getValue()||"").trim()!=="STATUS TINDAK LANJUT")sh.getRange(SURATKU_HEADER_ROW,SURATKU_STATUS_COL).setValue("STATUS TINDAK LANJUT");
 const last=suratkuLastDataRow_(sh);if(last<SURATKU_FIRST_ROW)return;
 const n=last-SURATKU_FIRST_ROW+1,b=sh.getRange(SURATKU_FIRST_ROW,2,n,1).getValues(),range=sh.getRange(SURATKU_FIRST_ROW,SURATKU_STATUS_COL,n,1),v=range.getValues();let changed=false;
 v.forEach((r,i)=>{if(b[i][0]&&!r[0]){r[0]="Belum diproses";changed=true}});if(changed)range.setValues(v);
}
function suratkuNextNumber_(sh){
 const last=suratkuLastDataRow_(sh);if(last<SURATKU_FIRST_ROW)return 1;
 return sh.getRange(SURATKU_FIRST_ROW,1,last-SURATKU_FIRST_ROW+1,1).getValues().flat().reduce((m,v)=>Math.max(m,Number(v)||0),0)+1;
}
function suratkuValidate_(r){
 if(!r||!r.nomorSurat||!r.tglMasuk||!r.asal||!r.perihal)throw new Error("Nomor surat, tanggal masuk, asal surat, dan perihal wajib diisi.");
 const valid=["Belum diproses","Menunggu tindak lanjut","Sudah didisposisikan","Selesai"];if(!valid.includes(r.status))throw new Error("Status tidak valid.");
 return {nomorSurat:String(r.nomorSurat).trim(),tglMasuk:String(r.tglMasuk),asal:String(r.asal).trim(),perihal:String(r.perihal).trim(),tglPelaksanaan:String(r.tglPelaksanaan||""),disposisi:String(r.disposisi||""),keterangan:String(r.keterangan||""),via:String(r.via||"Suratku"),status:String(r.status)};
}
function suratkuParseDate_(v){if(!v)return "";const m=String(v).match(/^(\d{2})\/(\d{2})\/(\d{4})$/);if(!m)throw new Error("Format tanggal harus dd/mm/yyyy.");return new Date(+m[3],+m[2]-1,+m[1])}
function suratkuFormatDate_(v){if(!v)return "";const d=v instanceof Date?v:new Date(v);return isNaN(d.getTime())?String(v):Utilities.formatDate(d,Session.getScriptTimeZone(),"dd/MM/yyyy")}
function suratkuOutput_(data,cb){const json=JSON.stringify(data).replace(/</g,"\\u003c");if(cb&&/^[A-Za-z_$][0-9A-Za-z_$]*$/.test(cb))return ContentService.createTextOutput(cb+"("+json+");").setMimeType(ContentService.MimeType.JAVASCRIPT);return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON)}
function suratkuEscape_(v){return String(v).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]))}
