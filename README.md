# RUANG TU
Website Unit RUANG TU — Manajemen Klaster 1.

## Status
Fondasi frontend v0.1.0: dashboard awal, navigasi modul, responsive desktop/tablet/mobile, dan placeholder untuk modul yang masih disiapkan. Belum terhubung ke Google Apps Script atau database.

## Struktur
- `index.html` — halaman utama
- `assets/css/style.css` — gaya dan token desain LENSA
- `assets/js/app.js` — navigasi dan interaksi frontend
- `gas/Code.gs.example` — contoh awal backend GAS, belum dideploy

## Menjalankan
Buka `index.html` di browser atau aktifkan GitHub Pages melalui Settings → Pages → Deploy from a branch → `main` → `/ (root)`.

## Backend
Backend Google Apps Script menggunakan Script Properties untuk menyimpan konfigurasi dan kode akses. Frontend hanya memuat URL deployment GAS; jangan menaruh password, kode akses, token sesi, ID spreadsheet privat, atau data pegawai di repository.

### Keamanan akses
1. Endpoint data pegawai, SURATKU, SRIKANDI, dan KONVENSIONAL memerlukan sesi backend setelah kode akses diverifikasi.
2. Kode akses dikirim melalui POST untuk memperoleh token sesi sementara; kode akses tidak disimpan di frontend atau URL permintaan data.
3. Token sesi disimpan di CacheService maksimal 6 jam dan diverifikasi di server pada setiap permintaan baca/tulis.
4. Simpan ACCESS_CODE, SPREADSHEET_ID, SHEET_NAME, HEADER_ROW, SURATKU_SPREADSHEET_ID, SRIKANDI_SPREADSHEET_ID, KONVENSIONAL_SPREADSHEET_ID, dan SURATKU_2027_SPREADSHEET_ID (jika sudah dibuat) pada Script Properties.
5. Deploy ulang Google Apps Script sebagai versi baru setelah memperbarui backend. Jangan mengubah akses spreadsheet menjadi publik.

## Design system
Mengikuti LENSA UI/UX Design System General v1.0: palet teal/turquoise/green/lime/navy, Poppins, pola sidebar/topbar, dan tampilan responsif.

## Integrasi Kepegawaian — Google Sheets + Apps Script

Menu Kepegawaian → Data Pegawai disiapkan untuk membaca sheet DATA PEGAWAI TERPADU melalui Google Apps Script. Data pribadi tidak disimpan pada repository ini.

### 1. Siapkan Apps Script
1. Buka script.google.com dan buat project baru.
2. Salin isi gas/Code.gs.example ke file Code.gs.
3. Buka Project Settings → Script Properties, lalu tambahkan:
   - SPREADSHEET_ID: ID spreadsheet induk.
   - SHEET_NAME: DATA PEGAWAI TERPADU.
   - HEADER_ROW: 5.
   - GOOGLE_CLIENT_ID: OAuth 2.0 Web Client ID.
   - ALLOWED_EMAILS: daftar email petugas yang diizinkan, dipisahkan koma.
4. Deploy sebagai Web App dengan Execute as: Me dan Who has access: Anyone. Akses data tetap ditolak kecuali token Google valid dan email terdaftar pada ALLOWED_EMAILS.
5. Salin URL deployment yang berakhiran /exec.

### 2. Siapkan Google Sign-In
1. Pada Google Cloud Console, buat OAuth Client ID bertipe Web application.
2. Tambahkan Authorized JavaScript origin: https://admenld1.github.io.
3. Gunakan Client ID yang sama pada Script Properties GOOGLE_CLIENT_ID dan konfigurasi frontend.
4. Tambahkan email yang boleh mengakses pada ALLOWED_EMAILS di Script Properties.

### 3. Atur frontend
Edit assets/js/config.js:
- GAS_WEB_APP_URL: URL deployment GAS berakhiran /exec.
- GOOGLE_CLIENT_ID: OAuth Client ID publik (bukan client secret).

File konfigurasi hanya berisi URL endpoint dan Client ID publik. Jangan menaruh password, token, ID spreadsheet privat, atau data pegawai di sana.

### 4. Data yang ditampilkan
Direktori default menampilkan nomor urut, nama, NIP, jabatan, unit, status bekerja, pangkat, dan golongan. NIK, tanggal/tempat lahir, nomor WhatsApp, STR, dan SIP sengaja tidak dikirim ke tampilan direktori umum.

### Catatan keamanan
- Repository GitHub RUANG TU bersifat publik. Jangan commit data pegawai, spreadsheet ID privat, email allowlist, client secret, atau token.
- Endpoint memverifikasi Google ID token dan membatasi akses berdasarkan email allowlist di Script Properties.
- URL Web App dan Client ID boleh ada pada konfigurasi frontend karena bukan rahasia; akses data tetap dilindungi verifikasi token di server.
- Setelah perubahan Code.gs, buat deployment versi baru.

## SIMANJA — Akun Admin PJ UNIT

- Login Admin Utama tetap menggunakan `ACCESS_CODE` pada Script Properties.
- Login Admin PJ UNIT menggunakan username dan password yang dibuat oleh Admin Utama melalui Kepegawaian → SIMANJA → Akun PJ UNIT.
- Backend membuat sheet `SIMANJA_AKUN_PJ` secara otomatis. Password disimpan sebagai hash SHA-256 dengan salt, bukan sebagai teks asli.
- Login Admin Utama tersedia di halaman utama RUANG TU. Login PJ UNIT tersedia terpisah di `https://admenld1.github.io/RuangTU/simanja.html`; halaman ini hanya menerima akun PJ UNIT dan langsung membuka SIMANJA tanpa navigasi atau identitas RUANG TU.
- Ada lima kelompok akun PJ UNIT: TU / ADMEN; UKM; KIA; FARMASI–LAB–PENDAFTARAN–GIGI (satu akun untuk empat unit); dan BP UMUM.
- Penugasan pegawai mengikuti kolom UNIT / UNIT KERJA pada `DATA PEGAWAI TERPADU`. PJ hanya dapat membaca dan memvalidasi pegawai yang unitnya masuk ke kelompok tanggung jawab akun tersebut.
- Akun PJ UNIT hanya dapat memvalidasi apel pegawai dalam kelompoknya dan menyimpan validasi Japel kelompoknya.
- Validasi Japel unit menjadi prasyarat finalisasi. Admin Utama hanya dapat mengesahkan dan mengunci periode Japel setelah setiap kelompok memiliki tepat satu akun aktif dan sudah menyimpan validasi.
- Pastikan nomenklatur pada kolom UNIT / UNIT KERJA dapat dipetakan ke lima kelompok di atas. Pegawai aktif yang tidak terpetakan akan ditampilkan sebagai kendala saat finalisasi.
- Sheet `SIMANJA_VALIDASI_JAPEL_UNIT` dibuat otomatis untuk mencatat persetujuan per unit dan periode.
- Setelah memperbarui `gas/Code.gs.example`, salin seluruh isinya ke project Apps Script yang aktif, lalu buat deployment versi baru. Frontend GitHub Pages tidak dapat memperbarui deployment Apps Script secara otomatis.
