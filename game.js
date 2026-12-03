/* Simulator Satpol PP Kota Surakarta — v0.2 (dasar)
   Data: peta GIS RBI 1:25.000 (51 kelurahan), Perda Kota Surakarta No. 5 Tahun 2025,
   struktur jabatan, shift regu & armada dari Satpol PP Kota Surakarta. Nama karakter fiktif. */
{
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rnd = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rnd(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const rp = n => 'Rp ' + Math.round(n).toLocaleString('id-ID');
const KCOL = {Banjarsari:'#9b74b8', Jebres:'#d6ab2a', Laweyan:'#e07a45', 'Pasar Kliwon':'#5fb13c', Serengan:'#5f93cf'};
let M = null, KN = {}, ADJ = [], MAKO = null;

/* ---------------- DATA ---------------- */
const STK = {dishub:'Dishub', disdag:'Dinas Perdagangan', dlh:'DLH', dinsos:'Dinas Sosial', dinkes:'Dinas Kesehatan', dpupr:'DPUPR', dpmptsp:'DPMPTSP (perizinan)', dkpp:'DKPP (pangan & pertanian)', disdik:'Dinas Pendidikan', bpbd:'BPBD', damkar:'Damkar', kecamatan:'Kecamatan', kelurahan:'Kelurahan', polresta:'Polresta', kodim:'Kodim', kesbangpol:'Kesbangpol'};
// Tingkat kesulitan pelanggar (fiktif, tanpa menyebut organisasi nyata)
const TIER = [
 {n:'Warga biasa, kooperatif', k:0, col:'#3ec46d'},
 {n:'Perlu persuasi', k:1, col:'#9bd35a'},
 {n:'Menengah, sulit diajak bicara', k:2, col:'#ffcc00'},
 {n:'Oknum mengaku anggota ormas', k:3, col:'#ff9a3c'},
 {n:'Oknum mengaku kader / simpatisan parpol', k:3, col:'#ff9a3c'},
 {n:'Alot, sudah sering melawan petugas', k:4, col:'#ff5a5a'}];
// Organisasi & partai FIKTIF (tidak merujuk organisasi nyata)
const ORMAS = ['Laskar Bengawan Bersatu', 'Forum Warga Peduli Kota', 'Paguyuban Pedagang Merdeka', 'Gerakan Pemuda Samudra Raya'];
const LSM = ['LSM Pemantau Kinerja Rakyat', 'LSM Suara Wong Cilik', 'LSM Mata Elang Nusantara'];
const PARTAI = [
 {n:'Partai Padi Emas', k:'PPE', c:['#f5c400', '#2e7d32'], ic:'padi'},
 {n:'Partai Ombak Biru', k:'POB', c:['#1d5fbf', '#ffffff'], ic:'ombak'},
 {n:'Partai Pelangi Jaya', k:'PPJ', c:['#7a2ad3', '#ff8a00'], ic:'pelangi'},
 {n:'Partai Bambu Hijau', k:'PBH', c:['#2a8a3a', '#f2f2e6'], ic:'bambu'},
 {n:'Partai Mentari Pagi', k:'PMP', c:['#ff6a1a', '#fff3c4'], ic:'mentari'}];
const APPR = ['Dialog persuasif','Libatkan RT/RW, lurah & tokoh masyarakat','Hadirkan aparat (Polresta/Kodim), lalu tegas','Langsung tindak tegas'];
const BEST = k => k <= 1 ? 0 : k <= 3 ? 1 : 2;
// Aduan luar wilayah (bukan kewenangan Satpol PP Kota Surakarta)
const OUTT = ['pkl','pengemis','sampah','bakar','bising','parkir','bangunan','hewan'];
const KLATEN = ['Delanggu','Ceper','Pedan','Prambanan'];
// Perda 5/2025: urutan sanksi administratif per pasal. 'TT' = teguran tertulis, diperluas menjadi surat pernyataan + SP1–SP3.
const PPNS = 'Pelimpahan ke PPNS (Pasal 61, sanksi tidak dilaksanakan)';
function ladder(list) { const out = []; for (const x of list) { if (x === 'TT') out.push('Surat pernyataan tidak mengulangi', 'Teguran tertulis I (SP1)', 'Teguran tertulis II (SP2)', 'Teguran tertulis III (SP3)'); else out.push(x); } out.push(PPNS); return out; }
const AT = {
 pkl:{n:'PKL di trotoar / fasilitas umum', c:'PKL', col:'#f0922f', g:'tibum', ps:'Pasal 34 ayat (1) huruf d', L:ladder(['Teguran lisan','TT','Mengembalikan kondisi semula (angkut lapak)','Denda administratif Rp100rb–5jt']), need:8, angkut:'ringan', stk:['disdag','dishub'], h:[7,21], w:9, sla:180, kel:['Sriwedari','Purwosari','Kemlayan','Kampung Baru','Sudiroprajan','Kauman','Penumping','Manahan','Kestalan','Pasar Kliwon'], who:'Pedagang'},
 parkir:{n:'Parkir liar di jalur bebas parkir', c:'PRK', col:'#4f9dff', g:'tibum', ps:'Pasal 19 ayat (3) jo. aturan LLAJ', L:ladder(['Teguran lisan','TT','Penindakan bersama Dishub (derek / gembok)']), need:4, stk:['dishub'], h:[7,23], w:6, sla:150, kel:['Manahan','Sriwedari','Sudiroprajan','Kestalan','Gilingan','Kampung Baru','Purwosari'], who:'Juru parkir'},
 rumija:{n:'Barang / material di ruang milik jalan', c:'RMJ', col:'#9a7b4f', g:'tibum', ps:'Pasal 20 ayat (1) huruf b–c', L:ladder(['Teguran lisan','TT','Mengembalikan keadaan semula','Pembongkaran']), need:6, angkut:'ringan', stk:['dpupr','kelurahan'], h:[7,18], w:3, sla:300, who:'Pemilik barang'},
 vandal:{n:'Corat-coret / perusakan fasilitas umum', c:'VDL', col:'#8f8fa8', g:'tibum', ps:'Pasal 18 ayat (1) huruf a–b', L:ladder(['Teguran lisan','TT','Mengembalikan keadaan semula','Denda administratif Rp100rb–5jt']), need:4, stk:['dlh','kelurahan'], h:[0,24], w:3, sla:300, who:'Pelaku'},
 ternak:{n:'Hewan ternak dilepas di jalur hijau / taman', c:'TRN', col:'#a98a5a', g:'tibum', ps:'Pasal 18 ayat (1) huruf e', L:ladder(['Teguran lisan','TT','Mengembalikan keadaan semula','Denda administratif Rp100rb–5jt']), need:3, stk:['dkpp'], h:[6,18], w:2, sla:240, kel:['Mojosongo','Kadipiro','Jebres','Banyuanyar'], who:'Pemilik ternak'},
 pengamen:{n:'Pengamen / pak ogah di persimpangan', c:'AMN', col:'#21a0a0', g:'tibum', soc:1, ps:'Pasal 22 ayat (1)', L:ladder(['Teguran lisan & pendataan','TT','Pembinaan (rujuk Dinas Sosial)','Denda administratif Rp100rb–5jt']), need:4, stk:['dinsos','dishub'], h:[8,23], w:4, sla:200, kel:['Purwosari','Manahan','Kestalan','Jebres','Kemlayan','Gilingan'], who:'Pengamen'},
 sumbangan:{n:'Minta sumbangan di jalan tanpa izin', c:'SMB', col:'#3fb8c9', g:'tibum', ps:'Pasal 21 ayat (1)', L:ladder(['Teguran lisan','TT','Penghentian kegiatan','Denda administratif Rp100rb–5jt']), need:3, stk:['kelurahan'], h:[8,17], w:2, sla:240, who:'Peminta sumbangan'},
 odgj:{n:'ODGJ terlantar di jalan', c:'ODG', col:'#27a7c7', g:'tibum', soc:1, ps:'Pasal 23 (larangan penelantaran)', L:['Pendampingan & pendataan','Penjangkauan, rujuk Dinas Sosial / Dinkes','Antar ke keluarga'], rec:1, need:4, stk:['dinsos','dinkes'], h:[0,24], w:2, sla:150, who:'Warga'},
 mabuk:{n:'Mabuk & mengganggu ketertiban umum', c:'MBK', col:'#d9563f', g:'tibum', ps:'Pasal 25 ayat (1) huruf c', L:['Pembinaan','Penghentian & pembubaran kegiatan', PPNS], need:6, stk:['polresta'], h:[20,27], w:3, sla:90, who:'Sekelompok pemuda'},
 bising:{n:'Kebisingan / petasan melebihi batas', c:'BSG', col:'#e8c13a', g:'tibum', ps:'Pasal 30 ayat (1)', L:ladder(['Teguran lisan','TT','Pembinaan','Penghentian sementara kegiatan']), need:4, stk:['kelurahan','polresta'], h:[19,26], w:4, sla:90, who:'Penyelenggara'},
 pelajar:{n:'Pelajar berseragam di tempat umum saat jam sekolah', c:'PLJ', col:'#6c8cff', g:'tibum', ps:'Pasal 36 ayat (1) huruf e, h', L:ladder(['Teguran lisan','TT','Pembinaan (panggil orang tua & sekolah)']), need:4, stk:['disdik'], h:[8,13], w:3, sla:120, kel:['Manahan','Sriwedari','Purwosari','Jebres','Kestalan'], who:'Beberapa pelajar'},
 reklame:{n:'Spanduk / baliho tanpa izin', c:'RKL', col:'#b06ee6', g:'gakda', ps:'Pasal 29 ayat (1) huruf a', L:ladder(['Teguran lisan','TT','Pencopotan & pembersihan','Penghentian kegiatan','Pembongkaran','Denda administratif Rp1–5jt']), need:4, angkut:'ringan', stk:['dpmptsp'], h:[6,18], w:5, sla:360, who:'Pemasang'},
 bangunan:{n:'Bangunan di trotoar / sempadan sungai', c:'BGN', col:'#c95a5a', g:'gakda', ps:'Pasal 26 huruf b–c, sanksi Pasal 28', L:ladder(['Teguran lisan','TT','Pembinaan','Pembatasan kegiatan pembangunan','Penghentian pekerjaan pembangunan','Pembongkaran bangunan']), need:16, angkut:'berat', heavy:'Pembongkaran', stk:['dpupr','kecamatan','kelurahan'], h:[8,16], w:2, sla:720, kel:['Sangkrah','Semanggi','Joyotakan','Pucang Sawit','Jebres','Mojosongo','Serengan'], who:'Pemilik bangunan'},
 hiburan:{n:'Tempat hiburan / keramaian tanpa izin', c:'HBR', col:'#e35da0', g:'gakda', ps:'Pasal 32 ayat (2)', L:ladder(['Teguran lisan','TT','Penghentian sementara / penyegelan','Penghentian tetap kegiatan']), need:6, stk:['dpmptsp','polresta'], h:[21,28], w:2, sla:120, who:'Pengelola'},
 mirasjual:{n:'Penjualan minuman beralkohol tanpa izin', c:'MRS', col:'#b8323a', g:'gakda', ps:'Pasal 25 ayat (1) huruf b', L:ladder(['Teguran lisan','TT','Penghentian sementara kegiatan','Penghentian tetap kegiatan','Pembekuan perizinan berusaha','Pencabutan perizinan berusaha','Denda administratif Rp1–10jt']), need:6, angkut:'ringan', stk:['dpmptsp','polresta'], h:[18,27], w:2, sla:150, who:'Pemilik warung'},
 sungai:{n:'Buang sampah ke sungai / saluran', c:'SNG', col:'#2f8fd6', g:'gakda', ps:'Pasal 35 ayat (1) huruf c', L:ladder(['Teguran lisan','TT','Pembinaan & kerja sosial','Mengembalikan kondisi semula']), need:3, stk:['dlh'], h:[5,22], w:3, sla:300, kel:['Sangkrah','Semanggi','Joyotakan','Pucang Sawit','Gilingan','Nusukan'], who:'Warga'},
 pangan:{n:'Penjualan pangan tidak layak konsumsi', c:'PGN', col:'#7aa84a', g:'gakda', ps:'Pasal 31 ayat (1) huruf a', L:ladder(['Teguran lisan','TT','Pembinaan','Penghentian sementara kegiatan','Penghentian tetap kegiatan','Denda administratif Rp1–10jt']), need:4, angkut:'ringan', stk:['dkpp','dinkes'], h:[6,18], w:2, sla:240, kel:['Sudiroprajan','Kampung Baru','Pasar Kliwon','Kemlayan','Jebres'], who:'Pedagang'},
 kos:{n:'Rumah kos melanggar ketentuan', c:'KOS', col:'#c77dff', g:'gakda', ps:'Pasal 39 ayat (1)', L:['Teguran tertulis','Pembekuan sementara kegiatan usaha','Penghentian tetap kegiatan usaha','Pencabutan izin', PPNS], need:6, stk:['kelurahan','dpmptsp'], h:[20,26], w:1.5, sla:300, kel:['Jebres','Kentingan','Pucang Sawit','Mojosongo','Manahan'], who:'Penyelenggara kos'},
 pklbandel:{n:'PKL bandel kembali berjualan setelah ditertibkan', c:'PKB', col:'#ff7a1a', g:'tibum', ps:'Pasal 34 ayat (1) huruf c–d', L:ladder(['Teguran lisan','TT','Mengembalikan kondisi semula (angkut lapak)','Denda administratif Rp100rb–5jt']), need:10, angkut:'ringan', stk:['disdag','kelurahan'], h:[7,22], w:4, sla:180, kel:['Sriwedari','Purwosari','Kemlayan','Kampung Baru','Sudiroprajan','Manahan','Kestalan'], who:'Pedagang', hist:[3,4,5,6], tier:[2,2,5,5,1]},
 pengemis:{n:'Pengemis di persimpangan & pertokoan', c:'PGM', col:'#2fb6a3', g:'tibum', soc:1, ps:'Pasal 22 ayat (1)', L:ladder(['Teguran lisan & pendataan','TT','Pembinaan (rujuk Dinas Sosial)','Denda administratif Rp100rb–5jt']), need:4, stk:['dinsos'], h:[7,22], w:4, sla:240, kel:['Sriwedari','Sudiroprajan','Kestalan','Kampung Baru','Manahan','Purwosari'], who:'Seorang ibu', tier:[0,1]},
 gelandangan:{n:'Gelandangan tidur di emperan / bawah jembatan', c:'GLD', col:'#1f9e8f', g:'tibum', soc:1, ps:'Pasal 20 ayat (1) huruf a', L:ladder(['Teguran lisan & pendataan','TT','Mengembalikan keadaan semula (rujuk shelter Dinsos)']), need:4, stk:['dinsos','kelurahan'], h:[20,30], w:3, sla:300, kel:['Gilingan','Kestalan','Sudiroprajan','Jebres','Sangkrah'], who:'Seorang tunawisma', tier:[0,1]},
 sulak:{n:'Pembersih kendaraan (sulak) di lampu merah', c:'SLK', col:'#34c3b0', g:'tibum', soc:1, ps:'Pasal 22 ayat (1)', L:ladder(['Teguran lisan & pendataan','TT','Pembinaan (rujuk Dinas Sosial)','Denda administratif Rp100rb–5jt']), need:4, stk:['dinsos','dishub'], h:[8,21], w:3, sla:200, kel:['Purwosari','Manahan','Kestalan','Jebres','Kemlayan','Gilingan','Pajang'], who:'Dua remaja', tier:[0,1,1,2]},
 silver:{n:'Manusia silver / badut jalanan', c:'SLV', col:'#aab4c8', g:'tibum', soc:1, ps:'Pasal 22 ayat (1)', L:ladder(['Teguran lisan & pendataan','TT','Pembinaan (rujuk Dinas Sosial)','Denda administratif Rp100rb–5jt']), need:4, stk:['dinsos'], h:[9,21], w:2, sla:200, kel:['Manahan','Purwosari','Sriwedari','Jebres'], who:'Seorang pemuda', tier:[0,1,1]},
 atribut:{n:'Bendera / atribut ormas & parpol di fasum tanpa izin', c:'ATR', col:'#d94a8c', g:'gakda', ps:'Pasal 29 ayat (1) huruf a', L:ladder(['Teguran lisan','TT','Pencopotan & pembersihan','Penghentian kegiatan','Denda administratif Rp1–5jt']), need:6, angkut:'ringan', stk:['kesbangpol','kelurahan'], h:[7,20], w:3, sla:360, who:'Pemasang', tier:[1,2,3,3,4,4,5]},
 sampah:{n:'Buang sampah sembarangan di fasum', c:'SMP', col:'#7a9a3a', g:'gakda', ps:'Pasal 29 ayat (1) huruf b', L:ladder(['Teguran lisan','TT','Membersihkan & memulihkan kondisi semula','Penghentian kegiatan','Denda administratif Rp1–5jt']), need:3, stk:['dlh','kelurahan'], h:[5,22], w:4, sla:300, who:'Warga'},
 bakar:{n:'Membakar sampah di permukiman', c:'BKR', col:'#c46a2a', g:'gakda', ps:'Tertib lingkungan, Bab IV Bagian Ketujuh', L:ladder(['Teguran lisan','TT','Penghentian kegiatan','Mengembalikan kondisi semula']), need:3, stk:['dlh','kelurahan'], h:[6,19], w:3, sla:120, who:'Warga'},
 hewan:{n:'Hewan peliharaan berkeliaran mengganggu warga', c:'HWN', col:'#b88a5a', g:'gakda', ps:'Pasal 29 ayat (1) huruf d', L:ladder(['Teguran lisan','TT','Mengembalikan / mengganti kerusakan','Denda administratif Rp1–5jt']), need:3, stk:['dkpp','kelurahan'], h:[6,22], w:3, sla:300, who:'Pemilik hewan'},
 kandang:{n:'Kandang ternak berbau di permukiman', c:'KDG', col:'#8a6a3a', g:'gakda', ps:'Pasal 29 ayat (1) huruf e', L:ladder(['Teguran lisan','TT','Penghentian kegiatan','Pembongkaran']), need:4, angkut:'ringan', stk:['dkpp','kelurahan'], h:[8,16], w:1.5, sla:480, kel:['Mojosongo','Kadipiro','Jebres','Sangkrah','Semanggi'], who:'Pemilik kandang'},
 gazebo:{n:'Gazebo / posko / tenda di ruang milik jalan', c:'GZB', col:'#8f6aa8', g:'gakda', ps:'Pasal 26 huruf d', L:ladder(['Teguran lisan','TT','Pembinaan','Penghentian pekerjaan pembangunan','Pembongkaran bangunan']), need:8, angkut:'berat', stk:['dpupr','kecamatan'], h:[8,17], w:1.5, sla:480, who:'Pemilik', tier:[1,2,3,3]},
 drainase:{n:'Saluran drainase ditutup bangunan', c:'DRN', col:'#4a7ab0', g:'gakda', ps:'Pasal 26 huruf f, Pasal 35 ayat (1) huruf a', L:ladder(['Teguran lisan','TT','Mengembalikan kondisi semula','Pembongkaran']), need:8, angkut:'berat', stk:['dpupr','kelurahan'], h:[8,16], w:1.5, sla:480, who:'Pemilik bangunan'},
 tawuran:{n:'Tawuran / kerumunan pelajar', c:'TWR', col:'#ff4f4f', g:'tibum', ps:'Pasal 36 ayat (1) huruf c', L:ladder(['Teguran lisan','TT','Pembinaan (panggil orang tua & sekolah)']), need:12, stk:['polresta','disdik'], h:[13,18], w:1, sla:45, who:'Sekelompok pelajar', tier:[1,2,2,5]},
 konser:{n:'Pengamanan konser / festival di Manahan', c:'KSR', col:'#ffb000', g:'pam', khusus:1, ps:'Tertib keramaian (Pasal 32)', L:['Pengamanan & pengaturan PKL sekitar lokasi','Sterilisasi area & penutupan jalan','Pembubaran kegiatan'], rec:0, need:24, stk:['polresta','dishub','disdag'], h:[16,22], w:.4, sla:90, kel:['Manahan'], who:'Panitia'},
 vvip:{n:'Pengamanan kunjungan tamu VVIP', c:'VIP', col:'#ffd700', g:'pam', khusus:1, ps:'Pengamanan kegiatan Pemkot', L:['Pengamanan rute & sterilisasi PKL','Pengamanan ring luar bersama aparat','Penutupan total kawasan'], rec:1, need:24, stk:['polresta','kodim','dishub'], h:[8,16], w:.3, sla:90, kel:['Kampung Baru','Baluwarti','Keprabon'], who:'Protokol'},
 takjil:{n:'Penataan PKL pasar takjil / pasar malam', c:'TKJ', col:'#e0a030', g:'tibum', khusus:1, ps:'Pasal 34 (penataan lokasi PKL)', L:['Penataan & sosialisasi lokasi','Teguran lisan pedagang di luar zona','Pengangkutan lapak di luar zona'], rec:0, need:10, stk:['disdag','kelurahan','dishub'], h:[14,20], w:.5, sla:120, kel:['Kauman','Sriwedari','Manahan','Kampung Baru'], who:'Paguyuban pedagang'},
 ri7:{n:'PGOT berkumpul di sekitar kediaman Presiden RI ke-7', c:'RI7', col:'#ffd700', g:'tibum', soc:1, khusus:1, ps:'Pasal 22 ayat (1)', L:ladder(['Teguran lisan & pendataan','TT','Pembinaan (rujuk Dinas Sosial)','Denda administratif Rp100rb–5jt']), need:8, stk:['dinsos','kelurahan','polresta'], h:[6,20], w:.8, sla:90, kel:['Sumber'], lm:'Rumah Presiden RI ke-7', who:'Sekelompok warga dari luar kota', tier:[0,1,1,2]},
 coffee:{n:'Sarpras coffee shop memakai trotoar / citywalk', c:'CFS', col:'#a0522d', g:'gakda', khusus:1, ps:'Pasal 20 ayat (1) huruf b–c', L:ladder(['Teguran lisan','TT','Mengembalikan keadaan semula (angkut kursi & meja)','Pembongkaran']), need:8, angkut:'ringan', stk:['disdag','dpmptsp','dishub'], h:[9,23], w:1.2, sla:180, kel:['Sriwedari','Purwosari','Penumping','Kemlayan','Keprabon'], who:'Pengelola coffee shop', tier:[1,2,2,3,5]},
 ormas:{n:'Massa ormas memprotes penertiban', c:'ORM', col:'#ff2d55', g:'konflik', ps:'Pengamanan & penanganan konflik sosial', L:['Audiensi & dialog bersama Kesbangpol','Terima perwakilan, pengamanan bersama Polresta','Bubarkan paksa massa'], rec:1, need:24, stk:['kesbangpol','polresta'], h:[9,22], w:0, sla:60, who:'Koordinator lapangan ormas'},
 serang:{n:'Petugas diserang saat penertiban', c:'SRG', col:'#ff0033', g:'konflik', ps:'Perlindungan petugas, koordinasi Polresta', L:['Mundur teratur, amankan petugas & lapor Polresta','Amankan pelaku bersama Polresta, visum & laporan polisi','Balas dengan kekerasan'], rec:1, need:16, stk:['polresta','dinkes'], h:[8,23], w:0, sla:30, who:'Pelaku penyerangan'},
 ancam:{n:'Petugas diancam oknum LSM', c:'ACM', col:'#e0115f', g:'konflik', ps:'Perlindungan petugas', L:['Tetap tenang, dokumentasikan & lapor atasan','Laporkan ke Polresta atas pengancaman','Konfrontasi balik di lokasi'], rec:0, need:8, stk:['polresta'], h:[8,22], w:0, sla:60, who:'Oknum LSM'},
 demomako:{n:'Unjuk rasa di depan Mako Satpol PP', c:'DMK', col:'#ff3d6e', g:'konflik', ps:'Pengamanan kantor & aset', L:['Terima perwakilan & dialog terbuka','Pengamanan ring bersama Polresta, dialog terbatas','Tutup gerbang & abaikan massa'], rec:0, need:20, stk:['polresta','kesbangpol'], h:[9,16], w:0, sla:60, who:'Koordinator aksi'},
 pohon:{n:'Pohon tumbang menutup jalan', c:'PHN', col:'#3e9b4f', g:'linmas', ps:'Bab V Linmas', L:['Amankan & tutup lokasi','Evakuasi warga','Bantu penanganan bersama dinas'], rec:2, need:6, angkut:'berat', stk:['dlh','bpbd','damkar'], h:[0,24], w:2, sla:60},
 banjir:{n:'Genangan / banjir permukiman', c:'BJR', col:'#2e6fd6', g:'linmas', ps:'Bab V Linmas', L:['Amankan & tutup lokasi','Evakuasi warga','Bantu penanganan bersama dinas'], rec:1, need:12, stk:['bpbd','damkar','kelurahan'], h:[0,24], w:1, sla:60, kel:['Sangkrah','Semanggi','Joyotakan','Pucang Sawit','Jebres','Kedung Lumbu'], season:1},
 kebakaran:{n:'Kebakaran (pengamanan lokasi)', c:'KBK', col:'#ff5a2a', g:'linmas', ps:'Bab V Linmas', L:['Amankan & tutup lokasi','Evakuasi warga','Bantu penanganan bersama dinas'], rec:0, need:6, stk:['damkar','polresta'], h:[0,24], w:1, sla:30},
 demo:{n:'Unjuk rasa di depan Balaikota', c:'DMO', col:'#ff3d6e', g:'pam', ps:'Pengamanan aset & kegiatan Pemkot', L:['Pengamanan persuasif & dialog','Bentuk barikade (PHH)','Pembubaran paksa'], rec:0, need:30, stk:['polresta','kodim'], h:[9,16], w:.5, sla:60, kel:['Kampung Baru'], who:'Massa aksi'}
};
const SRC = ['ULAS','WhatsApp','Media sosial','Patroli','Kelurahan','Telepon'];
const VT = {
 rangga:{n:'Rangga patroli', cap:8, sp:40, cost:90000, angkut:'ringan', count:5, p:'RG'},
 trail:{n:'Motor trail TRC', cap:1, sp:55, cost:25000, count:4, p:'TRC'},
 truk:{n:'Truk besar', cap:20, sp:28, cost:220000, angkut:'berat', count:1, p:'TB'},
 bak:{n:'Mobil bak terbuka', cap:3, sp:38, cost:80000, angkut:'ringan', count:1, p:'BK'},
 pregio:{n:'Minibus Pregio', cap:12, sp:38, cost:110000, count:1, p:'PR'},
 apv:{n:'Minibus APV', cap:7, sp:40, cost:90000, count:1, p:'APV'},
 bus:{n:'Bus', cap:30, sp:30, cost:260000, count:1, p:'BUS'}
};
// Shift: jam diasumsikan 07–15, 15–23, 23–07 (menunggu konfirmasi)
const SHIFT = [{n:'Shift 1', a:7, b:15}, {n:'Shift 2', a:15, b:23}, {n:'Shift 3', a:23, b:31}];
const HOMEKEC = {P1: 'Laweyan', P2: 'Banjarsari', P3: 'Jebres', P4: 'Pasar Kliwon', P5: 'Serengan'};
const PAMU = [['Pam-LG', 'loji', 'Sutrisno'], ['Pam-NN', 'ngesus', 'Wahyuni'], ['Pam-MZ', 'zayed', 'Ahmad Fauzi'], ['Pam-NG', 'ngarsopuro', 'Bambang Riyadi'], ['Pam-MN', 'manahan', 'Eko Prasetyo']];
const AUTO_T = new Set(['pkl', 'pengamen', 'pengemis', 'sulak', 'silver', 'parkir', 'sampah', 'bakar', 'hewan', 'ternak', 'pelajar', 'sumbangan', 'rumija', 'bising']);
const OPD_DEF = () => Object.fromEntries(Object.keys(STK).map(k => [k, 60]));
const PAM_N = 2; // personil per pos Pam Aset tiap shift (bergantian 3 shift)
const REGU = [
 ['P1',0,'Hendra Wibowo'],['P2',0,'Bayu Saputra'],['P3',0,'Siti Rahmawati'],['P4',0,'Agus Setiawan'],['P5',0,'Rina Kartika'],
 ['P6',1,'Joko Susilo'],['P7',1,'Yusuf Hidayat'],['TRC',1,'Galih Permana'],['P8',2,'Teguh Santoso']];
const ASSETS = [
 {id:'loji', n:'Loji Gandrung', lm:'Loji Gandrung', req:'malam'},
 {id:'ngesus', n:'Ndalem Ngesus', lm:'Ndalem Ngesus', req:'malam', note:'rumah dinas Wakil Wali Kota'},
 {id:'zayed', n:'Masjid Raya Sheikh Zayed', lm:'Masjid Raya Sheikh Zayed', req:'malam'},
 {id:'ngarsopuro', n:'Koridor Ngarsopuro–Gatsu', lm:'Koridor Ngarsopuro-Gatsu', req:'malam'},
 {id:'manahan', n:'Kawasan Manahan', lm:'Stadion Manahan', req:'malam'},
 {id:'cfd', n:'CFD Slamet Riyadi', lm:'Taman Sriwedari', req:'cfd', need:2}
];
const ROLES = [
 {k:'kasat', g:'Pimpinan', n:'Kasatpol PP', d:'Memimpin satuan, strategi, dan anggaran.', perk:'Anggaran +20% · ★ Kerahkan Linmas se-kota', fx:{budget:1.2}, b:{skin:'#c98d5e', cap:'pet', pips:3}},
 {k:'sekre', g:'Sekretariat', n:'Sekretaris Satpol PP', d:'Memimpin sekretariat: umum, perencanaan, kepegawaian.', perk:'Biaya operasional −10%, pemulihan stamina +25%', fx:{cost:.9, rest:1.25}, b:{skin:'#c98d5e', cap:'pet', pips:2}},
 {k:'adum', g:'Sekretariat', n:'Kasubbag Adum', d:'Urusan umum, logistik, BBM, sarpras.', perk:'Biaya operasional −15%', fx:{cost:.85}, b:{skin:'#dba57c', hijab:'#2f3a2b', pips:2}},
 {k:'pep', g:'Sekretariat', n:'Kasubbag PEP', d:'Perencanaan, evaluasi, dan pelaporan.', perk:'XP +25%, laporan harian lebih rinci', fx:{xp:1.25}, b:{skin:'#c4875a', cap:'pet', pips:2}},
 {k:'kepeg', g:'Sekretariat', n:'Kasubbag Kepegawaian', d:'SDM, absensi, kesejahteraan personil.', perk:'Pemulihan stamina regu +50%', fx:{rest:1.5}, b:{skin:'#d39a6c', hijab:'#3b4a6b', pips:2}},
 {k:'pgtt', g:'Bidang', n:'Kabid PGTT', d:'Ketenteraman dan Ketertiban Umum.', perk:'Ketertiban umum +25% · ★ Manajemen personil', fx:{g:{tibum:1.25}}, b:{skin:'#b97b50', cap:'pet', pips:2}},
 {k:'ppud', g:'Bidang', n:'Kabid PPUD', d:'Penegakan peraturan perundang-undangan daerah.', perk:'Penegakan Perda +25% · ★ Operasi yustisi', fx:{g:{gakda:1.25}}, b:{skin:'#cf9465', cap:'pet', pips:2}},
 {k:'linmas', g:'Bidang', n:'Kabid Linmas', d:'Pelindungan masyarakat dan kebencanaan.', perk:'Linmas +30% · ★ Koordinasi Satlinmas kelurahan', fx:{g:{linmas:1.3}, fastLinmas:1}, b:{skin:'#c4875a', cap:'pet', pips:2}},
 {k:'cegah', g:'Seksi · PGTT', n:'Kasie Pencegahan', d:'Patroli, deteksi dini, sosialisasi.', perk:'Teguran & pembinaan: Kepercayaan warga +30%', fx:{soft:1.3}, b:{skin:'#dba57c', hijab:'#4c5233', pips:1}},
 {k:'tindak', g:'Seksi · PGTT', n:'Kasie Penindakan', d:'Penertiban dan tindakan di lapangan.', perk:'Penalti tindakan tegas berkurang separuh', fx:{harsh:.5}, b:{skin:'#b97b50', cap:'baret', pips:1}},
 {k:'gakda', g:'Seksi · PPUD', n:'Kasie Penegakan Perda', d:'Penegakan Perda dan Perwali.', perk:'Efek koordinasi dinas +50%', fx:{koord:1.5}, b:{skin:'#c98d5e', cap:'pet', pips:1}},
 {k:'ppns', g:'Seksi · PPUD', n:'Kasie PPNS', d:'Penyidikan pelanggaran Perda.', perk:'Pelimpahan PPNS tanpa penalti, Ketertiban +30%', fx:{ppns:1}, b:{skin:'#cf9465', cap:'pet', pips:1}},
 {k:'sdm', g:'Seksi · Linmas', n:'Kasie Pengembangan SDM', d:'Pelatihan dan pembinaan Satlinmas.', perk:'Stamina regu turun 30% lebih lambat', fx:{drain:.7}, b:{skin:'#d39a6c', hijab:'#2f3a2b', pips:1}},
 {k:'kslinmas', g:'Seksi · Linmas', n:'Kasie Linmas', d:'Satlinmas kelurahan dan kebencanaan.', perk:'Kasus Linmas +40%', fx:{g:{linmas:1.4}}, b:{skin:'#b97b50', cap:'baret', pips:1}},
 {k:'fung', g:'Jabatan Fungsional', n:'Pol PP Fungsional', d:'Danru, Koorlap, dan anggota di lapangan.', perk:'Kepercayaan warga dari kasus +25%', fx:{war:1.25}, b:{skin:'#d39a6c', cap:'baret', pips:0, uni:'pti'}}
];
const FN = ['Arya','Dimas','Rizky','Bagus','Wahyu','Fajar','Galih','Yoga','Nanda','Rina','Sari','Ayu','Putri','Wulan','Anisa','Hendra','Yusuf','Teguh','Sekar','Laras'];
const LN = ['Nugraha','Pratama','Saputra','Wibowo','Kusuma','Hidayat','Setiawan','Permana','Rahmawati','Anggraini','Kartika','Utami','Santoso','Wijaya','Purnama','Handayani'];
const PN = ['Pak Slamet','Bu Ngatini','Pak Joko','Bu Sri','Mas Bayu','Pak Darmo','Bu Painem','Mas Eko','Pak Sukir','Bu Tumini'];
const DAYS = ['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu','Minggu'];
const ACH = [
 ['bintang1','Bintang Pertama','Raih penanganan sempurna ★★★ pertama', s => (s.st.sd || [0,0,0])[2] >= 1],
 ['bintang10','Bintang Lapangan','Raih 10 penanganan sempurna ★★★', s => (s.st.sd || [0,0,0])[2] >= 10],
 ['tanpacela','Tanpa Cela','5 kasus sempurna ★★★ berturut-turut', s => (s.st.best3 || 0) >= 5],
 ['bintang100','Seratus Bintang','Kumpulkan 100 bintang', s => (s.stars || 0) >= 100],
 ['teladan','Pol PP Teladan','Rata-rata bintang minimal 2,5 setelah 20 kasus lapangan', s => { const d = s.st.sd || [0,0,0], n = d[0] + d[1] + d[2]; return n >= 20 && s.stars / n >= 2.5; }],
 ['mandiri','Patroli Mandiri','Regu patroli menyelesaikan 10 pelanggaran ringan secara mandiri', s => (s.st.auto || 0) >= 10],
 ['integritas','Integritas Tanpa Kompromi','Tolak suap 3 kali', s => (s.st.tolak || 0) >= 3],
 ['bersih','Bersih dari Pungli','Tindak tegas laporan pungli anggota', s => (s.st.bersih || 0) >= 1],
 ['peduli','Pimpinan Peduli','Pulihkan stamina regu 10 kali (es teh, makan, apresiasi, ishoma)', s => (s.st.stm || 0) >= 10],
 ['mitra','Mitra Terpercaya','Rata-rata kepercayaan OPD mencapai 75%', s => { const v = Object.values(s.opd || {}); return v.length && v.reduce((a, b) => a + b, 0) / v.length >= 75; }],
 ['hari1','Hari Pertama','Selesaikan hari pertama bertugas', s => s.day >= 2],
 ['kasus10','Mulai Dikenal Warga','Selesaikan 10 kasus', s => s.st.cases >= 10],
 ['kasus100','Seratus Kasus','Selesaikan 100 kasus', s => s.st.cases >= 100],
 ['humanis','Tegas tapi Humanis','10 kasus sesuai tahapan sanksi tanpa pembongkaran / penyitaan', s => s.st.humanis >= 10],
 ['cepat','Respons Cepat','5 kasus didatangi kurang dari 20 menit sejak aduan', s => s.st.fast >= 5],
 ['koord','Koordinator Ulung','10 kasus dengan semua dinas terkait dilibatkan', s => s.st.koord >= 10],
 ['malam','Penjaga Malam','3 malam semua aset Pemkot terjaga', s => s.st.nights >= 3],
 ['sosial','Peduli Sesama','5 kasus sosial ditangani lewat pembinaan / rujukan', s => s.st.social >= 5],
 ['linmas','Linmas Sigap','5 kasus darurat / bencana tertangani', s => s.st.linmas >= 5],
 ['perda','Hafal Perda','Tangani 10 jenis pelanggaran Perda yang berbeda', s => Object.keys(s.st.types || {}).length >= 10],
 ['warga90','Sahabat Warga','Kepercayaan warga mencapai 90%', s => s.war >= 90],
 ['tib90','Kota Tertib','Ketertiban kota mencapai 90%', s => s.tib >= 90],
 ['bersih','Tanpa Aduan Terlewat','Satu hari penuh tanpa aduan terlewat', s => s.st.clean >= 1],
 ['cfd','Minggu Pagi Aman','Amankan CFD Slamet Riyadi', s => s.st.cfd >= 1],
 ['rapat','Rajin Koordinasi','Tindak lanjuti 5 undangan rapat', s => (s.st.rapat || 0) >= 5],
 ['damai','Juru Damai','Selesaikan 3 konflik tanpa kekerasan', s => (s.st.konflik || 0) >= 3],
 ['gudang','Gudang Tertib','Kembalikan 3 barang sitaan dengan prosedur benar', s => (s.st.kembali || 0) >= 3],
 ['bina','Pembina Teladan','Selesaikan 5 sesi pembinaan di kantor', s => (s.st.bina || 0) >= 5],
 ['tamu','Pelayanan Prima','Layani 8 tamu di kantor dengan baik', s => (s.st.tamu || 0) >= 8],
 ['minggu','Seminggu Bertugas','Bertahan sampai hari ke-8', s => s.day >= 8]
];


/* ---------------- SUARA (WebAudio, disintesis) ---------------- */
const SND = (() => {
 let ctx = null, master = null, bgm = null, on = true, next = 0, step = 0, timer = null, lastAlert = 0;
 try { on = localStorage.getItem('satpol-sound') !== 'off'; } catch (e) {}
 const SL = [0, 240, 480, 720, 960, 1200, 1440].map(c => 280 * 2 ** (c / 1200));
 const BAL = [2,1,2,3,2,1,4,3, 3,2,3,4,3,2,1,0, 2,3,4,5,4,3,2,1, 0,1,2,4,3,2,1,0];
 function init() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  master = ctx.createGain(); master.gain.value = on ? .9 : 0; master.connect(ctx.destination);
  bgm = ctx.createGain(); bgm.gain.value = .22; const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200; bgm.connect(lp); lp.connect(master); bgm.lp = lp;
  next = ctx.currentTime + .1; timer = setInterval(sched, 30);
 }
 function bell(f, t, amp, dec, out, parts = [[1, 1], [2.76, .4], [5.4, .15]]) {
  for (const [m, g] of parts) { const o = ctx.createOscillator(), e = ctx.createGain(); o.type = 'sine'; o.frequency.value = f * m;
   e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(amp * g, t + .004); e.gain.exponentialRampToValueAtTime(.0001, t + dec / Math.sqrt(m));
   o.connect(e); e.connect(out || master); o.start(t); o.stop(t + dec + .05); }
 }
 function noise(t, dur, amp, freq, out) {
  const n = Math.floor(ctx.sampleRate * dur), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (n * .18));
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = amp;
  s.connect(f); f.connect(g); g.connect(out || master); s.start(t);
 }
 function drum(t, amp, out) { const o = ctx.createOscillator(), e = ctx.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(55, t + .15); e.gain.setValueAtTime(amp, t); e.gain.exponentialRampToValueAtTime(.001, t + .25); o.connect(e); e.connect(out || master); o.start(t); o.stop(t + .3); }
 function gong(t, f, amp, out) { [[1, 1], [1.012, .6], [2.02, .3]].forEach(([m, g]) => { const o = ctx.createOscillator(), e = ctx.createGain(); o.frequency.value = f * m; e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(amp * g, t + .03); e.gain.exponentialRampToValueAtTime(.0001, t + 5); o.connect(e); e.connect(out || master); o.start(t); o.stop(t + 5.1); }); }
 function sched() {
  if (!ctx || !on) { if (ctx) next = ctx.currentTime + .1; return; }
  const night = typeof S !== 'undefined' && S && isNight(), beat = 60 / (night ? 70 : 92);
  if (bgm.lp) bgm.lp.frequency.value = night ? 1800 : 5200;
  while (next < ctx.currentTime + .15) {
   const n = BAL[step % BAL.length], nx = BAL[(step + 1) % BAL.length], t = next;
   bell(SL[n], t, .28, 1.4, bgm); bell(SL[n] / 2, t, .16, 2, bgm, [[1, 1], [2.1, .3]]);
   if (!night || step % 2 === 0) { bell(SL[Math.min(6, nx + 2)], t + beat / 2, .08, .3, bgm); bell(SL[Math.min(6, n + 2)], t + beat * .75, .06, .3, bgm); }
   if (step % 2 === 0) drum(t, .3, bgm); else noise(t, .08, .25, 2200, bgm);
   if (step % 8 === 7) gong(t + beat, SL[0] / 4, .4, bgm);
   if (step % 4 === 1) bell(SL[3] / 2, t, .1, .8, bgm, [[1, 1], [1.5, .3]]);
   next += beat; step++;
  }
 }
 const fx = {
  click: () => bell(1800, ctx.currentTime, .05, .05),
  blip: () => bell(SL[4] * 2, ctx.currentTime, .04, .08, null, [[1, 1]]),
  alert: () => { const t = ctx.currentTime; bell(SL[4] * 2, t, .18, .4); bell(SL[2] * 2, t + .12, .15, .5); },
  viral: () => { const t = ctx.currentTime; for (let i = 0; i < 3; i++) bell(SL[5] * 2, t + i * .12, .14, .25, null, [[1, 1], [3, .3]]); },
  siren: () => { const t = ctx.currentTime, o = ctx.createOscillator(), e = ctx.createGain(); o.type = 'triangle'; for (let i = 0; i < 6; i++) o.frequency.setValueAtTime(i % 2 ? 960 : 720, t + i * .2); e.gain.setValueAtTime(.12, t); e.gain.exponentialRampToValueAtTime(.001, t + 1.3); o.connect(e); e.connect(master); o.start(t); o.stop(t + 1.3); },
  success: () => { const t = ctx.currentTime; [2, 4, 5].forEach((n, i) => bell(SL[n] * 2, t + i * .12, .22, .9)); },
  fail: () => { const t = ctx.currentTime; [3, 1].forEach((n, i) => bell(SL[n], t + i * .18, .2, .7)); },
  achieve: () => { const t = ctx.currentTime; [0, 2, 4, 5, 6].forEach((n, i) => bell(SL[n] * 2, t + i * .1, .2, 1.2)); gong(t + .5, SL[0] / 2, .25); },
  gong: () => gong(ctx.currentTime, SL[0] / 4, .7),
  paper: () => noise(ctx.currentTime, .25, .25, 3000),
  truck: () => { const t = ctx.currentTime, o = ctx.createOscillator(), e = ctx.createGain(); o.type = 'sawtooth'; o.frequency.value = 48; e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(.08, t + .3); e.gain.linearRampToValueAtTime(0, t + 2); o.connect(e); e.connect(master); o.start(t); o.stop(t + 2.1); }
 };
 return {
  init, get on() { return on; },
  play(k) { if (!ctx || !on || !fx[k]) return; if (k === 'alert') { const n = performance.now(); if (n - lastAlert < 1500) return; lastAlert = n; } try { fx[k](); } catch (e) {} },
  toggle() { on = !on; try { localStorage.setItem('satpol-sound', on ? 'on' : 'off'); } catch (e) {} if (master) master.gain.value = on ? .9 : 0; init(); }
 };
})();
document.addEventListener('click', e => { SND.init(); if (e.target.closest('button')) SND.play('click'); }, true);

/* ---------------- character busts ---------------- */
function shade(h, p) { const n = parseInt(h.slice(1), 16); const f = c => clamp(Math.round(p < 0 ? c * (1 + p) : c + (255 - c) * p), 0, 255); return '#' + ((1 << 24) + (f(n >> 16) << 16) + (f(n >> 8 & 255) << 8) + f(n & 255)).toString(16).slice(1); }
function bust(o, sz) {
 const U = {pdh:'#7a745c', pdl:'#6a6450', pti:'#77714f'}[o.uni || 'pdh'], D = shade(U, -.18), L = shade(U, .14), sk = o.skin, skD = shade(sk, -.18);
 let s = `<svg viewBox="0 0 120 120" ${sz ? `width="${sz}" height="${sz}"` : ''} xmlns="http://www.w3.org/2000/svg" aria-hidden="true">`;
 s += `<path d="M8 120C11 96 26 86 60 85C94 86 109 96 112 120Z" fill="${U}"/><path d="M44 86L60 104L76 86L70 84L60 94L50 84Z" fill="${L}"/><path d="M52 85L60 98L68 85Z" fill="${o.uni === 'pti' ? '#f2f2ee' : shade(U, -.3)}"/><rect x="58.5" y="98" width="3" height="22" fill="${D}"/>`;
 s += `<rect x="30" y="100" width="20" height="13" rx="2" fill="${D}"/><rect x="70" y="100" width="20" height="13" rx="2" fill="${D}"/><rect x="31" y="94" width="18" height="4" rx="1" fill="#16161a"/><rect x="71" y="94" width="18" height="4" rx="1" fill="#16161a"/>`;
 s += `<g transform="rotate(-14 26 90)"><rect x="18" y="87" width="20" height="6" rx="2" fill="${D}"/></g><g transform="rotate(14 94 90)"><rect x="82" y="87" width="20" height="6" rx="2" fill="${D}"/></g>`;
 for (let i = 0; i < (o.pips || 0); i++) s += `<circle cx="${30 - i * 5}" cy="${89.5 + i * 1.3}" r="1.6" fill="#ffcc00"/><circle cx="${90 + i * 5}" cy="${89.5 + i * 1.3}" r="1.6" fill="#ffcc00"/>`;
 s += `<circle cx="17" cy="104" r="6" fill="#0d0d8c" stroke="#ffcc00" stroke-width="1.2"/><circle cx="17" cy="104" r="2" fill="#ffcc00"/><circle cx="73" cy="108" r="2.2" fill="#ffcc00"/>`;
 if (o.uni === 'pti') s += `<path d="M38 86L84 120L92 120L44 84Z" fill="#f4f4f0"/><path d="M98 98L110 102L112 116L101 112Z" fill="#0d0d8c"/><text x="105" y="111" font-size="8" font-weight="800" fill="#fff" text-anchor="middle" font-family="Barlow">P</text>`;
 if (o.hijab) s += `<path d="M28 54C28 26 44 20 60 20C76 20 92 26 92 54C92 74 86 88 60 92C34 88 28 74 28 54Z" fill="${o.hijab}"/><path d="M34 80C40 92 80 92 86 80L92 92C80 100 40 100 28 92Z" fill="${shade(o.hijab, -.15)}"/>`;
 else s += `<rect x="51" y="70" width="18" height="18" rx="4" fill="${skD}"/><ellipse cx="39.5" cy="56" rx="4" ry="6" fill="${skD}"/><ellipse cx="80.5" cy="56" rx="4" ry="6" fill="${skD}"/>`;
 s += `<ellipse cx="60" cy="54" rx="${o.hijab ? 17 : 20}" ry="${o.hijab ? 21 : 24}" fill="${sk}"/>`;
 if (!o.hijab) s += `<path d="M40 50C40 30 50 26 60 26C72 26 81 31 80 50C77 40 70 36 60 37C50 36 43 40 40 50Z" fill="#231915"/>`;
 s += `<path d="M47 47Q52 44 56 47" stroke="#2a1d18" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M64 47Q68 44 73 47" stroke="#2a1d18" stroke-width="2" fill="none" stroke-linecap="round"/>`;
 s += `<ellipse cx="51.5" cy="54" rx="3.8" ry="2.8" fill="#fff"/><ellipse cx="68.5" cy="54" rx="3.8" ry="2.8" fill="#fff"/><circle cx="52" cy="54.3" r="2" fill="#2a1d18"/><circle cx="68" cy="54.3" r="2" fill="#2a1d18"/>`;
 s += `<path d="M60 56L57.5 64Q60 65.5 62.5 64" stroke="${skD}" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M52 69Q60 75 68 69" stroke="#8a3b2e" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
 s += `<ellipse cx="46" cy="63" rx="4" ry="2" fill="#e07a6a" opacity=".25"/><ellipse cx="74" cy="63" rx="4" ry="2" fill="#e07a6a" opacity=".25"/>`;
 if (o.cap === 'pet') {
  s += `<path d="M36 40L39 21Q60 12 81 21L84 40Z" fill="#1d1d22"/><rect x="36" y="35" width="48" height="6" fill="#0d0d8c"/><path d="M34 40Q60 48 86 40L84 45Q60 52 36 45Z" fill="#111114"/><circle cx="60" cy="28" r="5.5" fill="#ffcc00"/><circle cx="60" cy="28" r="2.6" fill="#d9262a"/>`;
  if ((o.pips || 0) >= 3) s += `<path d="M38 43Q60 50 82 43" stroke="#ffcc00" stroke-width="1.6" fill="none"/>`;
 } else if (o.cap === 'baret') {
  s += o.hijab ? `<path d="M36 34C36 18 56 13 74 16C90 19 94 30 86 36Q60 30 36 38Z" fill="#6b6650"/>` : `<path d="M37 40C33 22 54 14 74 17C92 20 96 34 86 40Q60 34 37 42Z" fill="#6b6650"/>`;
  s += `<path d="M36 40Q60 33 86 39" stroke="#4a4638" stroke-width="3" fill="none"/><circle cx="46" cy="31" r="4.5" fill="#d8c98a"/><circle cx="46" cy="31" r="2" fill="#ffcc00"/>`;
 }
 return s + '</svg>';
}

/* ---------------- state ---------------- */
let S = null;
const KEY = 'satpolpp-solo-v02';
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
function load() { try { const v = localStorage.getItem(KEY); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
const FX = () => (ROLES.find(r => r.k === S.role) || ROLES[0]).fx;
function newGame(role, name) {
 const regu = REGU.map(([id, sh, danru], i) => ({id, sh, danru, n: id === 'TRC' ? 6 : 8, st: 100, sts: 'lepas', op: null, b: {skin: pick(['#c98d5e','#b97b50','#d39a6c','#c4875a']), cap: 'baret', uni: 'pdl', pips: 1, hijab: [2, 4].includes(i) ? '#2f3a2b' : null}}));
 PAMU.forEach(([id, asset, danru]) => regu.push({id, sh: -1, pam: asset, danru, n: PAM_N, st: 100, sts: 'pos', op: null, b: {skin: '#c98d5e', cap: 'baret', uni: 'pti', pips: 0}}));
 regu.forEach(g => { if (HOMEKEC[g.id]) g.home = HOMEKEC[g.id]; });
 const arm = [];
 for (const [t, V] of Object.entries(VT)) for (let i = 1; i <= V.count; i++) arm.push({id: `${V.p}-${i}`, t, sts: 'siaga'});
 S = {v: 4, opd: OPD_DEF(), autoRingan: true, autoSebar: true, role, name, day: 1, min: 7 * 60, spd: 1, tib: 62, war: 64, ang: 50000000 * ((ROLES.find(r => r.k === role).fx.budget) || 1), xp: 0, regu, arm, adu: [], ops: [], hist: {}, guard: {}, nid: 1, log: [], ach: {}, hint: true,
  st: {cases: 0, sop: 0, humanis: 0, fast: 0, koord: 0, social: 0, linmas: 0, nights: 0, clean: 0, cfd: 0, types: {}},
  td: {cases: 0, miss: 0, cost: 0, tib: 62, war: 64, sop: 0, sk: {}}, tut: 0};
 applyShift(true);
 logm('Hari pertama dimulai. Selamat bertugas, ' + esc(name) + '.');
 spawn(); spawn();
}

/* ---------------- helpers ---------------- */
const hour = () => (S.min / 60) % 24;
const isNight = () => { const h = hour(); return h >= 18 || h < 6; };
const weekday = () => DAYS[(S.day - 1) % 7];
const tstr = m => { m = Math.floor(m) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
const curShift = () => { const h = hour(); return h >= 7 && h < 15 ? 0 : h >= 15 && h < 23 ? 1 : 2; };
const inHours = (h, hh) => { const x = hh < h[0] ? hh + 24 : hh; return x >= h[0] && x < h[1]; };
const NODE = i => ({x: M.gn[i][0], y: M.gn[i][1]});
const LMK = n => M.lm.find(l => l.n === n);
function logm(t) { S.log.push(`<b>${tstr(S.min)}</b> ${t}`); if (S.log.length > 40) S.log.shift(); dirty.feed = 1; }
function toast(t, b) { const box = $('#toasts'); while (box.children.length >= 3) box.firstChild.remove(); const d = document.createElement('div'); d.className = 'toast'; d.innerHTML = `<b>${t}</b>${b}`; $('#toasts').appendChild(d); setTimeout(() => d.remove(), 5000); }
const dirty = {side: 1, hud: 1, feed: 1};
const costMul = () => FX().cost || 1;
const persOnDuty = () => S.regu.filter(g => g.sh === curShift() || g.pam || ['jalan','lokasi','kembali','pam','standby','keliling'].includes(g.sts)).reduce((s, g) => s + g.n, 0);
const assetNode = id => LMK(ASSETS.find(x => x.id === id).lm).node;
const baseNode = g => g.pam ? assetNode(g.pam) : M.mako.node;
const kecCenter = kc => { const ks = M.kel.filter(k => k.k === kc), cx = ks.reduce((a, k) => a + k.c[0], 0) / ks.length, cy = ks.reduce((a, k) => a + k.c[1], 0) / ks.length; return ks.sort((a, b) => Math.hypot(a.c[0] - cx, a.c[1] - cy) - Math.hypot(b.c[0] - cx, b.c[1] - cy))[0]; };
const TOUCH = matchMedia('(pointer:coarse)').matches; document.body.classList.toggle('hp', TOUCH);
let FR = 0; const tNow = () => S.min + FR;
const opdAdj = (k, v) => { if (!S.opd || S.opd[k] === undefined) return; S.opd[k] = clamp(S.opd[k] + v, 0, 100); };
const opdAvg = () => { const v = Object.values(S.opd || {}); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 60; };
function grabVeh(gid) { const veh = [], pref = gid === 'TRC' ? ['trail'] : ['rangga', 'apv', 'pregio', 'bak'];
 if (gid === 'TRC') { S.arm.filter(x => x.sts === 'siaga' && x.t === 'trail').slice(0, 4).forEach(v => { v.sts = 'jalan'; veh.push(v.id); }); return veh; }
 for (const t of pref) { const v = S.arm.find(x => x.sts === 'siaga' && x.t === t); if (v) { v.sts = 'jalan'; veh.push(v.id); break; } } return veh; }
const vSpeed = veh => veh.length ? Math.min(...veh.map(v => VT[S.arm.find(x => x.id === v).t].sp)) : 7;

/* ---------------- routing ---------------- */
function buildGraph() {
 ADJ = M.gn.map(() => []);
 for (const [a, b] of M.ge) { const d = Math.hypot(M.gn[a][0] - M.gn[b][0], M.gn[a][1] - M.gn[b][1]); ADJ[a].push([b, d]); ADJ[b].push([a, d]); }
}
function route(s, t) {
 const n = M.gn.length, dist = new Float64Array(n).fill(Infinity), prev = new Int32Array(n).fill(-1), heap = [[0, s]]; dist[s] = 0;
 const push = x => { heap.push(x); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
 const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
 while (heap.length) { const [d, u] = pop(); if (u === t) break; if (d > dist[u]) continue; for (const [v, w] of ADJ[u]) { const nd = d + w; if (nd < dist[v]) { dist[v] = nd; prev[v] = u; push([nd, v]); } } }
 const path = []; for (let u = t; u !== -1; u = prev[u]) path.push(M.gn[u]);
 path.reverse();
 if (path.length < 2) return {pts: [M.gn[s], M.gn[t]], len: Math.hypot(M.gn[s][0] - M.gn[t][0], M.gn[s][1] - M.gn[t][1]) || 1};
 let len = 0; for (let i = 1; i < path.length; i++) len += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
 return {pts: path.map(p => [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10]), len};
}
function nearestNode(p) { let b = 0, bd = Infinity; M.gn.forEach((g, i) => { const d = (g[0] - p.x) ** 2 + (g[1] - p.y) ** 2; if (d < bd) { bd = d; b = i; } }); return b; }
function posAlong(pts, len, u) {
 let d = clamp(u, 0, 1) * len;
 for (let i = 1; i < pts.length; i++) { const sl = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (d <= sl || i === pts.length - 1) { const k = sl ? Math.min(1, d / sl) : 1; return {x: pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, y: pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k, i}; } d -= sl; }
 return {x: pts[pts.length - 1][0], y: pts[pts.length - 1][1], i: pts.length - 1};
}
const curPos = op => posAlong(op.path, op.len, (tNow() - op.t0) / Math.max(.01, op.t1 - op.t0));

/* ---------------- shifts ---------------- */
function applyShift(init) {
 const sh = curShift();
 for (const g of S.regu) {
  if (g.pam) continue;
  if (g.sh === sh) { if (g.sts === 'lepas') { g.sts = 'siaga'; g.st = 100; } }
  else if ((g.sts === 'standby' || g.sts === 'keliling') && !init) { const op = S.ops.find(o => o.id === g.op); if (op) recall(op, 'mako'); }
  else if ((g.sts === 'siaga' || g.sts === 'istirahat') && !g.tmp) { if (g.lembur) g.lembur = 0; g.sts = 'lepas'; }
 }
 if (!init && S.autoSebar) setTimeout(() => S && sebarRegu(true), 50);
 if (init && S.autoSebar) setTimeout(() => S && sebarRegu(true), 50);
 if (!init) { logm(`Pergantian ${SHIFT[sh].n}: Regu ${S.regu.filter(g => g.sh === sh).map(g => g.id).join(', ')} mulai bertugas`); toast(SHIFT[sh].n + ' mulai', `Regu ${S.regu.filter(g => g.sh === sh).map(g => g.id).join(', ')} siaga di Mako`); }
 dirty.side = dirty.hud = 1;
}

/* ---------------- spawning ---------------- */
function spawn(forceType, forceKel) {
 if (S.adu.filter(a => a.sts !== 'selesai').length >= 15) return;
 const h = hour(); let type = forceType;
 if (!forceType && Math.random() < .08) return spawnOut();
 if (!type) {
  const busy = k => S.adu.some(a => a.type === k && a.sts !== 'selesai');
  const cand = Object.entries(AT).filter(([k, t]) => inHours(t.h, h) && !((t.g === 'pam' || t.khusus) && busy(k)) && !t.season);
  let tot = cand.reduce((s, [, t]) => s + t.w, 0), r = Math.random() * tot;
  for (const [k, t] of cand) { r -= t.w; if (r <= 0) { type = k; break; } }
  if (!type) return;
 }
 const T = AT[type];
 const kn = forceKel || (T.kel && Math.random() < .75 ? pick(T.kel.filter(n => KN[n] !== undefined)) : pick(M.kel).n);
 const K = M.kel[KN[kn]];
 if (!forceType && !forceKel && !T.khusus && T.g !== 'linmas' && T.g !== 'konflik') {
  const guard = S.ops.find(o => o.kind === 'standby' && o.ph === 'standby' && Math.hypot(M.gn[o.node][0] - K.c[0], M.gn[o.node][1] - K.c[1]) < 75 && !S.regu.find(g => g.op === o.id && g.rest))
   || S.ops.find(o => o.kind === 'keliling' && o.ph === 'jalan' && !o.tgt && (p => Math.hypot(p.x - K.c[0], p.y - K.c[1]) < 60)(curPos(o)))
   || S.regu.find(g => g.pam && g.sts === 'pos' && Math.hypot(M.gn[assetNode(g.pam)][0] - K.c[0], M.gn[assetNode(g.pam)][1] - K.c[1]) < 55);
  if (guard && Math.random() < .6) { S.st.cegah = (S.st.cegah || 0) + 1; S.tib = clamp(S.tib + .3, 0, 100); if (Math.random() < .35) logm(`Patroli di sekitar Kel. ${esc(K.n)} mencegah ${T.n.toLowerCase()}`); return; }
 }
 const node = type === 'demomako' ? M.mako.node : type === 'demo' ? LMK('Balaikota Surakarta').node : type === 'konser' ? LMK('Stadion Manahan').node : T.lm ? LMK(T.lm).node : pick(K.nodes);
 const key = `${type}-${node}`;
 if (S.hist[key] === undefined) S.hist[key] = T.rec !== undefined ? 0 : pick(T.hist || [0, 0, 0, 1, 1, 2, 3, 4]);
 const tier = T.g === 'konflik' ? pick([3, 4, 5]) : T.rec !== undefined || T.g === 'linmas' ? -1 : pick(T.tier || [0, 0, 0, 1, 1, 1, 2, 2, 3, 4, 5]);
 const org = T.g === 'konflik' ? (type === 'ancam' ? pick(LSM) : pick(ORMAS)) : type === 'atribut' ? pick(PARTAI).n : null;
 const a = {id: S.nid++, type, org, kel: K.id, node, key, tier, t: S.min, sev: T.khusus ? 2 : 1, sts: 'baru', src: T.g === 'pam' ? 'Intelijen / surat masuk' : pick(SRC), who: T.who || 'Warga', esc: 0};
 S.adu.push(a);
 logm(`${T.khusus ? 'Tugas khusus' : 'Aduan baru'} <b>[${esc(K.n)}]</b> ${T.n}`);
 if (T.khusus) toast('Tugas khusus', T.n);
 SND.play('alert');
 dirty.side = 1;
}
function spawnOut() {
 const type = pick(OUTT), inView = M.nb.filter(n => n.c[0] > 15 && n.c[0] < M.w - 15 && n.c[1] > 15 && n.c[1] < M.h - 15);
 let o;
 if (Math.random() < .2 || !inView.length) o = {desa: pick(KLATEN), kab: 'Klaten', x: M.w * .5 + rnd(-60, 60), y: M.h - 14};
 else { const n = pick(inView); o = {desa: n.n, kab: n.kab, x: n.c[0], y: n.c[1]}; }
 const a = {id: S.nid++, type, out: o, kel: -1, key: 'out', tier: -1, t: S.min, sev: 1, sts: 'baru', src: pick(SRC), who: 'Warga', esc: 0};
 S.adu.push(a);
 logm(`Aduan baru <b>[${o.desa}, ${o.kab}]</b> ${AT[type].n}`);
 dirty.side = 1;
}
const aduPos = a => a.out ? {x: a.out.x, y: a.out.y} : NODE(a.node);
const aduLoc = a => a.out ? `${a.out.desa}, Kab. ${a.out.kab} (luar wilayah)` : `Kel. ${M.kel[a.kel].n}, Kec. ${M.kel[a.kel].k}`;
function handleOut(a, choice) {
 const kab = a.out.kab;
 if (choice === 'fwd') { S.war = clamp(S.war + 2, 0, 100); S.tib = clamp(S.tib + .5, 0, 100); S.xp += 10; S.st.fwd = (S.st.fwd || 0) + 1; logm(`Aduan #${a.id} diteruskan ke Satpol PP Kab. ${kab}`); toast('Aduan diteruskan', `Diteruskan ke Satpol PP Kabupaten ${kab} sesuai kewenangan wilayah`); }
 else if (choice === 'ign') { S.war = clamp(S.war - 2, 0, 100); logm(`Aduan #${a.id} diabaikan tanpa tindak lanjut`); }
 a.sts = 'terlewat'; dirty.side = dirty.hud = 1; checkAch();
}

/* ---------------- operations ---------------- */
function startOp(op, fromNode, toNode, speed) {
 const r = route(fromNode, toNode);
 op.path = r.pts; op.len = r.len; op.t0 = S.min; op.t1 = S.min + 3 + r.len / speed; op.node = toNode;
}
function regFrom(regIds) {
 const g = S.regu.find(x => x.id === regIds[0]);
 if (g.sts === 'keliling') { const op = S.ops.find(o => o.id === g.op); if (op) return op.ph === 'jalan' ? nearestNode(curPos(op)) : op.node; }
 if (g.sts === 'standby') { const op = S.ops.find(o => o.id === g.op); if (op) return op.node; }
 if (g.pam && g.sts === 'pos') return assetNode(g.pam);
 return M.mako.node;
}
function dispatch(a, regIds, pers, veh, stk) {
 const T = AT[a.type];
 regIds = [...regIds].sort((x, y) => (x === 'TRC') - (y === 'TRC')); veh = [...veh];
 const from = regFrom(regIds), g0 = S.regu.find(x => x.id === regIds[0]);
 const op0 = S.ops.find(o => o.id === g0.op);
 let ret = g0.sts === 'standby' ? {kind: 'standby', node: from, kel: (op0 || {}).kel} : g0.sts === 'keliling' ? {kind: 'keliling', area: (op0 || {}).area || null} : g0.pam ? {kind: 'pos'} : {kind: 'mako'};
 // gabungkan kendaraan dari regu standby
 for (const r of regIds) { const g = S.regu.find(x => x.id === r); if (g.sts === 'standby' || g.sts === 'keliling') { const op = S.ops.find(o => o.id === g.op); if (op) { if (op.tgt && op.tgt !== a.id) { const t2 = S.adu.find(x => x.id === op.tgt); if (t2 && t2.sts !== 'selesai') { t2.sts = 'baru'; t2.op = null; } } op.veh.forEach(v => { if (!veh.includes(v)) veh.push(v); }); S.ops.splice(S.ops.indexOf(op), 1); } } }
 // TRC berangkat terpisah dengan motor trail bila ditugaskan bersama regu lain
 let help = null;
 const trailV = veh.filter(v => S.arm.find(x => x.id === v).t === 'trail');
 if (regIds.includes('TRC') && regIds.length > 1 && trailV.length) {
  const gt = S.regu.find(x => x.id === 'TRC'), tf = regFrom(['TRC']), tRet = gt.sts === 'standby' ? {kind: 'standby', node: tf, kel: (S.ops.find(o => o.id === gt.op) || {}).kel} : {kind: 'mako'};
  const mainN = regIds.filter(r => r !== 'TRC').reduce((s2, r) => s2 + S.regu.find(x => x.id === r).n, 0);
  help = {id: 'op' + S.nid++, kind: 'bantu', adu: null, link: null, regu: ['TRC'], pers: Math.min(gt.n, Math.max(1, pers - Math.min(4, mainN))), veh: trailV, stk: [], ph: 'jalan', sp: vSpeed(trailV), ret: tRet};
  startOp(help, tf, a.node, help.sp);
  regIds = regIds.filter(r => r !== 'TRC'); veh = veh.filter(v => !trailV.includes(v)); pers -= help.pers;
 }
 let sp = vSpeed(veh);
 if (T.g === 'linmas' && FX().fastLinmas) sp *= 1.25;
 const cost = (pers * 35000 + veh.reduce((s, v) => s + VT[S.arm.find(x => x.id === v).t].cost, 0)) * costMul();
 const op = {id: 'op' + S.nid++, kind: 'aduan', adu: a.id, regu: regIds, pers, veh, stk, ph: 'jalan', sp, ret};
 startOp(op, from, a.node, sp);
 S.ops.push(op); S.ang -= cost; S.td.cost += cost;
 regIds.forEach(r => { const g = S.regu.find(x => x.id === r); g.sts = 'jalan'; g.op = op.id; g.rest = 0; });
 if (help) { help.adu = a.id; help.link = op.id; op.help = help.id; S.ops.push(help); const gt = S.regu.find(x => x.id === 'TRC'); gt.sts = 'jalan'; gt.op = help.id; gt.rest = 0; help.veh.forEach(v => { S.arm.find(x => x.id === v).sts = 'jalan'; }); logm(`TRC Sapujagat melaju terpisah dengan ${help.veh.length} motor trail · ±${Math.round(help.t1 - help.t0)} mnt`); }
 veh.forEach(v => { S.arm.find(x => x.id === v).sts = 'jalan'; });
 a.sts = 'didisposisi'; a.op = op.id;
 const tt = Math.round(op.t1 - op.t0), km = (op.len * 12 / 1000).toFixed(1);
 logm(`Disposisi #${a.id} ke ${regIds.join('+')}${help ? ' + TRC' : ''} · ${pers} personil · ${km} km · ±${tt} mnt`);
 SND.play('siren');
 toast('Disposisi terkirim', `${regIds.join(' + ')}${help ? ' + TRC' : ''} bergerak ke Kel. ${esc(M.kel[a.kel].n)} · ${km} km · ±${tt} menit`);
 dirty.side = dirty.hud = 1;
}
function sendPam(asset, regIds) {
 const A = ASSETS.find(x => x.id === asset), L = LMK(A.lm);
 const veh = [];
 regIds.forEach(r => grabVeh(r).forEach(v => veh.push(v)));
 const op = {id: 'op' + S.nid++, kind: 'pam', asset, regu: regIds, veh, pers: regIds.reduce((s, r) => s + S.regu.find(g => g.id === r).n, 0), ph: 'jalan', sp: 38, ret: {kind: 'mako'}};
 startOp(op, regFrom(regIds), L.node, 38);
 S.ops.push(op);
 regIds.forEach(r => { const g = S.regu.find(x => x.id === r); g.sts = 'jalan'; g.op = op.id; });
 S.guard[asset] = op.id;
 const c = (op.pers * 35000 + 90000) * costMul(); S.ang -= c; S.td.cost += c;
 logm(`Regu ${regIds.join('+')} ditugaskan pengamanan ${A.n}`);
 dirty.side = dirty.hud = 1;
}
function sendStandby(gid, kelId) {
 const g = S.regu.find(x => x.id === gid), K = M.kel[kelId]; if (!g || !K) return;
 const node = K.nodes[0], veh = grabVeh(gid);
 const sp = vSpeed(veh);
 const op = {id: 'op' + S.nid++, kind: 'standby', kel: kelId, regu: [gid], veh, pers: g.n, ph: 'jalan', sp, ret: {kind: 'mako'}};
 startOp(op, regFrom([gid]), node, sp);
 S.ops.push(op); g.sts = 'jalan'; g.op = op.id; g.rest = 0;
 const c = 90000 * costMul(); S.ang -= c; S.td.cost += c;
 logm(`${gid === 'TRC' ? 'TRC' : 'Regu ' + gid} bergerak standby di Kel. ${esc(K.n)}, Kec. ${K.k}`);
 dirty.side = dirty.hud = 1;
}
function sebarRegu(auto) {
 const sh = curShift(); let n = 0;
 for (const g of S.regu.filter(x => x.sh === sh && x.sts === 'siaga')) {
  const kc = g.home || ['Laweyan', 'Banjarsari', 'Jebres', 'Pasar Kliwon', 'Serengan'][(g.id.charCodeAt(1) || 0) % 5];
  const K = kecCenter(kc); sendStandby(g.id, K.id); n++;
 }
 if (n) toast(auto ? 'Patroli wilayah dimulai' : 'Regu disebar', `${n} regu ${SHIFT[sh].n} bergerak standby ke kecamatan masing-masing`);
}
function recall(op, dest) {
 if (!op) return;
 if (op.help) { const h = S.ops.find(o => o.id === op.help); if (h && h.ph !== 'kembali') recall(h, dest); op.help = null; }
 { const g = S.regu.find(x => x.id === op.regu[0]); if (dest !== 'mako' && op.ret && op.ret.kind === 'keliling' && g && g.sh === curShift() && op.ph !== 'jalan') { resumeKeliling(op); return; } }
 const p = curPos(op), from = op.ph === 'jalan' ? nearestNode(p) : op.node;
 const g0 = S.regu.find(x => x.id === op.regu[0]);
 let target = M.mako.node, toStandby = null;
 if (dest !== 'mako' && op.ret && op.ret.kind === 'standby' && g0 && g0.sh === curShift()) { target = op.ret.node; toStandby = op.ret.kel; }
 else if (g0 && g0.pam && dest !== 'mako') target = assetNode(g0.pam);
 if (op.kind === 'standby' && dest !== 'mako' && g0 && g0.pam) target = assetNode(g0.pam);
 op.ph = 'kembali'; op.toStandby = toStandby; startOp(op, from, target, op.sp || 38);
 op.regu.forEach(r => { const g = S.regu.find(x => x.id === r); g.sts = 'kembali'; g.rest = 0; });
 op.veh.forEach(v => { S.arm.find(x => x.id === v).sts = 'kembali'; });
 if (op.kind === 'pam') delete S.guard[op.asset];
 if (op.kind === 'aduan') { const a = S.adu.find(x => x.id === op.adu); if (a && a.sts !== 'selesai') { a.sts = 'baru'; a.op = null; } }
 if (op.kind === 'keliling' && op.tgt) { const a = S.adu.find(x => x.id === op.tgt); if (a && a.sts !== 'selesai') { a.sts = 'baru'; a.op = null; } op.tgt = null; }
 logm(`${op.regu.join('+')} ${toStandby != null ? 'kembali standby di Kel. ' + esc(M.kel[toStandby].n) : g0 && g0.pam ? 'kembali ke pos Pam Aset' : 'ditarik kembali ke Mako'}`);
 dirty.side = dirty.hud = 1;
}

/* ---------------- patroli keliling kota ---------------- */
const KEC5 = ['Laweyan', 'Banjarsari', 'Jebres', 'Pasar Kliwon', 'Serengan'];
function kelNext(op) { const ks = M.kel.filter(k => !op.area || k.k === op.area); let k = pick(ks); if (ks.length > 1 && k.id === op.wp) k = pick(ks); op.wp = k.id; return pick(k.nodes); }
function sendKeliling(gid, area) {
 const g = S.regu.find(x => x.id === gid); if (!g) return;
 let from = regFrom([gid]), veh;
 const old = S.ops.find(o => o.id === g.op);
 if (old && (old.kind === 'standby' || old.kind === 'keliling')) { veh = old.veh; S.ops.splice(S.ops.indexOf(old), 1); } else veh = grabVeh(gid);
 const sp = vSpeed(veh) * .6;
 const op = {id: 'op' + S.nid++, kind: 'keliling', area, regu: [gid], veh, pers: g.n, ph: 'jalan', sp, ret: {kind: 'mako'}, skip: []};
 startOp(op, from, kelNext(op), sp);
 S.ops.push(op); g.sts = 'keliling'; g.op = op.id; g.rest = 0;
 veh.forEach(v => { S.arm.find(x => x.id === v).sts = 'jalan'; });
 const c = 70000 * costMul(); S.ang -= c; S.td.cost += c;
 logm(`${gid === 'TRC' ? 'TRC' : 'Regu ' + gid} patroli keliling ${area ? 'Kec. ' + area : 'kota'}`);
 dirty.side = dirty.hud = 1;
}
function resumeKeliling(op) {
 const from = op.ph === 'jalan' ? nearestNode(curPos(op)) : op.node;
 op.kind = 'keliling'; op.adu = null; op.done = 0; op.tgt = null; op.ph = 'jalan'; op.sp = op.sp || 24; op.area = op.ret.area || op.area || null; op.ret = {kind: 'mako'}; op.skip = op.skip || []; op.stk = [];
 const g = S.regu.find(x => x.id === op.regu[0]);
 op.regu.forEach(r => { const x = S.regu.find(y => y.id === r); x.sts = r === g.id ? 'keliling' : 'kembali'; });
 if (op.regu.length > 1) { const extra = op.regu.slice(1); op.regu = [g.id]; op.pers = g.n; extra.forEach(r => { const x = S.regu.find(y => y.id === r); x.sts = x.sh === curShift() ? 'siaga' : 'lepas'; x.op = null; }); }
 op.veh.forEach(v => { S.arm.find(x => x.id === v).sts = 'jalan'; });
 startOp(op, from, kelNext(op), op.sp);
 logm(`${g.id} melanjutkan patroli keliling ${op.area ? 'Kec. ' + op.area : 'kota'}`);
 dirty.side = dirty.hud = 1;
}
function kelilingScan(op) {
 if (op.ph !== 'jalan' || op.tgt) return;
 const p = posAlong(op.path, op.len, (S.min - op.t0) / Math.max(.01, op.t1 - op.t0));
 const a = S.adu.filter(x => x.sts === 'baru' && !x.out && x.kel >= 0 && !op.skip.includes(x.id) && AT[x.type].g !== 'pam').map(x => [x, Math.hypot(M.gn[x.node][0] - p.x, M.gn[x.node][1] - p.y)]).filter(([, d]) => d < 110).sort((x, y) => x[1] - y[1])[0];
 if (!a) return;
 const A = a[0]; op.tgt = A.id; A.sts = 'didisposisi'; A.op = op.id; A.patrol = op.regu[0];
 startOp(op, nearestNode(p), A.node, op.sp / .6);
 logm(`${op.regu[0]} (keliling) melihat ${AT[A.type].n.toLowerCase()} di Kel. ${esc(M.kel[A.kel].n)}, merapat`);
 dirty.side = 1;
}
function kelilingArrive(op) {
 if (!op.tgt) { if (Math.random() < .25) logm(`${op.regu[0]} melintas Kel. ${esc(M.kel[op.wp].n)}, situasi kondusif`); startOp(op, op.node, kelNext(op), op.sp); return; }
 const a = S.adu.find(x => x.id === op.tgt);
 if (!a || a.sts === 'selesai') { op.tgt = null; startOp(op, op.node, kelNext(op), op.sp); return; }
 a.sts = 'ditangani'; op.ph = 'singgah'; op.t1 = S.min;
 const T = AT[a.type], rec = recIdx(a);
 if (S.autoRingan && AUTO_T.has(a.type) && a.tier <= 1 && rec <= 1 && /teguran|halau|bina|penjangkauan/i.test(T.L[rec])) { autoPatrol(op, a); return; }
 SND.play('alert'); lapQ.push([a.id, op.id]); if (!modalOpen) nextLapor();
}
function autoPatrol(op, a) {
 const T = AT[a.type], ch = recIdx(a), sank = T.L[ch];
 const fast = S.min - a.t <= 25;
 S.tib = clamp(S.tib + 2.5, 0, 100); S.war = clamp(S.war + 1.2 + (fast ? .8 : 0), 0, 100);
 if (T.rec === undefined) S.hist[a.key] = Math.min((S.hist[a.key] || 0) + 1, T.L.length - 1);
 S.st.cases++; S.td.cases++; S.st.sop++; S.td.sop++; S.st.humanis++; S.st.types[a.type] = 1; S.st.auto = (S.st.auto || 0) + 1; S.xp += 8;
 S.td.sk[sank] = (S.td.sk[sank] || 0) + 1;
 opdAdj('kelurahan', .6);
 a.sts = 'selesai'; op.tgt = null; op.skip.push(a.id);
 const verb = /PKL|pkl/.test(T.n) ? 'dihalau' : 'ditertibkan';
 logm(`Danru ${op.regu[0]}: ${T.n.toLowerCase()} di Kel. ${esc(M.kel[a.kel].n)} ${verb} (${esc(sank)})`);
 toast('Laporan patroli ' + op.regu[0], `${T.n} di Kel. ${esc(M.kel[a.kel].n)} ${verb} di tempat: ${esc(sank.toLowerCase())}. Patroli dilanjutkan`);
 op.ph = 'jalan'; startOp(op, op.node, kelNext(op), op.sp);
 dirty.side = dirty.hud = 1; checkAch();
}
const lapQ = [];
function nextLapor() { if (modalOpen) return; while (lapQ.length) { const [aid, oid] = lapQ.shift(); const a = S.adu.find(x => x.id === aid), op = S.ops.find(o => o.id === oid); if (a && op && op.tgt === a.id && op.ph === 'singgah') return laporModal(a, op); } }
function laporModal(a, op) {
 const T = AT[a.type], K = M.kel[a.kel], g = S.regu.find(x => x.id === op.regu[0]), rec = recIdx(a);
 const why = a.tier >= 2 ? `Pelanggar ${TIER[a.tier].n.toLowerCase()}, tidak bisa diselesaikan teguran biasa.` : T.g === 'konflik' ? 'Situasi berpotensi memanas.' : rec >= 2 ? `Sudah berulang, tahap sanksinya sekarang "${T.L[rec]}".` : !AUTO_T.has(a.type) ? 'Penanganannya butuh keputusan pimpinan dan koordinasi dinas.' : 'Mohon arahan penanganan.';
 modal(`<div class="sm">📻 LAPORAN RADIO · ${tstr(S.min)}</div><div style="display:flex;gap:12px;align-items:center;margin:6px 0">${g.id === 'TRC' ? '<img src="assets/trc.png" alt="" width="56">' : bust(g.b, 56)}<div><h2 style="margin:0">Danru ${g.id}: ${esc(g.danru)}</h2><div class="sm">Patroli keliling · Kel. ${esc(K.n)}, Kec. ${K.k}</div></div></div>
 <div class="note" style="border-left:4px solid #ffcc00;font-size:16px">"Izin melapor, Ndan. Di Kel. ${esc(K.n)} kami temukan <b>${T.n.toLowerCase()}</b>. ${why} ${histTxt(a)}. Mohon petunjuk!"</div>
 ${a.tier >= 0 ? `<div class="sm" style="color:${TIER[a.tier].col}">Profil pelanggar: ${TIER[a.tier].n}</div>` : ''}<div class="sm">Dasar: ${T.ps} Perda 5/2025 · dinas terkait: ${T.stk.map(k => STK[k]).join(', ') || '-'}</div>
 <h4>KEPUTUSAN ANDA</h4><div class="sank">
 <button data-l="field"><span>Tangani sekarang, saya pimpin keputusan di lapangan</span></button>
 <button data-l="dispo"><span>Amankan lokasi. Saya atur disposisi lengkap (tambah personil, armada, dinas terkait)</span></button>
 <button data-l="skip"><span>Catat sebagai aduan, lanjutkan keliling</span></button></div>`, m => m.querySelectorAll('[data-l]').forEach(b => b.onclick = () => {
  const c = b.dataset.l;
  if (op.tgt !== a.id || op.ph !== 'singgah' || !S.ops.includes(op)) { closeModal(); return; }
  if (c === 'field') { g.sts = 'lokasi'; op.kind = 'aduan'; op.adu = a.id; op.stk = []; op.ph = 'tiba'; op.ret = {kind: 'keliling', area: op.area}; op.tgt = null; closeModal(); setTimeout(() => fieldModal(a, op), 320); return; }
  if (c === 'dispo') { a.sts = 'baru'; a.op = null; op.tgt = null; op.skip.push(a.id); op.ph = 'jalan'; startOp(op, op.node, op.node, op.sp); op.t1 = S.min + 1; closeModal(); setTimeout(() => dispoModal(a), 320); return; }
  a.sts = 'baru'; a.op = null; op.tgt = null; op.skip.push(a.id); op.ph = 'jalan'; startOp(op, op.node, kelNext(op), op.sp);
  logm(`Laporan ${g.id} dicatat: ${T.n} di Kel. ${esc(K.n)} menunggu disposisi`); closeModal(); dirty.side = 1;
 }));
}
function kelilingModal(gid) {
 const g = S.regu.find(x => x.id === gid);
 modal(`<div class="sm">PERINTAH PATROLI KELILING · ${g.id === 'TRC' ? 'TIM TRC' : 'REGU ' + g.id}</div><h2>Pilih rute keliling</h2>
 <p class="sm">Regu berkeliling otomatis dari kelurahan ke kelurahan. Bila menemukan pelanggaran, regu merapat. Pelanggaran ringan (mis. menghalau PKL, pengamen, sulak dengan teguran) diselesaikan sendiri oleh tim. Bila perlu keputusan, Danru melapor lewat radio dan menunggu petunjuk Anda.</p>
 <div class="chips"><button class="chip on" data-ar="">Seluruh kota<small>51 kelurahan</small></button>${KEC5.map(k => `<button class="chip" data-ar="${k}">Kec. ${k}${g.home === k ? '<small>wilayah regu</small>' : ''}</button>`).join('')}</div>
 <label class="sm" style="display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" id="cRing" ${S.autoRingan ? 'checked' : ''}> Izinkan tim menangani pelanggaran ringan secara mandiri</label>
 <div class="tbtn"><button class="btn" id="no">Batal</button></div>`, m => {
  m.querySelector('#no').onclick = closeModal; m.querySelector('#cRing').onchange = e => S.autoRingan = e.target.checked;
  m.querySelectorAll('[data-ar]').forEach(b => b.onclick = () => { sendKeliling(gid, b.dataset.ar || null); closeModal(); });
 });
}
function opdModal() {
 const rows = Object.entries(S.opd).sort((a, b) => b[1] - a[1]);
 modal(`<div class="sm">HUBUNGAN KELEMBAGAAN</div><h2>Kepercayaan OPD & mitra kepada Satpol PP</h2>
 <p class="sm">Naik bila dinas yang berwenang dilibatkan dan kasus selesai sesuai tahapan. Turun bila dinas dibebani masalah di luar kewenangannya, tidak dilibatkan padahal terkait, atau undangan rapatnya tidak dihadiri. Kepercayaan tinggi membuat koordinasi lapangan lebih efektif.</p>
 <div style="display:grid;gap:8px">${rows.map(([k, v]) => `<div><div class="sm" style="display:flex;justify-content:space-between"><span>${STK[k]}</span><b style="color:${v < 35 ? '#ff6b6b' : v < 55 ? '#ffcc00' : '#3ec46d'}">${Math.round(v)}%</b></div><div class="bar2"><i style="width:${v}%;background:${v < 35 ? '#e8403a' : v < 55 ? '#ffcc00' : '#3ec46d'}"></i></div></div>`).join('')}</div>
 <div class="tbtn"><button class="btn pri" id="ok">Tutup</button></div>`, m => m.querySelector('#ok').onclick = closeModal);
}

/* ---------------- integritas & kode etik ---------------- */
function addEtik(v, why) { S.etik = (S.etik || 0) + v; S.etikLog = S.etikLog || []; S.etikLog.push(`Hari ke-${S.day} ${tstr(S.min)}: ${why}`); logm(`<b style="color:#ff6b6b">Catatan etik:</b> ${why}`); if (S.etik >= 3) setTimeout(() => S && !S.over && (modalOpen ? (S.sidangDue = 1) : sidangModal()), 600); dirty.side = 1; }
function punglIEvent() {
 const gs = S.regu.filter(g => !g.pam && g.id !== 'LMS' && g.sts !== 'lepas'); if (!gs.length) return;
 const g = pick(gs), K = pick(M.kel), amt = pick([20000, 50000, 100000]);
 S.spd = 0;
 modal(`<div class="sm">LAPORAN MASYARAKAT · ${tstr(S.min)} · via media sosial</div><h2>Dugaan pungli oknum petugas</h2>
 <div class="note" style="border-left:4px solid #ff6b6b">"Oknum anggota Satpol PP dari Regu ${g.id} diduga meminta 'uang keamanan' ${rp(amt)} per hari ke PKL di Kel. ${esc(K.n)}. Ada video dan saksi."</div>
 <p class="sm">Pungutan liar merusak kepercayaan warga dan melanggar kode etik Polisi Pamong Praja. Bagaimana Anda menindaklanjuti?</p>
 <div class="sank"><button data-p="periksa"><span>Panggil Danru & anggota ke Mako, periksa, kembalikan uang ke PKL, proses ke Majelis Kode Etik bila terbukti</span></button>
 <button data-p="bina"><span>Tegur & bina secara internal, tanpa proses etik</span></button>
 <button data-p="abai"><span>Abaikan, anggap fitnah di media sosial</span></button>
 <button data-p="bagi"><span>Diamkan saja, toh "uang keamanan" sudah biasa</span></button></div>`, m => m.querySelectorAll('[data-p]').forEach(b => b.onclick = () => {
  const c = b.dataset.p;
  if (c === 'periksa') { S.war = clamp(S.war + 4, 0, 100); S.st.bersih = (S.st.bersih || 0) + 1; g.st = Math.max(0, g.st - 10); toast('Tindak lanjut tegas', `Oknum Regu ${g.id} diperiksa. Warga mengapresiasi keterbukaan Satpol PP`); logm(`Dugaan pungli Regu ${g.id} diperiksa & diproses kode etik`); }
  else if (c === 'bina') { S.war = clamp(S.war + 1, 0, 100); toast('Pembinaan internal', `Anggota Regu ${g.id} ditegur. Sebagian warga menilai kurang tegas`); logm(`Dugaan pungli Regu ${g.id} dibina internal`); }
  else { S.war = clamp(S.war - (c === 'bagi' ? 9 : 6), 0, 100); addTension(6, 'isu pungli petugas'); addEtik(c === 'bagi' ? 3 : 1, c === 'bagi' ? `membiarkan pungli oleh anggota Regu ${g.id}` : `mengabaikan laporan pungli Regu ${g.id}`); toast('Kepercayaan turun', 'Video dugaan pungli makin viral'); }
  closeModal(); dirty.hud = dirty.side = 1; checkAch(); checkOver();
 }));
}
function sidangModal() {
 if (S.over) return; S.sidangDue = 0; S.spd = 0;
 const fatal = (S.sidang || 0) >= 1 || (S.pungli || 0) >= 3 || S.etik >= 6;
 S.sidang = (S.sidang || 0) + 1;
 const items = (S.etikLog || []).slice(-6).map(x => `<div>• ${esc(x)}</div>`).join('');
 SND.play('gong');
 if (fatal) return gameOver('Diberhentikan dari jabatan', `Sidang Majelis Kode Etik Polisi Pamong Praja memutuskan Anda <b>terbukti melakukan pelanggaran kode etik berulang</b>. Putusan: diberhentikan dari jabatan dan diproses sesuai ketentuan kepegawaian.<div class="note" style="margin-top:8px">${items}</div>`, 'Pol PP wajib berintegritas: tolak setiap pemberian, tindak tegas pungli anggota, dan jaga kinerja. Satu kesalahan masih dibina, pelanggaran berulang berujung pemberhentian.');
 modal(`<div class="sm">MAJELIS KODE ETIK POLISI PAMONG PRAJA</div><h2>Sidang kode etik</h2>
 <p>Anda dipanggil ke sidang Majelis Kode Etik karena catatan berikut:</p><div class="note">${items}</div>
 <div class="note" style="border:1px solid #ff6b6b"><b>Putusan:</b> terbukti melanggar. Sanksi moral pernyataan tidak terpuji secara tertulis, penundaan kenaikan pangkat, dan wajib mengikuti pembinaan mental. <b>Pelanggaran berikutnya berujung pemberhentian (game over).</b></div>
 <div class="tbtn"><button class="btn pri" id="ok">Terima putusan & perbaiki diri</button></div>`, m => m.querySelector('#ok').onclick = () => { S.etik = 0; S.war = clamp(S.war - 5, 0, 100); S.xp = Math.max(0, S.xp - 100); logm('Sidang kode etik: sanksi pertama. Peringatan terakhir'); closeModal(); dirty.hud = 1; });
}
function gameOver(title, html, lesson) {
 if (S.over) return; S.over = 1; save(); SND.play('gong');
 modal(`<div class="sm">GAME OVER</div><h2>${title}</h2><p>${html}</p>
 <div class="chips" style="margin:10px 0">${[['Hari bertugas', S.day], ['Kasus selesai', S.st.cases], ['Bintang', '★ ' + (S.stars || 0)], ['Achievement', Object.keys(S.ach).length]].map(([n, v]) => `<div class="chip"><small>${n}</small><b style="font:700 22px 'Barlow Condensed'">${v}</b></div>`).join('')}</div>
 <div class="note">Pelajaran: ${lesson}</div>
 <div class="tbtn"><button class="btn pri" id="again">Coba lagi (jabatan sama)</button><button class="btn" id="newrole">Ganti jabatan & mulai lagi</button></div>`, m => {
  m.querySelector('#again').onclick = () => { const r = S.role, n = S.name; closeModal(); newGame(r, n); startGame(); };
  m.querySelector('#newrole').onclick = () => { closeModal(); S = null; $('#bNew').click(); };
 });
}
/* ---------------- pemulihan stamina ---------------- */
const STM = [
 ['esteh', 'Belikan es teh', 'Segelas es teh manis untuk tiap anggota. Cepat & murah, bisa saat bertugas.', 5000, 15, 0],
 ['makan', 'Ajak makan siang', 'Makan bersama di warung terdekat, 45 menit. Stamina pulih banyak.', 25000, 35, 45],
 ['apres', 'Beri apresiasi', 'Pujian & ucapan terima kasih langsung dari pimpinan. Gratis, sekali sehari per regu.', 0, 12, 0],
 ['ishoma', 'Ishoma', 'Istirahat, sholat, makan 60 menit. Paling efektif di jam 11.30–13.00 atau 17.30–19.00.', 15000, 30, 60]];
const ishomaJam = () => { const h = hour(); return (h >= 11.5 && h < 13) || (h >= 17.5 && h < 19); };
function staminaModal(gid) {
 const g = S.regu.find(x => x.id === gid); g.cd = g.cd || {};
 const busy = ['jalan', 'lokasi', 'kembali'].includes(g.sts);
 const why = k => k === 'esteh' && g.cd.esteh > S.min ? `bisa lagi pukul ${tstr(g.cd.esteh)}` : k === 'apres' && g.cd.apres === S.day ? 'sudah diberikan hari ini' : (k === 'makan' || k === 'ishoma') && busy ? 'regu sedang menangani tugas' : g.restUntil > S.min && k !== 'apres' ? 'regu sedang istirahat' : '';
 modal(`<div class="sm">KESEJAHTERAAN PERSONIL · ${g.id === 'TRC' ? 'TIM TRC' : 'REGU ' + g.id} · ${g.n} personil</div><h2>Pulihkan stamina</h2>
 <div class="sm" style="display:flex;justify-content:space-between"><span>Stamina sekarang</span><b>${Math.round(g.st)}%</b></div><div class="bar2"><i style="width:${g.st}%;background:${g.st < 30 ? '#e8403a' : g.st < 60 ? '#ffcc00' : '#3ec46d'}"></i></div>
 <div class="sank" style="margin-top:10px">${STM.map(([k, n, d, c, v, m]) => { const w = why(k); return `<button data-k="${k}" ${w ? 'disabled style="opacity:.5"' : ''}><span><b>${n}</b> · +${k === 'ishoma' && ishomaJam() ? v + 12 : v}% stamina${m ? ' · ' + m + ' menit' : ''}<br><small class="sm">${d}${w ? ' · ' + w : ''}</small></span><span class="tag" style="background:#ffcc00;color:#111">${c ? rp(c * g.n * costMul()) : 'Gratis'}</span></button>`; }).join('')}</div>
 <div class="tbtn"><button class="btn" id="no">Tutup</button></div>`, m => {
  m.querySelector('#no').onclick = closeModal;
  m.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { stamina(g, b.dataset.k); closeModal(); });
 });
}
function stamina(g, k) {
 const D = STM.find(x => x[0] === k), cost = D[3] * g.n * costMul(); g.cd = g.cd || {};
 S.ang -= cost; S.td.cost += cost; S.st.stm = (S.st.stm || 0) + 1;
 if (k === 'esteh') { g.st = Math.min(100, g.st + 15); g.cd.esteh = S.min + 120; logm(`Es teh untuk ${g.id}: segar lagi (+15% stamina)`); toast('Es teh datang', `${g.n} gelas es teh manis untuk ${g.id}. "Matur nuwun, Ndan!"`); }
 else if (k === 'apres') { const b = (S.streak3 || 0) >= 2 ? 20 : 12; g.st = Math.min(100, g.st + b); g.cd.apres = S.day; g.morale = S.day; S.war = clamp(S.war + .5, 0, 100); logm(`Apresiasi pimpinan untuk ${g.id} (+${b}% stamina)`); toast('Apresiasi', `Anggota ${g.id} bersemangat: "Siap, terima kasih, Ndan!"`); }
 else { const mins = D[5], bonus = D[4] + (k === 'ishoma' && ishomaJam() ? 12 : 0);
  g.restUntil = S.min + mins; g.restGain = bonus; g.restKind = k;
  if (g.sts === 'standby') g.rest = 1; else if (g.sts === 'siaga') g.sts = 'istirahat'; else if (g.sts === 'keliling') { const op = S.ops.find(o => o.id === g.op); if (op) recall(op, 'mako'); }
  logm(`${g.id} ${k === 'makan' ? 'makan siang bersama' : 'ishoma'} ${mins} menit`); toast(k === 'makan' ? 'Makan siang' : 'Ishoma', `${g.id} beristirahat ${mins} menit, stamina +${bonus}% setelahnya`); }
 SND.play('success'); dirty.side = dirty.hud = 1; checkAch();
}

/* ---------------- resolution ---------------- */
function needOf(a) { const T = AT[a.type]; return Math.round(T.need * (1 + (a.tier >= 0 ? TIER[a.tier].k : 0) * .25)); }
function recIdx(a) { const T = AT[a.type]; return T.rec !== undefined ? T.rec : Math.min(S.hist[a.key] || 0, T.L.length - 1); }
function addTension(v, why) { S.tension = clamp((S.tension || 10) + v, 0, 100); if (v > 0 && why) logm(`Ketegangan kota naik: ${why}`); dirty.hud = 1; }
function conflictCheck(force) {
 const t = S.tension || 10, h = hour();
 if (S.adu.some(a => AT[a.type].g === 'konflik' && a.sts !== 'selesai')) return;
 if (!force && Math.random() > t / 260) return;
 const opts = ['ormas', 'ancam', 'serang']; if (h >= 9 && h < 16) opts.push('demomako', 'demo');
 const type = pick(opts); spawn(type, type === 'demomako' ? 'Jebres' : type === 'demo' ? 'Kampung Baru' : pick(M.kel).n);
 toast('Konflik!', AT[type].n); SND.play('viral');
}
function resolve(a, op, ch, ap) {
 const T = AT[a.type], L = T.L, rec = recIdx(a), diff = ch - rec, fx = FX();
 const notes = []; let tib = 3 + a.sev * 1.5, war = 2.5;
 const ok = diff === 0, isPPNS = L[ch] === PPNS;
 if (ok) notes.push(['ok', `Sesuai tahapan sanksi ${T.ps} Perda 5/2025`]);
 else if (diff < 0) { tib *= .4; war = 1; notes.push(['warn', `Terlalu lunak. Riwayat pelanggar menunjukkan tahap berikutnya: "${L[rec]}"`]); }
 else { tib *= 1.1; war = -3 * diff * (fx.harsh || 1); addTension(8 * diff, 'tindakan dinilai berlebihan'); notes.push(['bad', `Melompati tahapan (seharusnya "${L[rec]}"). Warga menilai tindakan berlebihan`]); }
 if (isPPNS) S.berkas = (S.berkas || 0) + 1;
 if (isPPNS && fx.ppns) { war = Math.max(war, 1); tib *= 1.3; notes.push(['ok', 'Berkas dilimpahkan ke PPNS dengan rapi']); }
 if (/paksa|barikade/i.test(L[ch]) && T.g === 'pam' && ch === 2) { war -= 6 * (fx.harsh || 1); notes.push(['bad', 'Pembubaran paksa memicu kritik di media sosial']); }
 if (ok && ch <= 1 && fx.soft) war *= fx.soft;
 const hp = S.ops.find(o => o.link === op.id && o.ph === 'bantu');
 if (hp) notes.push(['ok', `TRC Sapujagat tiba lebih dulu dan mengamankan lokasi (+${hp.pers} personil)`]);
 const f = (op.pers + (hp ? hp.pers : 0)) / needOf(a);
 if (f < .6) { tib *= .5; war -= 2; notes.push(['warn', `Personil kurang (${op.pers} dari kebutuhan ±${needOf(a)}). Situasi sempat memanas`]); }
 else if (f > 2.2) notes.push(['info', 'Personil berlebih, biaya operasional membengkak']);
 const vtypes = op.veh.map(v => VT[S.arm.find(x => x.id === v).t]);
 const needAng = (T.angkut === 'berat' && (/Pembongkaran/.test(L[ch]) || T.g === 'linmas')) ? 'berat' : (T.angkut && /kondisi semula|angkut|Pencopotan|Penghentian tetap|Pembongkaran/.test(L[ch])) ? 'ringan' : null;
 if (needAng) {
  const has = vtypes.some(v => v.angkut === 'berat' || (needAng === 'ringan' && v.angkut === 'ringan'));
  if (!has) { tib *= .5; notes.push(['warn', needAng === 'berat' ? 'Tidak membawa truk besar, material tidak bisa diangkut' : 'Tidak ada kendaraan angkut (Rangga / bak terbuka / truk)']); }
 }
 const got = T.stk.filter(k => op.stk.includes(k)).length, allStk = got === T.stk.length;
 const inv = T.stk.filter(k => op.stk.includes(k)), trustInv = inv.length ? inv.reduce((s, k) => s + (S.opd[k] || 60), 0) / inv.length : 60;
 if (allStk) { const m = (fx.koord || 1) * (.6 + trustInv / 125); tib += 2 * m; war += 2 * m; notes.push(['ok', 'Koordinasi dinas terkait lengkap']); }
 if (inv.length && trustInv < 35) notes.push(['warn', `Hubungan dengan ${inv.filter(k => S.opd[k] < 35).map(k => STK[k]).join(', ')} sedang renggang, dukungan di lapangan minim`]);
 inv.forEach(k => opdAdj(k, ok ? 3 : 1.5)); T.stk.filter(k => !op.stk.includes(k)).forEach(k => opdAdj(k, -1.5));
 if (inv.length) notes.push(['info', `Kepercayaan ${inv.map(k => STK[k]).join(', ')} kepada Satpol PP naik`]);
 else if (got === 0) { tib *= .7; notes.push(['warn', `Dinas terkait tidak dilibatkan (${T.stk.map(k => STK[k]).join(', ')})`]); }
 else notes.push(['info', `Sebagian dinas terkait dilibatkan. Lengkapnya: ${T.stk.map(k => STK[k]).join(', ')}`]);
 const wrongStk = op.stk.filter(k => !T.stk.includes(k) && !(['polresta','kodim','kecamatan','kelurahan'].includes(k) && a.tier >= 3));
 if (wrongStk.length) { wrongStk.forEach(k => opdAdj(k, -2.5)); tib -= wrongStk.length * .7; notes.push(['warn', `${wrongStk.map(k => STK[k]).join(', ')} tidak berwenang untuk masalah ini. Koordinasi berikutnya, pilih dinas yang tepat`]); }
 if (S.buff && S.buff[T.g] > S.min) { tib *= 1.2; notes.push(['ok', 'Hasil rapat koordinasi sebelumnya mempermudah penanganan']); }
 let stuck = false;
 if (a.tier >= 0 && ap !== undefined) {
  const k = TIER[a.tier].k, best = BEST(k); let e = ap;
  if (ap === 2 && !op.stk.some(x => x === 'polresta' || x === 'kodim')) { e = 3; notes.push(['warn', 'Aparat Polresta/Kodim tidak ikut dalam disposisi, pendekatan jadi tindakan tegas sepihak']); }
  if (e === best) { war += 1.5; notes.push(['ok', `Pendekatan "${APPR[ap]}" tepat untuk profil pelanggar (${TIER[a.tier].n.toLowerCase()})`]); }
  else if (e < best) { if (k >= 3 && Math.random() < .6) { stuck = true; tib *= .3; notes.push(['bad', 'Negosiasi buntu. Pelanggar menolak dan kasus akan muncul lagi. Libatkan lurah, tokoh masyarakat, atau aparat']); } else { tib *= .8; notes.push(['warn', 'Pendekatan terlalu lunak untuk pelanggar ini, butuh waktu lebih lama']); } }
  else { war -= 2 * (e - best) * (FX().harsh || 1); notes.push(['bad', `Pendekatan terlalu keras untuk ${TIER[a.tier].n.toLowerCase()}`]); if (k >= 3 && e === 3) { war -= 3; notes.push(['bad', 'Terjadi adu mulut dan videonya viral di media sosial']); } }
 }
 if (stuck) addTension(6, 'negosiasi buntu');
 if (T.g === 'konflik') { if (ch === T.L.length - 1) { war -= 8; addTension(25, 'konflik memanas'); notes.push(['bad', 'Tindakan keras memperburuk konflik dan viral nasional']); } else { addTension(-20); S.st.konflik = (S.st.konflik || 0) + 1; notes.push(['ok', 'Konflik mereda tanpa kekerasan']); } }
 if (/Pembongkaran|Penertiban|paksa|angkut|kondisi semula/.test(L[ch]) && a.tier >= 3 && Math.random() < .5) setTimeout(() => S && conflictCheck(true), 400);
 if (stuck) { S.pend = S.pend || []; S.pend.push({t: S.min + 120, type: a.type, kel: a.kel, node: a.node, key: a.key, tier: a.tier}); }
 const stm = Math.min(...op.regu.map(r => S.regu.find(x => x.id === r).st));
 if (stm < 30) { tib *= .7; war -= 1; notes.push(['warn', 'Regu kelelahan, kinerja menurun']); }
 const resp = Math.min(op.t1, hp ? hp.t1 : Infinity) - a.t;
 if (resp <= 20) { war += 1.5; S.st.fast++; notes.push(['ok', `Respons cepat: tiba ${Math.round(resp)} menit setelah aduan`]); }
 if (a.esc) { war -= 1; notes.push(['warn', 'Aduan sempat viral karena terlambat ditangani']); }
 if (fx.g && fx.g[T.g]) tib *= fx.g[T.g];
 if (fx.war && war > 0) war *= fx.war;
 if (diff > 0) { opdAdj('kelurahan', -1.5); opdAdj('kecamatan', -1); }
 if (T.rec === undefined && !stuck) S.hist[a.key] = Math.min(Math.max(S.hist[a.key] || 0, ch) + 1, L.length - 1);
 if (op.suap === 'terima') { war -= 5; S.pungli = (S.pungli || 0) + 1; addEtik(2, `menerima suap ${rp(op.suapAmt)} saat penertiban`); notes.push(['bad', `Menerima amplop ${rp(op.suapAmt)} dari pelanggar. Ini gratifikasi/pungli: melanggar kode etik Pol PP dan bisa berujung sidang Majelis Kode Etik`]); if (Math.random() < .6) { S.pend2 = S.pend2 || []; S.pend2.push({t: S.min + rnd(60, 300), kel: a.kel, amt: op.suapAmt, reg: op.regu[0]}); } }
 else if (op.suap) { war += op.suap === 'lapor' ? 3 : 2; S.st.tolak = (S.st.tolak || 0) + 1; if (op.suap === 'lapor') opdAdj('polresta', 1); notes.push(['ok', op.suap === 'lapor' ? 'Menolak suap dan mencatatnya di berita acara. Integritas terjaga, warga mengapresiasi' : 'Menolak suap dengan tegas. Integritas petugas terjaga']); }
 const anyBad = notes.some(n => n[0] === 'bad'), anyWarn = notes.some(n => n[0] === 'warn');
 const stars = (!ok || anyBad || wrongStk.length || stuck) ? 1 : anyWarn ? 2 : 3;
 S.stars = (S.stars || 0) + stars; S.st.sd = S.st.sd || [0, 0, 0]; S.st.sd[stars - 1]++; S.td.stars = (S.td.stars || 0) + stars;
 if (stars === 3) { S.streak3 = (S.streak3 || 0) + 1; S.st.best3 = Math.max(S.st.best3 || 0, S.streak3); war += 1; tib += 1; inv.forEach(k => opdAdj(k, 1)); opdAdj('kelurahan', 1); opdAdj('kecamatan', .5); notes.unshift(['ok', `<b>Penanganan sempurna ★★★</b> · ${S.streak3} kasus sempurna berturut-turut. Bonus ketertiban & kepercayaan`]); }
 else { S.streak3 = 0; if (stars === 1) { war -= 1; notes.unshift(['bad', '<b>Salah langkah ★</b> · tahapan sanksi, pendekatan, atau koordinasi belum tepat. Pelajari catatan di bawah']); } else notes.unshift(['info', '<b>Cukup baik ★★</b> · masih ada yang bisa diperbaiki']); }
 S.tib = clamp(S.tib + tib, 0, 100); S.war = clamp(S.war + war, 0, 100);
 const xp = Math.round((stars === 3 ? 40 : stars === 2 ? 20 : 5) * (fx.xp || 1));
 S.xp += xp; S.st.cases++; S.td.cases++; S.st.types[a.type] = 1;
 if (ok) { S.st.sop++; S.td.sop++; if (!/Pembongkaran|kondisi semula|Pencabutan|Penghentian tetap|paksa/.test(L[ch])) S.st.humanis++; }
 if (allStk) S.st.koord++;
 if (T.soc && /Pembinaan|rujuk/.test(L[ch])) S.st.social++;
 if (T.g === 'linmas') S.st.linmas++;
 a.sts = 'selesai'; op.ph = 'lokasi'; op.done = 1;
 S.gudang = S.gudang || []; S.binaan = S.binaan || [];
 if (/kondisi semula|angkut|Pencopotan|Pengangkutan|Penertiban|Pembongkaran/i.test(L[ch]) && T.g !== 'linmas') { const item = {pkl: 'Gerobak & lapak PKL', pklbandel: 'Gerobak & tenda PKL', coffee: 'Kursi, meja & payung coffee shop', reklame: 'Baliho & spanduk', atribut: `Bendera ${a.org || 'partai'}`, rumija: 'Material di ruang milik jalan', mirasjual: 'Minuman beralkohol tanpa izin', pangan: 'Bahan pangan tidak layak', takjil: 'Lapak pasar takjil', gazebo: 'Rangka gazebo'}[a.type] || 'Barang bukti pelanggaran'; S.gudang.push({id: S.nid++, item, owner: a.who, kel: M.kel[a.kel] ? M.kel[a.kel].n : '', day: S.day, sp: false}); notes.push(['info', `Barang diamankan ke gudang Mako: ${item}`]); }
 if (/Pembinaan|rujuk/i.test(L[ch]) && a.tier >= 0) { S.binaan.push({id: S.nid++, who: a.who, type: a.type, day: S.day}); notes.push(['info', 'Pelanggar dibawa ke Ruang Pembinaan di Mako']); }
 if (/pernyataan/.test(L[ch])) { const g2 = (S.gudang || []).find(x => x.owner === a.who && !x.sp); if (g2) g2.sp = true; }
 S.td.sk[L[ch]] = (S.td.sk[L[ch]] || 0) + 1;
 logm(`Kasus #${a.id} selesai: ${esc(L[ch])} (${'★'.repeat(stars)})`);
 dirty.side = dirty.hud = 1; checkAch();
 save();
 return {tib, war, stars, notes, xp};
}

/* ---------------- tick ---------------- */
let acc = 0;
function step(dm) {
 const prevH = Math.floor(hour()), prevDay = S.day;
 S.min += dm;
 if (S.min >= S.day * 1440) { S.day++; dayEnd(prevDay); }
 const h = hour();
 const rate = (h >= 6 && h < 22 ? 1 / 30 : 1 / 65) * (1 + (70 - S.tib) / 90);
 if (Math.random() < rate * dm) spawn();
 for (const a of S.adu) {
  if (a.sts !== 'baru') continue;
  const T = AT[a.type];
  if (!a.esc && S.min - a.t > T.sla) { a.esc = 1; a.sev++; S.war = clamp(S.war - 3, 0, 100); S.tib = clamp(S.tib - 2, 0, 100); logm(`Aduan #${a.id} viral di media sosial`); SND.play('viral'); toast('Aduan viral', `${T.n} di ${esc(aduLoc(a))} belum ditindaklanjuti`); dirty.side = 1; }
  else if (S.min - a.t > T.sla * 2) { a.sts = 'terlewat'; opdAdj('kelurahan', -1); opdAdj('kecamatan', -.5); S.war = clamp(S.war - 5, 0, 100); S.td.miss++; logm(`Aduan #${a.id} terlewat`); dirty.side = 1; }
 }
 S.adu = S.adu.filter(a => !(a.sts === 'terlewat' || (a.sts === 'selesai' && !S.ops.some(o => o.adu === a.id))));
 for (const op of [...S.ops]) {
  if (op.kind === 'keliling' && op.ph === 'jalan') kelilingScan(op);
  if ((op.ph === 'jalan' || op.ph === 'kembali') && S.min >= op.t1) {
   if (op.ph === 'jalan' && op.kind === 'keliling') { kelilingArrive(op); dirty.side = 1; continue; }
   if (op.ph === 'jalan' && op.kind === 'bantu') {
    op.ph = 'bantu'; S.regu.find(x => x.id === 'TRC').sts = 'lokasi'; op.veh.forEach(v => { S.arm.find(x => x.id === v).sts = 'lokasi'; });
    const a = S.adu.find(x => x.id === op.adu), main = S.ops.find(o => o.id === op.link);
    if (a) logm(`TRC tiba lebih dulu di Kel. ${esc(M.kel[a.kel].n)}, mengamankan lokasi`);
    if (!main || main.done) recall(op);
    dirty.side = 1; continue;
   }
   if (op.ph === 'jalan') {
    op.ph = op.kind === 'pam' ? 'pam' : op.kind === 'standby' ? 'standby' : 'tiba';
    op.regu.forEach(r => { S.regu.find(x => x.id === r).sts = op.kind === 'pam' ? 'pam' : op.kind === 'standby' ? 'standby' : 'lokasi'; });
    op.veh.forEach(v => { S.arm.find(x => x.id === v).sts = 'lokasi'; });
    if (op.kind === 'aduan') { const a = S.adu.find(x => x.id === op.adu); if (a) { a.sts = 'ditangani'; logm(`${op.regu.join('+')} tiba di Kel. ${esc(M.kel[a.kel].n)}`); SND.play('arrive'); queueField(a, op); } }
    else if (op.kind === 'standby') logm(`${op.regu.join('+')} standby di Kel. ${esc(M.kel[op.kel].n)}`);
    else logm(`Regu ${op.regu.join('+')} berjaga di ${ASSETS.find(x => x.id === op.asset).n}`);
   } else {
    if (op.toStandby != null) { op.kind = 'standby'; op.kel = op.toStandby; op.ph = 'standby'; op.adu = null; op.toStandby = null; op.ret = {kind: 'mako'}; op.regu.forEach(r => { const g = S.regu.find(x => x.id === r); g.sts = 'standby'; g.op = op.id; }); op.veh.forEach(v => { S.arm.find(x => x.id === v).sts = 'lokasi'; }); logm(`${op.regu.join('+')} kembali standby di Kel. ${esc(M.kel[op.kel].n)}`); dirty.side = dirty.hud = 1; continue; }
    op.regu.forEach(r => { const g = S.regu.find(x => x.id === r); g.sts = g.pam ? 'pos' : g.sh === curShift() || g.tmp ? 'siaga' : 'lepas'; g.op = null; });
    op.veh.forEach(v => { S.arm.find(x => x.id === v).sts = 'siaga'; });
    S.ops.splice(S.ops.indexOf(op), 1);
    logm(`${op.regu.join('+')} kembali ke ${S.regu.find(x => x.id === op.regu[0]).pam ? 'pos Pam Aset' : 'Mako'}`);
   }
   dirty.side = dirty.hud = 1;
  }
 }
 for (const h of S.ops.filter(o => o.kind === 'bantu' && o.ph === 'bantu')) { const mn = S.ops.find(o => o.id === h.link); if (!mn || mn.done || mn.ph === 'kembali') recall(h); }
 for (const g of S.regu) if (g.restUntil && S.min >= g.restUntil) { g.st = Math.min(100, g.st + (g.restGain || 20)); logm(`${g.id} selesai ${g.restKind === 'makan' ? 'makan siang' : 'ishoma'}, siap bertugas (+${g.restGain}% stamina)`); if (g.sts === 'istirahat') g.sts = g.sh === curShift() || g.tmp ? 'siaga' : 'lepas'; if (g.sts === 'standby') g.rest = 0; g.restUntil = 0; dirty.side = 1; }
 const drain = FX().drain || 1, rest = FX().rest || 1;
 for (const g of S.regu) {
  if (g.sts === 'siaga') g.st = Math.min(100, g.st + .05 * dm * rest);
  else if (g.sts === 'istirahat') g.st = Math.min(100, g.st + .3 * dm * rest);
  else if (g.sts === 'standby') g.st = g.rest ? Math.min(100, g.st + .14 * dm * rest) : Math.max(0, g.st - .03 * dm * drain);
  else if (g.sts === 'keliling') g.st = Math.max(0, g.st - .045 * dm * drain);
  else if (g.sts === 'pos') g.st = Math.min(100, g.st + .02 * dm);
  else if (g.sts !== 'lepas') g.st = Math.max(0, g.st - (g.sts === 'pam' ? .05 : .08) * dm * drain);
 }
 if (S.linmasKota && S.min > S.linmasKota) { const g = S.regu.find(x => x.id === 'LMS'); if (g && !g.op) { S.regu = S.regu.filter(x => x.id !== 'LMS'); S.linmasKota = 0; logm('Pengerahan Linmas se-kota selesai'); dirty.side = 1; } }
 if (S.satlinmas > S.min) for (const a of S.adu) if (a.sts === 'baru' && AT[a.type].g === 'linmas' && S.min - a.t > 20) { a.sts = 'selesai'; S.tib = clamp(S.tib + 3, 0, 100); S.war = clamp(S.war + 2, 0, 100); S.st.linmas++; S.st.cases++; logm(`Satlinmas Kel. ${esc(M.kel[a.kel].n)} menangani: ${AT[a.type].n}`); dirty.side = 1; }
 const nh = Math.floor(hour());
 if (nh !== prevH) hourly(nh);
 if (S.war <= 0) checkOver();
}
function hourly(h) {
 if (S.pend2 && S.pend2.length) { const due = S.pend2.filter(p => p.t <= S.min); S.pend2 = S.pend2.filter(p => p.t > S.min); for (const p of due) { S.war = clamp(S.war - 8, 0, 100); addTension(8, 'video petugas menerima amplop viral'); addEtik(1, `video Regu ${p.reg} menerima amplop ${rp(p.amt)} di Kel. ${M.kel[p.kel].n} viral`); toast('Viral!', `Video petugas ${p.reg} menerima amplop di Kel. ${esc(M.kel[p.kel].n)} beredar di media sosial`); SND.play('viral'); checkOver(); } }
 if (h >= 8 && h < 21 && !modalOpen && Math.random() < .025) setTimeout(() => S && !S.over && !modalOpen && punglIEvent(), 200);
 if (S.pend && S.pend.length) { const due = S.pend.filter(p => p.t <= S.min); S.pend = S.pend.filter(p => p.t > S.min);
  for (const p of due) { S.adu.push({id: S.nid++, type: p.type, kel: p.kel, node: p.node, key: p.key, tier: p.tier, t: S.min, sev: 2, sts: 'baru', src: 'Laporan ulang warga', who: AT[p.type].who || 'Warga', esc: 0}); logm(`Aduan berulang <b>[${esc(M.kel[p.kel].n)}]</b> ${AT[p.type].n}`); } }
 if (h === 7 || h === 15 || h === 23) applyShift();
 if (h >= 18 || h < 6) for (const A of ASSETS.filter(x => x.req === 'malam')) {
  const op = S.ops.find(o => o.id === S.guard[A.id]), pu = S.regu.find(g => g.pam === A.id && g.sts === 'pos');
  if (!(op && op.ph === 'pam') && !pu && Math.random() < (S.satlinmas > S.min ? .02 : .05)) { S.tib = clamp(S.tib - 2, 0, 100); S.war = clamp(S.war - 1, 0, 100); logm(`Aset tidak dijaga: vandalisme di ${A.n}`); toast('Pam Aset', `Vandalisme di ${A.n} yang tidak dijaga`); spawn('vandal', LMK(A.lm).kel); }
 }
 if (h === 6) {
  const all = ASSETS.filter(x => x.req === 'malam').every(A => { const op = S.ops.find(o => o.id === S.guard[A.id]); return (op && op.ph === 'pam') || S.regu.some(g => g.pam === A.id && g.sts === 'pos'); });
  if (all) { S.st.nights++; S.tib = clamp(S.tib + 3, 0, 100); logm('Semua aset Pemkot aman semalam'); checkAch(); }
 }
 if (weekday() === 'Minggu' && h === 5) toast('Car Free Day', 'Minggu 06.00–09.00. Tugaskan 2 regu ke CFD Slamet Riyadi di tab Pam Aset');
 if (weekday() === 'Minggu' && h === 9) {
  const op = S.ops.find(o => o.id === S.guard.cfd);
  if (op && op.ph === 'pam' && op.regu.length >= 2) { S.st.cfd++; S.tib = clamp(S.tib + 4, 0, 100); S.war = clamp(S.war + 4, 0, 100); toast('CFD aman', 'Car Free Day Slamet Riyadi berjalan tertib'); checkAch(); }
  else if (!op) { S.tib = clamp(S.tib - 3, 0, 100); logm('CFD tanpa pengamanan: PKL dan parkir liar menjamur'); spawn('pkl', 'Sriwedari'); spawn('parkir', 'Purwosari'); }
 }
 if (h === 7 && Math.random() < .2) spawn('banjir');
 S.tension = Math.max(0, (S.tension || 10) - 1.5); conflictCheck();
 if (h >= 8 && h <= 15 && Math.random() < .35) spawnTamu();
 checkApr();
 if (h >= 8 && h <= 13 && !['Sabtu','Minggu'].includes(weekday()) && Math.random() < .18) spawnRapat();
 if (S.rapat && S.min > S.rapat.at + 60) { S.war = clamp(S.war - 2, 0, 100); logm(`Rapat terlewat: ${S.rapat.n}`); S.rapat = null; }
 if (h % 4 === 0) save();
 dirty.hud = dirty.side = 1;
}
function dayEnd(d) {
 for (const k in S.opd) S.opd[k] += (60 - S.opd[k]) * .03;
 if (S.td.miss === 0 && S.td.cases > 0) S.st.clean++;
 if (S.td.cases >= 3 && (S.td.stars || 0) / S.td.cases < 1.5) addEtik(1, `kinerja buruk: rata-rata bintang ${((S.td.stars || 0) / S.td.cases).toFixed(1)} dari ${S.td.cases} kasus`);
 if (S.td.miss >= 4) addEtik(1, `kinerja buruk: ${S.td.miss} aduan terlewat dalam sehari`);
 if ((S.day - 1) % 30 === 0) { const add = 45000000 * (FX().budget || 1); S.ang += add; toast('Anggaran bulanan', `${rp(add)} masuk ke kas operasional`); }
 const r = {...S.td, day: d, tib1: S.tib, war1: S.war};
 S.td = {cases: 0, miss: 0, cost: 0, tib: S.tib, war: S.war, sop: 0, sk: {}, stars: 0};
 checkAch(); save(); report(r);
}
const APR = [
 ['sekda', 'Sekretaris Daerah', 'Koordinasi & tata kelola anggaran yang tertib', s => (s.st.rapat || 0) >= 3 && s.st.cases >= 10 && s.ang > 30000000, 5000000],
 ['wawali', 'Wakil Wali Kota', 'Penanganan sosial yang humanis & kepedulian pada warga', s => s.st.social >= 5 && s.war >= 80, 10000000],
 ['walikota', 'Wali Kota Surakarta', 'Kota tertib, warga percaya, konflik diselesaikan tanpa kekerasan', s => s.tib >= 85 && s.war >= 85 && s.day >= 4 && (s.st.konflik || 0) >= 2, 20000000]];
function checkApr() {
 S.apr = S.apr || {};
 for (const [k, who, why, f, bonus] of APR) if (!S.apr[k] && f(S)) {
  S.apr[k] = S.day; S.ang += bonus; S.xp += 150; SND.play('achieve');
  logm(`Surat apresiasi dari <b>${who}</b>`);
  const show = () => modal(`<div class="letter"><div class="lh"><img src="assets/logo.png" alt=""><div><b>PEMERINTAH KOTA SURAKARTA</b><br><span>${who.toUpperCase()}</span></div></div>
   <h2 style="text-align:center;margin:12px 0 4px">PIAGAM APRESIASI</h2><p style="text-align:center">Diberikan kepada</p><h3 style="text-align:center;font-size:26px">${esc(S.name)}</h3><p style="text-align:center">${ROLES.find(r => r.k === S.role).n}, Satpol PP Kota Surakarta</p>
   <p style="text-align:center">atas ${why.toLowerCase()} pada hari ke-${S.day} bertugas.</p><p style="text-align:center"><b>Bonus anggaran operasional ${rp(bonus)}</b></p><div class="ttd">${who}<br><br><i>(tanda tangan)</i></div></div>
   <div class="tbtn"><button class="btn pri" id="ok">Terima kasih</button></div>`, m => m.querySelector('#ok').onclick = closeModal);
  if (modalOpen) setTimeout(show, 6000); else show();
  break;
 }
}
function checkOver() {
 if (S.over || S.war > 0) return;
 gameOver('Kepercayaan warga habis', 'Warga tidak lagi percaya pada kinerja Satpol PP. Wali Kota memanggil Anda untuk evaluasi.', 'tangani aduan sebelum viral, pilih pendekatan dan sanksi sesuai tahapan, libatkan dinas yang tepat, dan jaga integritas.');
}
function checkAch() {
 for (const [k, n, d, f] of ACH) if (!S.ach[k] && f(S)) { S.ach[k] = S.day; toast('Achievement terbuka', `${n} · ${d}`); SND.play('achieve'); logm(`Achievement: <b>${n}</b>`); S.xp += 50; }
 dirty.side = 1;
}

/* ---------------- map ---------------- */
const svg = $('#map');
let vb = null;
function drawMap() {
 vb = vb || {x: 0, y: 0, w: M.w, h: M.h};
 let s = `<defs><filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="1.5" stdDeviation="1.5" flood-color="#000" flood-opacity=".6"/></filter></defs>`;
 s += '<g style="pointer-events:none">';
 for (const n of M.nb) s += `<path d="${n.d}" fill="#1a2058" stroke="#2c3477" stroke-width="1"/>`;
 for (const n of M.nb) if (n.c[0] > 10 && n.c[0] < M.w - 10 && n.c[1] > 10 && n.c[1] < M.h - 10) s += `<text class="nlbl" x="${n.c[0]}" y="${n.c[1]}">${esc(n.n)} · ${n.kab}</text>`;
 s += `<text class="nlbl" x="${M.w * .5}" y="${M.h - 4}" style="font-size:9px">↓ ke Klaten</text></g>`;
 s += `<path d="${M.city}" fill="#1b2266" transform="translate(0 4)" opacity=".8"/><g id="gk">`;
 for (const k of M.kel) s += `<path class="kel" data-id="${k.id}" d="${k.d}" fill="${KCOL[k.k]}"/>`;
 s += `</g><path d="${M.riva}" fill="#3a7bd5"/><path d="${M.rivl}" stroke="#3a7bd5" stroke-width="2.2" fill="none" opacity=".9"/>`;
 s += `<g fill="none" stroke-linecap="round" stroke-linejoin="round" style="pointer-events:none"><path d="${M.r3}" stroke="#fff" stroke-opacity=".18" stroke-width=".6"/><path d="${M.r2}" stroke="#fff" stroke-opacity=".32" stroke-width=".8"/>`;
 s += `<path d="${M.r1}" stroke="#20233f" stroke-width="4"/><path d="${M.r1}" stroke="#f4f1e6" stroke-width="2.4"/><path d="${M.r0}" stroke="#20233f" stroke-width="5.4"/><path d="${M.r0}" stroke="#ffd34d" stroke-width="3.6"/>`;
 s += `<path d="${M.rail}" stroke="#151515" stroke-width="2.4"/><path d="${M.rail}" stroke="#ddd" stroke-width="1.2" stroke-dasharray="4 4"/></g>`;
 s += `<path d="${M.city}" fill="none" stroke="#ffcc00" stroke-width="2.2" opacity=".9" style="pointer-events:none"/>`;
 const kc = {}; for (const k of M.kel) { (kc[k.k] = kc[k.k] || []).push(k.c); }
 s += '<g style="pointer-events:none">';
 for (const [n, arr] of Object.entries(kc)) { const x = arr.reduce((a, c) => a + c[0], 0) / arr.length, y = arr.reduce((a, c) => a + c[1], 0) / arr.length; s += `<text class="klbl" x="${x}" y="${y}">${n.toUpperCase()}</text>`; }
 for (const k of M.kel) s += `<text class="lbl" x="${k.c[0]}" y="${k.c[1]}">${esc(k.n)}</text>`;
 s += '</g><g class="lm" style="pointer-events:none">';
 for (const l of M.lm) { if (/CFD/.test(l.n)) continue; if (l.n === 'Balaikota Surakarta' && false) continue; s += lmIcon(l.n, l.x, l.y) + `<text x="${l.x}" y="${l.y + 12}">${esc(l.n)}</text>`; }
 s += `<image href="assets/mako.png" x="${M.mako.x - 24}" y="${M.mako.y - 17}" width="48" height="27" filter="url(#sh)"/><text x="${M.mako.x}" y="${M.mako.y + 19}" style="fill:#fff;font-size:9px">MAKO SATPOL PP</text>`;
 s += '</g><g id="groute"></g><g id="gasset"></g><g id="gpin"></g><g id="gunit"></g>';
 svg.innerHTML = s; setVB();
}
function lmIcon(n, x, y) {
 const g = b => `<g transform="translate(${x} ${y})" filter="url(#sh)">${b}</g>`;
 const joglo = (c, w) => `<path d="M${-w} 0L${-w * .6} -6L${-w * .25} -11H${w * .25}L${w * .6} -6L${w} 0Z" fill="${c}" stroke="#1a1208" stroke-width=".6"/><rect x="${-w * .7}" y="0" width="${w * 1.4}" height="4" fill="#f3ead2"/>`;
 if (n === 'Pasar Gede') return `<image href="assets/tugu.png" x="${x - 8}" y="${y - 20}" width="16" height="19"/>`;
 if (n === 'Balaikota Surakarta') return g(joglo('#8a4b2a', 11));
 if (n === 'Keraton Kasunanan') return g(`<rect x="-12" y="-3" width="24" height="7" fill="#f3ead2"/><path d="M-9 -3L-5 -10H5L9 -3Z" fill="#2f6fa8"/><rect x="-2" y="-1" width="4" height="5" fill="#2f6fa8"/>`);
 if (n === 'Pura Mangkunegaran') return g(joglo('#3f7a4a', 10));
 if (n === 'Stadion Manahan') return g(`<ellipse rx="13" ry="8" fill="#c0503a" stroke="#fff" stroke-width=".8"/><ellipse rx="9" ry="5" fill="#4fa34a"/><line x1="0" y1="-5" x2="0" y2="5" stroke="#fff" stroke-width=".6"/>`);
 if (n === 'Stasiun Solo Balapan') return g(`<rect x="-10" y="-6" width="20" height="9" rx="2" fill="#e8e2d0"/><path d="M-12 -6H12L9 -10H-9Z" fill="#b0492f"/><rect x="-6" y="-3" width="3" height="4" fill="#3b4a7a"/><rect x="3" y="-3" width="3" height="4" fill="#3b4a7a"/>`);
 if (n === 'Terminal Tirtonadi') return g(`<rect x="-10" y="-6" width="20" height="10" rx="2" fill="#2f86c8"/><rect x="-8" y="-4" width="16" height="4" fill="#cfe6ff"/><circle cx="-5" cy="5" r="2" fill="#111"/><circle cx="5" cy="5" r="2" fill="#111"/>`);
 if (n === 'Benteng Vastenburg') return g(`<path d="M-10 -6L-6 -10L6 -10L10 -6L10 5L-10 5Z" fill="#9a5a3a" stroke="#f3d7a0" stroke-width=".8"/><rect x="-3" y="0" width="6" height="5" fill="#3a2010"/>`);
 if (n === 'Kampus UNS') return g(`<rect x="-11" y="-7" width="22" height="11" fill="#2a5aa8"/><rect x="-9" y="-5" width="18" height="2" fill="#ffd34d"/><rect x="-9" y="-1" width="18" height="2" fill="#cfe0ff"/>`);
 if (n === 'Taman Jurug' || n === 'Taman Balekambang' || n === 'Taman Sriwedari') return g(`<circle cx="-4" cy="-3" r="5" fill="#2f8a3a"/><circle cx="4" cy="-4" r="6" fill="#3ea54a"/><rect x="-1" y="0" width="2" height="5" fill="#6b4a2a"/>`);
 if (n === 'Masjid Raya Sheikh Zayed') return g(`<rect x="-11" y="-4" width="22" height="8" fill="#f4f1e8"/><path d="M-6 -4A6 6 0 0 1 6 -4Z" fill="#f4f1e8" stroke="#c9b37a" stroke-width=".6"/><rect x="-13" y="-12" width="2" height="16" fill="#f4f1e8"/><rect x="11" y="-12" width="2" height="16" fill="#f4f1e8"/><circle cx="0" cy="-10.5" r="1" fill="#d4af37"/>`);
 if (n === 'Koridor Ngarsopuro-Gatsu') return g(`<rect x="-10" y="-9" width="3" height="13" fill="#2f5d3a"/><rect x="7" y="-9" width="3" height="13" fill="#2f5d3a"/><rect x="-11" y="-11" width="22" height="4" rx="1" fill="#2f5d3a"/><circle cx="-8.5" cy="-13" r="2" fill="#ffe08a"/><circle cx="8.5" cy="-13" r="2" fill="#ffe08a"/>`);
 if (n === 'Ndalem Ngesus') return g(joglo('#6a4a2a', 9));
 if (n === 'Monumen Pers') return g(`<rect x="-7" y="-6" width="14" height="10" fill="#e9e2cf"/><path d="M-9 -6L0 -12L9 -6Z" fill="#5a6a7a"/><rect x="-3" y="-2" width="6" height="6" fill="#4a3a2a"/>`);
 if (n === 'Rumah Presiden RI ke-7') return g(`<rect x="-8" y="-4" width="16" height="9" fill="#f3efe6"/><path d="M-10 -4L0 -11L10 -4Z" fill="#7a3b2a"/><rect x="-2" y="0" width="4" height="5" fill="#5a3a20"/>`);
 if (n === 'Loji Gandrung') return g(`<rect x="-10" y="-5" width="20" height="9" fill="#f5f1e6"/><path d="M-11 -5L0 -11L11 -5Z" fill="#7a3b2a"/><rect x="-6" y="-2" width="2" height="6" fill="#ccc"/><rect x="4" y="-2" width="2" height="6" fill="#ccc"/>`);
 return `<circle cx="${x}" cy="${y}" r="3" fill="#ffe78a" stroke="#060824" stroke-width="1"/>`;
}
function setVB() { svg.setAttribute('viewBox', `${vb.x} ${vb.y} ${vb.w} ${vb.h}`); }
function zoomAt(f, cx, cy) { const nw = clamp(vb.w * f, 160, M.w * 1.2), k = nw / vb.w; vb.x = cx - (cx - vb.x) * k; vb.y = cy - (cy - vb.y) * k; vb.w = nw; vb.h = nw * M.h / M.w; setVB(); }
function svgPt(e) { const r = svg.getBoundingClientRect(), sc = Math.max(vb.w / r.width, vb.h / r.height), ox = (r.width * sc - vb.w) / 2, oy = (r.height * sc - vb.h) / 2; return {x: vb.x + (e.clientX - r.left) * sc - ox, y: vb.y + (e.clientY - r.top) * sc - oy}; }
svg.addEventListener('wheel', e => { e.preventDefault(); const p = svgPt(e); zoomAt(e.deltaY > 0 ? 1.15 : 1 / 1.15, p.x, p.y); }, {passive: false});
let drag = null, moved = 0;
const PTR = new Map(); let pinch = null;
svg.addEventListener('pointerdown', e => { PTR.set(e.pointerId, {x: e.clientX, y: e.clientY}); if (PTR.size === 2) { const [p1, p2] = [...PTR.values()]; pinch = {d: Math.hypot(p1.x - p2.x, p1.y - p2.y), w: vb.w}; drag = null; return; } drag = {x: e.clientX, y: e.clientY, vx: vb.x, vy: vb.y}; moved = 0; });
svg.addEventListener('pointermove', e => { if (!PTR.has(e.pointerId)) return; PTR.set(e.pointerId, {x: e.clientX, y: e.clientY}); if (pinch && PTR.size === 2) { const [p1, p2] = [...PTR.values()], d = Math.hypot(p1.x - p2.x, p1.y - p2.y); const c = svgPt({clientX: (p1.x + p2.x) / 2, clientY: (p1.y + p2.y) / 2}); zoomAt(pinch.w * pinch.d / d / vb.w, c.x, c.y); moved = 1; } });
const endPtr = e => { PTR.delete(e.pointerId); if (PTR.size < 2) pinch = null; };
svg.addEventListener('pointerup', endPtr); svg.addEventListener('pointercancel', endPtr);
window.addEventListener('pointermove', e => {
 if (drag) { const r = svg.getBoundingClientRect(), sc = Math.max(vb.w / r.width, vb.h / r.height), dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 5) moved = 1; if (moved) { vb.x = drag.vx - dx * sc; vb.y = drag.vy - dy * sc; setVB(); } }
 const t = e.target, tip = $('#tip');
 if (t.classList && t.classList.contains('kel') && !drag) { const k = M.kel[t.dataset.id], r = $('#mapw').getBoundingClientRect(); tip.style.display = 'block'; tip.style.left = (e.clientX - r.left + 12) + 'px'; tip.style.top = (e.clientY - r.top + 12) + 'px'; tip.textContent = `Kel. ${k.n} · Kec. ${k.k}`; }
 else tip.style.display = 'none';
});
window.addEventListener('pointerup', () => { drag = null; });
$('#zin').onclick = () => zoomAt(1 / 1.3, vb.x + vb.w / 2, vb.y + vb.h / 2);
$('#zout').onclick = () => zoomAt(1.3, vb.x + vb.w / 2, vb.y + vb.h / 2);
$('#zfit').onclick = () => { vb = {x: 0, y: 0, w: M.w, h: M.h}; setVB(); };
svg.addEventListener('click', e => {
 if (moved) return;
 const p = e.target.closest('[data-adu]'); if (p) { openAdu(S.adu.find(x => x.id === +p.dataset.adu)); return; }
 if (e.target.closest('[data-op]')) { tab = 'regu'; dirty.side = 1; }
});
function drawDyn(now) {
 const s = 1.7 * vb.w / M.w;
 let h = '';
 for (const a of S.adu) {
  if (a.sts === 'selesai') continue;
  const T = AT[a.type], p = aduPos(a), pulse = (now / 900) % 1, col = a.out ? '#8a90b8' : a.esc ? '#ff3b3b' : T.col;
  h += `<g data-adu="${a.id}" transform="translate(${p.x} ${p.y}) scale(${s})" style="cursor:pointer">`;
  if (a.sts === 'baru') h += `<circle r="${6 + 10 * pulse}" fill="none" stroke="${col}" stroke-width="1.2" opacity="${1 - pulse}"/>`;
  if (a.sts === 'ditangani') h += `<circle r="12" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="3 2"/>`;
  h += `<path d="M0 0L-5 -9A7 7 0 1 1 5 -9Z" fill="${col}" stroke="#fff" stroke-width="1.1"/><text y="-11.5" text-anchor="middle" style="font:800 5.2px 'Barlow Condensed',sans-serif;fill:#fff">${a.out ? 'LUAR' : T.c}</text>`;
  if (T.khusus || T.g === 'pam') h += `<circle r="15" fill="none" stroke="#ffd700" stroke-width="1.4"/>`;
  if (a.out) h += `<text y="9" text-anchor="middle" style="font:700 5px Barlow,sans-serif;fill:#dfe3ff;paint-order:stroke;stroke:#070a2a;stroke-width:1.5px">${a.out.desa} · ${a.out.kab}</text>`;
  if (a.sts === 'didisposisi') h += `<circle cx="6" cy="-15" r="3.2" fill="#3ec46d" stroke="#fff" stroke-width=".8"/>`;
  h += '</g>';
 }
 $('#gpin').innerHTML = h;
 let u = '', rt = '', cov = '';
 const car = (col, blink, motor) => motor
  ? `<g><rect x="-9" y="-2.2" width="18" height="4.4" rx="2" fill="#222"/><circle cx="-7" cy="0" r="3" fill="#111"/><circle cx="7" cy="0" r="3" fill="#111"/><rect x="-4" y="-3.2" width="8" height="6.4" rx="2" fill="#0b6b3a" stroke="#fff" stroke-width=".7"/><circle cx="1" cy="0" r="2" fill="#f2d4a0"/></g>`
  : `<g><rect x="-12" y="-6.5" width="24" height="13" rx="4" fill="${col}" stroke="#fff" stroke-width="1.1"/><rect x="2.5" y="-5" width="6" height="10" rx="1.5" fill="#9fd0ff"/><rect x="-10" y="-5" width="4" height="10" rx="1.2" fill="#9fd0ff" opacity=".7"/><rect x="-3" y="-4.5" width="3" height="4" rx="1" fill="${blink ? '#ff2a2a' : '#5a1010'}"/><rect x="-3" y=".5" width="3" height="4" rx="1" fill="${blink ? '#1a2a5a' : '#3b7bff'}"/><rect x="11" y="-5" width="1.6" height="3" fill="#fff6b0"/><rect x="11" y="2" width="1.6" height="3" fill="#fff6b0"/></g>`;
 const trail = (x, y, bl) => `<g transform="translate(${x} ${y})"><ellipse rx="8.5" ry="3" fill="#000" opacity=".28" transform="translate(1 1.5)"/><rect x="3.4" y="-1.1" width="5" height="2.2" rx="1.1" fill="#111"/><rect x="-8.4" y="-1.3" width="5.4" height="2.6" rx="1.2" fill="#111"/><path d="M-5 -1.6L4.5 -2.2L7 0L4.5 2.2L-5 1.6Z" fill="#f26a1b" stroke="#fff" stroke-width=".55"/><rect x="4.6" y="-3.2" width="1" height="6.4" rx=".5" fill="#333"/><circle cx="-.6" cy="0" r="2.5" fill="#0b6b3a" stroke="#fff" stroke-width=".5"/><circle cx=".9" cy="0" r="1.7" fill="#ffcc00" stroke="#222" stroke-width=".35"/><circle cx="8" cy="0" r=".9" fill="#fff6b0"/><circle cx="-5.6" cy="0" r=".9" fill="${bl ? '#ff2a2a' : '#5a1010'}"/></g>`;
 for (const op of S.ops) {
  const p = curPos(op), blink = Math.floor(now / 180) % 2, moving = op.ph === 'jalan' || op.ph === 'kembali';
  const g0 = S.regu.find(x => x.id === op.regu[0]) || {}, motor = op.veh.length && op.veh.every(v => (S.arm.find(x => x.id === v) || {}).t === 'trail'), foot = !op.veh.length;
  const nTrail = op.veh.filter(v => (S.arm.find(x => x.id === v) || {}).t === 'trail').length;
  const col = op.kind === 'keliling' ? '#1f6fd6' : op.kind === 'bantu' || g0.id === 'TRC' ? '#e8590c' : op.kind === 'pam' ? '#6a2dbc' : g0.pam ? '#7a3cc8' : op.kind === 'standby' ? '#0f8a80' : '#0d0d8c';
  if (op.kind === 'standby' && op.ph === 'standby') { const q = M.gn[op.node], pr = (now / 1400) % 1; cov += `<circle cx="${q[0]}" cy="${q[1]}" r="75" fill="#2ec4b6" opacity="${g0.rest ? .05 : .1}" stroke="#2ec4b6" stroke-width="${1.2 * s}" stroke-dasharray="${5 * s} ${4 * s}"/>${g0.rest ? '' : `<circle cx="${q[0]}" cy="${q[1]}" r="${20 + 55 * pr}" fill="none" stroke="#2ec4b6" stroke-width="${1.2 * s}" opacity="${.7 * (1 - pr)}"/>`}`; }
  if (moving) {
   const rest = [[p.x, p.y], ...op.path.slice(p.i)], pts = rest.map(q => q.join(',')).join(' '), rc = op.kind === 'keliling' && !op.tgt ? '#4fb0ff' : op.kind === 'bantu' ? '#ff8a3d' : op.ph === 'jalan' ? '#ffcc00' : '#8fd3ff';
   rt += `<polyline points="${pts}" fill="none" stroke="#000" stroke-opacity=".45" stroke-width="${4.4 * s}" stroke-linecap="round" stroke-linejoin="round"/><polyline points="${pts}" fill="none" stroke="${rc}" stroke-width="${2.4 * s}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${6 * s} ${5 * s}" stroke-dashoffset="${-((now / 45) % 11) * s}"/>`;
   const end = rest[rest.length - 1]; rt += `<circle cx="${end[0]}" cy="${end[1]}" r="${5 * s}" fill="none" stroke="${rc}" stroke-width="${1.6 * s}"/>`;
  }
  let ang = 0;
  if (moving && op.path.length > 1) { const i = Math.max(1, Math.min(op.path.length - 1, p.i)); const a0 = op.path[i - 1], a1 = op.path[i]; ang = Math.atan2(a1[1] - a0[1], a1[0] - a0[0]) * 180 / Math.PI; }
  const pulse = (now / 700) % 1, k = s * 1.25;
  u += `<g data-op="${op.id}" transform="translate(${p.x} ${p.y})" style="cursor:pointer">`;
  if (moving) u += `<circle r="${(14 + 10 * pulse) * k}" fill="${col}" opacity="${.35 * (1 - pulse)}"/><circle r="${12 * k}" fill="none" stroke="${blink ? '#ff3b3b' : '#3b7bff'}" stroke-width="${1.4 * k}" opacity=".85"/>`;
  if (motor) { const n = Math.max(1, Math.min(4, nTrail)), wob = moving ? Math.sin(now / 90) * .6 : 0;
   u += `<g transform="scale(${k}) rotate(${ang})">`;
   for (let i = 0; i < n; i++) { const ox = -i * 11, oy = (i % 2 ? 4.5 : -4.5) * (i ? 1 : 0);
    if (moving) for (let d = 1; d <= 2; d++) u += `<circle cx="${ox - 9 - d * 3 - ((now / 60 + i * 7) % 3)}" cy="${oy + (d % 2 ? 1 : -1)}" r="${1.2 + d * .6}" fill="#c9b48a" opacity="${.5 - d * .18}"/>`;
    u += trail(ox, oy + wob * (i % 2 ? -1 : 1), moving && (Math.floor(now / 160) + i) % 2); }
   u += '</g>';
  } else u += `<g transform="scale(${k}) rotate(${ang})">${foot ? `<circle r="5" fill="${col}" stroke="#fff" stroke-width="1.2"/>` : car(col, moving && blink, motor)}</g>`;
  const lbl = op.kind === 'keliling' ? (op.regu[0] === 'TRC' ? 'TRC' : op.regu[0]) + (op.tgt ? ` → aduan Kel. ${(M.kel[(S.adu.find(x => x.id === op.tgt) || {}).kel] || {}).n || ''}` : op.ph === 'singgah' ? ' · menunggu petunjuk' : ` · keliling ${op.area || 'kota'}`) : op.kind === 'bantu' ? 'TRC' + (moving ? ` → ${op.ph === 'kembali' ? 'pulang' : 'lokasi'} · ${Math.max(0, Math.ceil(op.t1 - tNow()))}′` : ' · amankan lokasi') : op.regu.join('+') + (moving ? ` → ${op.ph === 'kembali' ? (op.toStandby != null ? 'standby' : g0.pam ? 'pos' : 'Mako') : op.kind === 'standby' ? 'Kel. ' + M.kel[op.kel].n : op.kind === 'pam' ? 'aset' : 'Kel. ' + ((M.kel[(S.adu.find(x => x.id === op.adu) || {}).kel] || {}).n || '')} · ${Math.max(0, Math.ceil(op.t1 - tNow()))}′` : op.ph === 'standby' ? (g0.rest ? ' · istirahat' : ' · standby') : '');
  u += `<g transform="translate(0 ${-16 * k}) scale(${k})"><rect x="${-lbl.length * 1.75 - 3}" y="-6" width="${lbl.length * 3.5 + 6}" height="9" rx="3" fill="#0b0f3a" opacity=".88" stroke="${col === '#0d0d8c' ? '#ffcc00' : col}" stroke-width=".6"/>${op.kind === 'keliling' && op.ph === 'singgah' ? `<circle cx="${lbl.length * 1.75 + 6}" cy="-1.5" r="3.5" fill="${blink ? '#ffcc00' : '#ff8a00'}"/><text x="${lbl.length * 1.75 + 6}" y=".3" text-anchor="middle" style="font:900 5px sans-serif;fill:#111">!</text>` : ''}<text y="1.2" text-anchor="middle" style="font:800 5.6px 'Barlow Condensed',sans-serif;fill:#fff">${esc(lbl)}</text></g></g>`;
 }
 // personil Pam Aset di pos
 for (const g of S.regu.filter(x => x.pam && x.sts === 'pos')) { const q = M.gn[assetNode(g.pam)], k = s * 1.1; cov += `<circle cx="${q[0]}" cy="${q[1]}" r="55" fill="#b06ee6" opacity=".07" stroke="#b06ee6" stroke-width="${s}" stroke-dasharray="${3 * s} ${3 * s}"/>`; u += `<g transform="translate(${q[0]} ${q[1]}) scale(${k})"><path d="M0 -8L7 -5V0C7 4 3.5 7 0 8C-3.5 7 -7 4 -7 0V-5Z" fill="#7a3cc8" stroke="#fff" stroke-width="1"/><text y="2" text-anchor="middle" style="font:800 4.6px 'Barlow Condensed',sans-serif;fill:#fff">PAM</text></g>`; }
 $('#groute').innerHTML = cov + rt; $('#gunit').innerHTML = u;
 let g = '';
 for (const A of ASSETS) {
  if (A.req !== 'cfd') { const pu = S.regu.find(x => x.pam === A.id); if (pu && pu.sts === 'pos') continue; const L = LMK(A.lm); if (isNight()) g += `<g transform="translate(${L.x + 9} ${L.y - 6}) scale(${s})"><path d="M0 -6L5 -4V0C5 3 2.5 5 0 6C-2.5 5 -5 3 -5 0V-4Z" fill="#e8403a" stroke="#fff" stroke-width=".8"/></g>`; continue; }
  if (!(weekday() === 'Minggu' && hour() < 10) && !S.guard.cfd) continue;
  const L = LMK(A.lm), op = S.ops.find(o => o.id === S.guard[A.id]), ok = op && op.ph === 'pam';
  g += `<g transform="translate(${L.x} ${L.y - 6}) scale(${s})"><path d="M0 -6L5 -4V0C5 3 2.5 5 0 6C-2.5 5 -5 3 -5 0V-4Z" fill="${ok ? '#3ec46d' : '#e8403a'}" stroke="#fff" stroke-width=".8"/></g>`;
 }
 $('#gasset').innerHTML = g;
}

/* ---------------- HUD & side ---------------- */
let tab = 'aduan';
const meter = (n, v, col) => `<div class="meter"><div class="l"><span>${n}</span><b style="color:#fff">${Math.round(v)}%</b></div><div class="b"><i style="width:${v}%;background:${col}"></i></div></div>`;
function drawHud() {
 const R = ROLES.find(r => r.k === S.role), av = S.arm.filter(v => v.sts === 'siaga').length, lvl = 1 + Math.floor(S.xp / 200);
 $('#hud').innerHTML = `<button class="me" id="bRole" title="Ganti jabatan / karakter" style="background:none;border:0;padding:0;text-align:left">${bust(R.b)}<div><div class="nm">${esc(S.name)} <span style="font-size:11px;color:#a8afd8">✎ ganti</span></div><div class="rl">${R.n} · Level ${lvl}</div></div></button>
 ${meter('Ketertiban kota', S.tib, '#4f9dff')}${meter('Kepercayaan warga', S.war, '#3ec46d')}${meter('Ketegangan', S.tension || 10, '#ff5a5a')}<button id="bOpdH" title="Kepercayaan OPD" style="background:none;border:0;padding:0;text-align:left;color:inherit">${meter('Kepercayaan OPD', opdAvg(), '#ffb000')}</button>
 <div class="kv">Bintang<b style="color:#ffcc00">★ ${S.stars || 0}</b></div><div class="kv">Anggaran<b style="color:${S.ang < 5e6 ? '#ff6b6b' : '#fff'}">${rp(S.ang)}</b></div>
 <div class="kv">Personil dinas<b>${persOnDuty()} <span style="font-size:13px;color:#a8afd8">/ 200</span></b></div>
 <div class="kv">Armada siaga<b>${av} / ${S.arm.length}</b></div>
 <div class="clock"><div class="t"><span class="sm">Hari ke-${S.day} · ${weekday()} · ${SHIFT[curShift()].n}</span><b>${tstr(S.min)}</b></div>
 ${SKILL[S.role] ? `<button class="spd" id="bSkill" style="width:auto;padding:0 10px;font-size:13px;background:#3ec46d;color:#062012">★ ${SKILL[S.role].n}</button>` : ''}<button class="spd" id="bOff" style="width:auto;padding:0 10px;font-size:13px;background:#ffcc00;color:#14123a">Kantor Mako${(S.tamuQ || []).length ? ` (${S.tamuQ.length})` : ''}</button><button class="spd" id="bSnd" aria-label="Suara" style="width:auto;padding:0 10px;font-size:13px">${SND.on ? 'Suara ✓' : 'Suara ✕'}</button>${[0, 1, 2, 4].map(v => `<button class="spd ${S.spd === v ? 'on' : ''}" data-spd="${v}" aria-label="Kecepatan ${v}">${v === 0 ? '❚❚' : v + '×'}</button>`).join('')}</div>`;
 $('#bRole').onclick = roleModal; $('#bOpdH').onclick = opdModal; $('#bSnd').onclick = () => { SND.toggle(); dirty.hud = 1; }; $('#bOff').onclick = openOffice; if ($('#bSkill')) $('#bSkill').onclick = skillModal;
 $('#hud').querySelectorAll('[data-spd]').forEach(b => b.onclick = () => { S.spd = +b.dataset.spd; dirty.hud = 1; });
 document.body.classList.toggle('night', isNight());
}
const drawFeed = () => { $('#feed').innerHTML = S.log.slice(-5).map(l => `<div>${l}</div>`).join(''); };
const STS = {keliling:['Patroli keliling','#4fb0ff'], standby:['Standby wilayah','#2ec4b6'], pos:['Di pos Pam Aset','#b06ee6'], siaga:['Siaga di Mako','#3ec46d'], jalan:['Menuju lokasi','#ffcc00'], lokasi:['Di lokasi','#f0922f'], kembali:['Kembali ke Mako','#8fd3ff'], pam:['Pam Aset','#b06ee6'], istirahat:['Istirahat','#8a90b8'], lepas:['Lepas dinas','#4a4f78']};
function drawSide() {
 const open = S.adu.filter(a => a.sts === 'baru').length + (S.rapat ? 1 : 0);
 $('#tabs').innerHTML = [['aduan','Aduan',open],['regu','Regu'],['armada','Armada'],['pam','Pam Aset'],['capaian','Capaian']].map(([k, n, c]) => `<button data-tab="${k}" class="${tab === k ? 'on' : ''}">${n}${c ? `<span class="cnt">${c}</span>` : ''}</button>`).join('');
 $('#tabs').querySelectorAll('button').forEach(b => b.onclick = () => { tab = b.dataset.tab; dirty.side = 1; });
 let h = '';
 if (tab === 'aduan') {
  const list = S.adu.filter(a => a.sts !== 'selesai').sort((a, b) => (a.sts === 'baru' ? 0 : 1) - (b.sts === 'baru' ? 0 : 1) || b.esc - a.esc || a.t - b.t);
  if (S.rapat) h += `<div class="card click" id="cRapat" style="border-color:#8fd3ff"><div class="row"><div class="cat" style="background:#2a5aa8">RPT</div><div style="flex:1"><b>Undangan: ${S.rapat.n}</b><div class="sm">${S.rapat.from} · pukul ${tstr(S.rapat.at)}</div></div></div><span class="tag" style="background:#8fd3ff;color:#111;justify-self:start">PERLU TINDAK LANJUT</span></div>`;
  if (!list.length && !S.rapat) h = '<div class="empty">Belum ada aduan. Kota sedang tenang.</div>';
  for (const a of list) {
   const T = AT[a.type], left = T.sla * (a.esc ? 2 : 1) - (S.min - a.t);
   const st = {baru: a.esc ? ['VIRAL', '#ff3b3b'] : ['BARU', '#ffcc00'], didisposisi: ['MENUJU LOKASI', '#3ec46d'], ditangani: ['PERLU KEPUTUSAN', '#f0922f']}[a.sts];
   h += `<div class="card click" data-adu="${a.id}"><div class="row"><div class="cat" style="background:${a.out ? '#5a6090' : T.col}">${a.out ? 'LUAR' : T.c}</div><div style="flex:1"><b>${T.khusus ? '★ ' : ''}${T.n}</b><div class="sm">${esc(aduLoc(a))} · ${a.src} · ${tstr(a.t)}</div>${a.tier >= 0 ? `<div class="sm" style="color:${TIER[a.tier].col}">Pelanggar: ${TIER[a.tier].n}</div>` : ''}</div></div>
   <div class="row"><span class="tag" style="background:${st[1]};color:#111">${st[0]}</span>${a.sts === 'baru' ? `<span class="sm">batas ${Math.max(0, Math.round(left))} mnt</span>` : ''}</div></div>`;
  }
 } else if (tab === 'regu') {
  h += `<div class="card"><div class="row"><b>Patroli wilayah</b><label class="sm" style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="cAuto" ${S.autoSebar ? 'checked' : ''}> otomatis tiap shift</label></div><div class="sm">Shift 1: satu regu per kecamatan (P1 Laweyan, P2 Banjarsari, P3 Jebres, P4 Pasar Kliwon, P5 Serengan). Regu standby mencegah pelanggaran di sekitarnya dan lebih cepat menuju aduan.</div><div class="row" style="justify-content:flex-start;flex-wrap:wrap"><button class="btn pri" id="bSebar">Sebar regu siaga ke kecamatan</button><button class="btn" id="bKel">Semua regu keliling</button></div><div class="sm">Keliling: regu berpindah antar-kelurahan, menangani pelanggaran ringan sendiri, dan melapor lewat radio bila perlu keputusan Anda.</div></div>`;
  for (const [si, SH] of SHIFT.entries()) {
   h += `<div class="sm" style="padding:2px 4px;color:${si === curShift() ? '#ffcc00' : ''}">${SH.n} · ${String(SH.a).padStart(2, '0')}.00–${String(SH.b % 24).padStart(2, '0')}.00${si === curShift() ? ' · sedang bertugas' : ''}</div>`;
   for (const g of S.regu.filter(x => x.sh === si)) {
    const [sn, sc] = STS[g.sts] || ['-', '#555'], op = S.ops.find(o => o.id === g.op);
    h += `<div class="card" style="${g.sts === 'lepas' ? 'opacity:.55' : ''}"><div class="row"><div style="display:flex;gap:8px;align-items:center">${g.id === 'TRC' ? '<img src="assets/trc.png" alt="" width="40" height="37">' : bust(g.b, 40)}<div><b>${g.id === 'TRC' ? 'Tim TRC Sapujagat' : 'Regu ' + g.id}</b><div class="sm">Danru ${g.danru} · ${g.n} personil${g.home ? ' · wilayah ' + g.home : ''}</div>${g.sts === 'keliling' && op ? `<div class="sm" style="color:#4fb0ff">Keliling ${op.area ? 'Kec. ' + op.area : 'kota'}${op.tgt ? ' · merapat ke aduan' : ' · melintas Kel. ' + esc((M.kel[op.wp] || {}).n || '')}</div>` : ''}${g.sts === 'standby' && op ? `<div class="sm" style="color:#2ec4b6">Standby di Kel. ${esc(M.kel[op.kel].n)}${g.rest ? ' · sedang istirahat di pos' : ' · patroli aktif'}</div>` : ''}</div></div><span class="tag" style="background:${sc};color:#111">${sn}</span></div>
    ${g.sts !== 'lepas' ? `<div class="row sm"><span>Stamina</span><span>${Math.round(g.st)}%</span></div><div class="bar2"><i style="width:${g.st}%;background:${g.st < 30 ? '#e8403a' : g.st < 60 ? '#ffcc00' : '#3ec46d'}"></i></div>` : ''}
    ${g.restUntil > S.min ? `<div class="sm" style="color:#8fd3ff">${g.restKind === 'makan' ? 'Makan siang' : 'Ishoma'} sampai ${tstr(g.restUntil)}</div>` : ''}<div class="row" style="justify-content:flex-start;flex-wrap:wrap">
     ${g.sts !== 'lepas' ? `<button class="btn" data-stm="${g.id}" style="border-color:#3ec46d">☕ Stamina</button>` : ''}${op && op.ph === 'tiba' ? `<button class="btn" data-dec="${op.adu}">Putuskan tindakan</button>` : ''}
     ${op && ['lokasi', 'pam', 'jalan', 'tiba', 'standby'].includes(op.ph) ? `<button class="btn" data-recall="${op.id}" data-dest="mako">Tarik ke Mako</button>` : ''}
     ${op && op.ph === 'lokasi' && op.ret && op.ret.kind === 'standby' ? `<button class="btn" data-recall="${op.id}">Kembali standby</button>` : ''}
     ${g.sts === 'keliling' ? `<button class="btn" data-sb="${g.id}">Standby di wilayah</button>` : ''}${['siaga', 'standby'].includes(g.sts) ? `<button class="btn" data-kl="${g.id}">Keliling kota</button>` : ''}${g.sts === 'standby' ? `<button class="btn" data-srest="${g.id}">${g.rest ? 'Lanjut patroli' : 'Istirahat di pos'}</button><button class="btn" data-sb="${g.id}">Pindah wilayah</button>` : ''}
     ${g.sts === 'siaga' ? `<button class="btn pri" data-sb="${g.id}">Standby di wilayah</button><button class="btn" data-rest="${g.id}">Istirahatkan</button>` : ''}${g.sts === 'istirahat' ? `<button class="btn" data-ready="${g.id}">Siagakan</button>` : ''}
    </div></div>`;
   }
  }
  h += `<div class="sm" style="padding:4px">Total personil 200 orang. Di luar regu patroli: pejabat struktural, staf, dan cadangan.</div>`;
 } else if (tab === 'armada') {
  for (const [t, V] of Object.entries(VT)) {
   const vs = S.arm.filter(v => v.t === t);
   h += `<div class="card"><div class="row"><b>${V.n}</b><span class="sm">${vs.filter(v => v.sts === 'siaga').length} / ${vs.length} siaga</span></div>
   <div class="chips">${vs.map(v => `<span class="tag" style="background:${STS[v.sts] ? STS[v.sts][1] : '#555'};color:#111">${v.id}</span>`).join('')}</div>
   <div class="sm">Muat ${V.cap} orang${V.angkut ? ` · angkut barang ${V.angkut}` : ''} · BBM ${rp(V.cost * costMul())}/operasi</div></div>`;
  }
  h += `<div class="card"><img src="assets/trc_unit.png" alt="Tim TRC Sapujagat" style="width:100%;border-radius:8px"><div class="sm">Tim TRC Sapujagat: 6 personil dengan 4 motor trail, tercepat menembus kemacetan.</div></div>`;
 } else if (tab === 'pam') {
  h += `<div class="sm" style="padding:2px 4px">Setiap aset punya personil Pam Aset sendiri: ${PAM_N} orang per pos tiap shift, bergantian 3 shift. Tugasnya memantau ketertiban kawasan aset, mencegah pelanggaran di sekitarnya, dan bisa didisposisi menangani aduan terdekat.</div>`;
  for (const A of ASSETS) {
   const cfd = A.req === 'cfd';
   if (cfd) {
    const op = S.ops.find(o => o.id === S.guard[A.id]);
    if (!['Sabtu', 'Minggu'].includes(weekday()) && !op) continue;
    const free = S.regu.filter(g => g.sts === 'siaga');
    h += `<div class="card"><div class="row"><b>${A.n}</b><span class="sm">Minggu 06.00–09.00</span></div><span class="tag" style="background:${op ? '#3ec46d' : '#e8403a'};color:#111;justify-self:start">${op ? (op.ph === 'pam' ? 'Diamankan ' + op.regu.join('+') : 'Regu menuju lokasi') : 'Butuh 2 regu'}</span><div class="row" style="justify-content:flex-start">${op ? `<button class="btn" data-recall="${op.id}">Tarik regu</button>` : free.length >= 2 ? `<button class="btn" data-pam="${A.id}">Tugaskan 2 regu</button>` : '<span class="sm">Regu siaga kurang</span>'}</div></div>`;
    continue;
   }
   const pu = S.regu.find(g => g.pam === A.id), op = pu && S.ops.find(o => o.id === pu.op);
   const [sn, sc] = pu ? STS[pu.sts] : ['-', '#555'];
   const near = S.adu.filter(x => x.sts === 'baru' && !x.out && Math.hypot(M.gn[x.node][0] - M.gn[assetNode(A.id)][0], M.gn[x.node][1] - M.gn[assetNode(A.id)][1]) < 90).length;
   h += `<div class="card"><div class="row"><b>${A.n}</b><span class="sm">Kel. ${esc(LMK(A.lm).kel)}${A.note ? ' · ' + A.note : ''}</span></div>
   <div class="row"><span>${pu ? pu.id + ' · Danru ' + pu.danru + ' · ' + pu.n + ' personil' : ''}</span><span class="tag" style="background:${sc};color:#111">${sn}</span></div>
   ${pu ? `<div class="row sm"><span>Stamina</span><span>${Math.round(pu.st)}%</span></div><div class="bar2"><i style="width:${pu.st}%;background:#b06ee6"></i></div>` : ''}
   <div class="sm">${pu && pu.sts === 'pos' ? 'Memantau kawasan aset' + (near ? ` · <b style="color:#ffcc00">${near} aduan di dekat aset</b>, bisa didisposisi ke ${pu.id}` : ' · kawasan aman') : isNight() ? '<b style="color:#ff6b6b">Pos kosong, aset rawan vandalisme</b>' : 'Personil sedang bertugas di luar pos'}</div>
   ${pu ? `<div class="row" style="justify-content:flex-start"><button class="btn" data-stm="${pu.id}" style="border-color:#3ec46d">☕ Stamina</button></div>` : ''}${op ? `<div class="row" style="justify-content:flex-start"><button class="btn" data-pback="${op.id}">Kembalikan ke pos</button></div>` : ''}</div>`;
  }
 } else {
  const ow = Object.entries(S.opd).sort((a, b) => a[1] - b[1]);
  h += `<div class="card"><div class="row"><b>Kepercayaan OPD kepada Satpol PP</b><b style="color:#ffcc00">${Math.round(opdAvg())}%</b></div>${[...ow.slice(-3).reverse(), ...ow.slice(0, 3)].map(([k, v], i) => `${i === 3 ? '<div class="sm" style="margin-top:4px">Paling renggang</div>' : i === 0 ? '<div class="sm">Paling percaya</div>' : ''}<div class="row sm"><span>${STK[k]}</span><span>${Math.round(v)}%</span></div><div class="bar2"><i style="width:${v}%;background:${v < 35 ? '#e8403a' : v < 55 ? '#ffcc00' : '#3ec46d'}"></i></div>`).join('')}<button class="btn" id="bOpd">Lihat semua OPD & mitra</button></div>`;
  { const d = S.st.sd || [0, 0, 0], n = d[0] + d[1] + d[2];
  h += `<div class="card" style="border-color:#ffcc00"><div class="row"><b>Bintang penanganan</b><b style="color:#ffcc00;font-size:20px">★ ${S.stars || 0}</b></div><div class="sm">Rata-rata ${n ? (S.stars / n).toFixed(2) : '-'} dari ${n} kasus lapangan · sempurna berturut-turut ${S.streak3 || 0} (rekor ${S.st.best3 || 0})</div>${[[3, '★★★ Sempurna', '#3ec46d'], [2, '★★ Cukup', '#ffcc00'], [1, '★ Salah langkah', '#e8403a']].map(([k, l, c]) => `<div class="sm" style="display:flex;justify-content:space-between"><span>${l}</span><span>${d[k - 1]}</span></div><div class="bar2"><i style="width:${n ? d[k - 1] / n * 100 : 0}%;background:${c}"></i></div>`).join('')}<div class="sm" style="margin-top:4px">★★★: sanksi sesuai tahapan, pendekatan tepat, personil cukup, dinas terkait lengkap. ★: ada langkah keliru.</div></div>`; }
  h += `<div class="card" style="border-color:${(S.etik || 0) >= 2 ? '#ff6b6b' : '#2a3278'}"><div class="row"><b>Integritas & kode etik</b><span class="sm">${S.sidang ? 'Sudah 1× sidang · peringatan terakhir' : 'Bersih dari sidang'}</span></div><div class="sm">Catatan etik ${S.etik || 0}/3 (3 = dipanggil Majelis Kode Etik) · tolak suap ${S.st.tolak || 0}× · terima suap ${S.pungli || 0}× · laporan pungli ditindak ${S.st.bersih || 0}×</div></div>`;
  h += `<div class="card"><div class="row"><b>Statistik</b><span class="sm">XP ${S.xp}</span></div><div class="sm">Kasus selesai ${S.st.cases} · ditangani mandiri oleh patroli ${S.st.auto || 0} · sesuai tahapan ${S.st.sop} · respons cepat ${S.st.fast} · koordinasi lengkap ${S.st.koord} · jenis pelanggaran ${Object.keys(S.st.types).length}</div></div>`;
  for (const [k, n, d] of ACH) h += `<div class="card" style="${S.ach[k] ? 'border-color:#ffcc00' : 'opacity:.55'}"><div class="row"><b>${S.ach[k] ? '★ ' : ''}${n}</b><span class="sm">${S.ach[k] ? 'Hari ke-' + S.ach[k] : 'Terkunci'}</span></div><div class="sm">${d}</div></div>`;
  h += `<button class="btn red" id="bReset">Hapus progres & mulai ulang</button>`;
 }
 const pl = $('#plist'), sc = pl.scrollTop; pl.innerHTML = h; pl.scrollTop = sc;
 const cr = $('#cRapat'); if (cr) cr.onclick = rapatModal;
 pl.querySelectorAll('[data-adu]').forEach(c => c.onclick = () => openAdu(S.adu.find(a => a.id === +c.dataset.adu)));
 pl.querySelectorAll('[data-dec]').forEach(b => b.onclick = () => openAdu(S.adu.find(x => x.id === +b.dataset.dec)));
 pl.querySelectorAll('[data-recall]').forEach(b => b.onclick = () => recall(S.ops.find(o => o.id === b.dataset.recall), b.dataset.dest));
 pl.querySelectorAll('[data-srest]').forEach(b => b.onclick = () => { const g = S.regu.find(x => x.id === b.dataset.srest); g.rest = g.rest ? 0 : 1; logm(`${g.id} ${g.rest ? 'istirahat di pos standby' : 'melanjutkan patroli'}`); dirty.side = 1; });
 pl.querySelectorAll('[data-sb]').forEach(b => b.onclick = () => standbyModal(b.dataset.sb));
 pl.querySelectorAll('[data-stm]').forEach(b => b.onclick = () => staminaModal(b.dataset.stm));
 pl.querySelectorAll('[data-kl]').forEach(b => b.onclick = () => kelilingModal(b.dataset.kl));
 const bk = $('#bKel'); if (bk) bk.onclick = () => { const gs = S.regu.filter(g => g.sh === curShift() && ['siaga', 'standby'].includes(g.sts)); gs.forEach(g => sendKeliling(g.id, g.home || null)); toast('Patroli keliling', `${gs.length} regu berkeliling ${gs.some(g => g.home) ? 'di kecamatan masing-masing' : 'kota'}`); };
 const bo = $('#bOpd'); if (bo) bo.onclick = opdModal;
 pl.querySelectorAll('[data-pback]').forEach(b => b.onclick = () => recall(S.ops.find(o => o.id === b.dataset.pback)));
 const bs = $('#bSebar'); if (bs) bs.onclick = () => sebarRegu(false);
 const ca = $('#cAuto'); if (ca) ca.onchange = e => { S.autoSebar = e.target.checked; };
 pl.querySelectorAll('[data-rest]').forEach(b => b.onclick = () => { S.regu.find(g => g.id === b.dataset.rest).sts = 'istirahat'; dirty.side = dirty.hud = 1; });
 pl.querySelectorAll('[data-ready]').forEach(b => b.onclick = () => { S.regu.find(g => g.id === b.dataset.ready).sts = 'siaga'; dirty.side = dirty.hud = 1; });
 pl.querySelectorAll('[data-pam]').forEach(b => b.onclick = () => { const A = ASSETS.find(x => x.id === b.dataset.pam), free = S.regu.filter(g => g.sts === 'siaga').sort((x, y) => y.st - x.st); sendPam(A.id, free.slice(0, A.need || 1).map(g => g.id)); });
 const br = $('#bReset'); if (br) br.onclick = () => modal(`<h2>Mulai ulang?</h2><p>Seluruh progres di perangkat ini akan dihapus.</p><div class="tbtn"><button class="btn red" id="yes">Ya, hapus</button><button class="btn" id="no">Batal</button></div>`, m => { m.querySelector('#yes').onclick = () => { try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); }; m.querySelector('#no').onclick = closeModal; });
}

/* ---------------- modals ---------------- */
function standbyModal(gid) {
 const g = S.regu.find(x => x.id === gid); let kc = g.home || 'Banjarsari';
 const render = () => `<div class="sm">PERINTAH STANDBY · ${g.id === 'TRC' ? 'TIM TRC' : 'REGU ' + g.id}</div><h2>Pilih wilayah standby</h2><p class="sm">Regu berpatroli & berjaga di kelurahan pilihan. Pelanggaran di sekitarnya lebih jarang terjadi, dan regu lebih cepat menuju aduan di wilayah itu. Regu bisa beristirahat di pos standby.</p>
 <div class="chips">${['Laweyan', 'Banjarsari', 'Jebres', 'Pasar Kliwon', 'Serengan'].map(k => `<button class="chip ${k === kc ? 'on' : ''}" data-kc="${k}">Kec. ${k}${g.home === k ? '<small>wilayah regu</small>' : ''}</button>`).join('')}</div>
 <h4>KELURAHAN</h4><div class="chips">${M.kel.filter(k => k.k === kc).map(k => { const n = S.adu.filter(a => a.sts === 'baru' && a.kel === k.id).length; return `<button class="chip" data-kel="${k.id}">${esc(k.n)}${n ? `<small style="color:#ffcc00">${n} aduan</small>` : ''}</button>`; }).join('')}</div>
 <div class="tbtn"><button class="btn" id="no">Batal</button></div>`;
 const bind = m => { m.querySelector('#no').onclick = closeModal; m.querySelectorAll('[data-kc]').forEach(b => b.onclick = () => { kc = b.dataset.kc; m.innerHTML = render(); bind(m); }); m.querySelectorAll('[data-kel]').forEach(b => b.onclick = () => { const op = S.ops.find(o => o.id === g.op); if (op && (op.kind === 'standby' || op.kind === 'keliling')) { if (op.tgt) { const t2 = S.adu.find(x => x.id === op.tgt); if (t2 && t2.sts !== 'selesai') { t2.sts = 'baru'; t2.op = null; } } S.ops.splice(S.ops.indexOf(op), 1); op.veh.forEach(v => S.arm.find(x => x.id === v).sts = 'siaga'); g.sts = 'siaga'; g.op = null; } sendStandby(gid, +b.dataset.kel); closeModal(); }); };
 modal(render(), bind);
}
function roleModal() {
 let pickK = S.role;
 modal(`<div class="sm">GANTI KARAKTER</div><h2>Pilih jabatan & nama</h2><p class="sm">Progres kota, regu, dan achievement tetap tersimpan.</p>
 <div class="chips">${ROLES.map(r => `<button class="chip ${r.k === S.role ? 'on' : ''}" data-k="${r.k}">${r.n}<small>${r.perk}</small></button>`).join('')}</div>
 <h4>NAMA (FIKTIF)</h4><input id="nn" value="${esc(S.name)}" maxlength="28" style="background:#161d55;border:1px solid #2a3278;border-radius:10px;color:#fff;padding:10px;font-size:16px;width:100%">
 <div class="tbtn"><button class="btn pri" id="ok">Simpan</button><button class="btn" id="no">Batal</button></div>`, m => {
  m.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { pickK = b.dataset.k; m.querySelectorAll('[data-k]').forEach(x => x.classList.toggle('on', x === b)); });
  m.querySelector('#ok').onclick = () => { S.role = pickK; S.name = (m.querySelector('#nn').value.trim() || S.name).slice(0, 28); logm(`Karakter berganti menjadi ${esc(S.name)} (${ROLES.find(r => r.k === pickK).n})`); closeModal(); dirty.hud = 1; };
  m.querySelector('#no').onclick = closeModal;
 });
}
/* ---------- misi rapat & undangan ---------- */
const SUB = {kasat:['sekre','pgtt','ppud','linmas'], sekre:['adum','pep','kepeg'], pgtt:['cegah','tindak'], ppud:['gakda','ppns'], linmas:['sdm','kslinmas'], adum:['staf'], pep:['staf'], kepeg:['staf'], cegah:['fung'], tindak:['fung'], gakda:['fung'], ppns:['fung'], sdm:['fung'], kslinmas:['fung'], fung:[]};
const RNAME = k => k === 'staf' ? 'Staf pelaksana' : (ROLES.find(r => r.k === k) || {}).n;
const RAPAT = [
 {n:'Rakor penataan PKL bersama Dinas Perdagangan', g:'tibum', lvl:2, from:'Dinas Perdagangan'},
 {n:'Rapat evaluasi ketertiban kota bersama Wali Kota', g:'tibum', lvl:0, from:'Sekretariat Daerah'},
 {n:'Rakor pengamanan event akhir pekan', g:'pam', lvl:2, from:'Polresta Surakarta'},
 {n:'Rapat Satgas Linmas kesiapsiagaan musim hujan', g:'linmas', lvl:1, from:'BPBD Kota Surakarta'},
 {n:'Rakor penertiban reklame & atribut tanpa izin', g:'gakda', lvl:2, from:'DPMPTSP'},
 {n:'Rapat koordinasi penanganan PGOT', g:'tibum', lvl:2, from:'Dinas Sosial'},
 {n:'Rapat kerja dengan Komisi DPRD tentang citywalk', g:'gakda', lvl:0, from:'DPRD Kota Surakarta'}
];
const LVL = {kasat:0, sekre:1, pgtt:1, ppud:1, linmas:1, adum:1, pep:1, kepeg:1, cegah:2, tindak:2, gakda:2, ppns:2, sdm:2, kslinmas:2, fung:3};
const LVLN = ['Kasatpol PP', 'Kepala Bidang / Kasubbag', 'Kepala Seksi', 'Pejabat fungsional'];
function spawnRapat() {
 if (S.rapat) return;
 const R = pick(RAPAT), at = Math.ceil((S.min + 90) / 30) * 30;
 S.rapat = {...R, at, id: S.nid++};
 toast('Undangan rapat', `${R.n} · pukul ${tstr(at)}`); logm(`Undangan rapat: <b>${R.n}</b> (${R.from}) pukul ${tstr(at)}`);
 dirty.side = 1;
}
function rapatModal() {
 const R = S.rapat; if (!R) return;
 const my = LVL[S.role], subs = SUB[S.role] || [];
 const canAttend = my <= R.lvl, okSub = subs.filter(k => k === 'staf' ? R.lvl >= 3 : LVL[k] <= R.lvl);
 modal(`<div class="sm">UNDANGAN RAPAT · dari ${R.from} · pukul ${tstr(R.at)}</div><h2>${R.n}</h2>
 <div class="note">Tingkat kehadiran yang diminta: <b>minimal ${LVLN[R.lvl]}</b>. Jabatan Anda: ${RNAME(S.role)}.</div>
 <h4>PILIH TINDAK LANJUT</h4><div class="sank">
 <button data-r="hadir" ${canAttend ? '' : 'disabled style="opacity:.5"'}><span>Hadir sendiri (waktu berjalan 2 jam, efek koordinasi penuh)</span></button>
 ${okSub.map(k => `<button data-r="sub:${k}"><span>Disposisi ke bawahan: ${RNAME(k)}</span><span class="tag" style="background:#3ec46d;color:#111">DISPOSISI</span></button>`).join('')}
 ${!canAttend ? `<button data-r="atasan"><span>Laporkan ke atasan agar menunjuk pejabat yang sesuai</span></button>` : ''}
 <button data-r="tolak"><span>Tidak hadir tanpa perwakilan</span></button></div>
 ${!canAttend ? '<div class="note">Jabatan Anda di bawah tingkat yang diminta. Menghadiri sendiri tidak tepat secara protokol.</div>' : ''}`, m => m.querySelectorAll('[data-r]').forEach(b => b.onclick = () => {
  const c = b.dataset.r; S.buff = S.buff || {};
  const ok2 = {'Dinas Perdagangan': 'disdag', 'Polresta Surakarta': 'polresta', 'BPBD Kota Surakarta': 'bpbd', 'DPMPTSP': 'dpmptsp', 'Dinas Sosial': 'dinsos', 'Sekretariat Daerah': 'kecamatan'}[R.from];
  if (ok2) opdAdj(ok2, c === 'hadir' ? 4 : c.startsWith('sub:') ? 2.5 : c === 'atasan' ? 1 : -5);
  if (c === 'hadir') { S.buff[R.g] = S.min + 24 * 60; S.xp += 25; S.tib = clamp(S.tib + 2, 0, 100); for (let i = 0; i < 8 * 60; i++) step(.25); toast('Rapat selesai', 'Hasil koordinasi: penanganan kasus terkait +20% selama 1 hari'); logm(`Menghadiri ${R.n}`); }
  else if (c.startsWith('sub:')) { S.buff[R.g] = S.min + 12 * 60; S.xp += 15; S.tib = clamp(S.tib + 1, 0, 100); toast('Disposisi rapat', `${RNAME(c.slice(4))} mewakili rapat. Efek koordinasi 12 jam`); logm(`Disposisi rapat ke ${RNAME(c.slice(4))}`); }
  else if (c === 'atasan') { S.buff[R.g] = S.min + 12 * 60; S.xp += 10; toast('Dilaporkan ke atasan', 'Atasan menunjuk pejabat yang sesuai untuk hadir'); logm('Undangan rapat diteruskan ke atasan'); }
  else { S.war = clamp(S.war - 3, 0, 100); S.tib = clamp(S.tib - 1, 0, 100); toast('Tidak hadir', 'Instansi pengundang kecewa, koordinasi terhambat'); logm(`Tidak hadir di ${R.n}`); }
  S.st.rapat = (S.st.rapat || 0) + (c === 'tolak' ? 0 : 1); S.rapat = null; closeModal(); dirty.side = dirty.hud = 1; checkAch();
 }));
}
let prevSpd = 1, modalOpen = false;
function modal(html, bind) { if (!modalOpen) prevSpd = S ? S.spd : 1; modalOpen = true; $('#mod').innerHTML = html; $('#ov').classList.add('on'); bind && bind($('#mod')); dirty.hud = 1; }
function closeModal() { $('#ov').classList.remove('on'); modalOpen = false; if (S) { S.spd = prevSpd || 1; dirty.hud = 1; } setTimeout(() => { if (S && S.sidangDue && !modalOpen) return sidangModal(); nextField(); if (!modalOpen) nextLapor(); }, 300); }
function openAdu(a) {
 if (!a) return;
 if (a.out) return outModal(a);
 if (a.sts === 'baru') return dispoModal(a);
 const op = S.ops.find(o => o.id === a.op);
 if (a.sts === 'ditangani' && op && op.ph === 'tiba') return fieldModal(a, op);
 if (a.sts === 'didisposisi') toast('Dalam perjalanan', `Regu ${op ? op.regu.join('+') : ''} menuju lokasi aduan #${a.id}`);
}
function histTxt(a) { const T = AT[a.type]; if (T.rec !== undefined) return 'Belum ada riwayat penindakan'; const h = S.hist[a.key] || 0; return h === 0 ? 'Pelanggar belum pernah ditindak' : `Sudah ditindak ${h} kali (tahap terakhir: ${T.L[h - 1]})`; }
function outModal(a) {
 const T = AT[a.type], kab = a.out.kab;
 S.spd = 0;
 modal(`<div class="sm">ADUAN #${a.id} · ${a.src} · masuk ${tstr(a.t)}</div><h2>${T.n}</h2><div>${esc(a.out.desa)}, Kabupaten ${kab}</div>
 <div class="note" style="border:1px solid #ffcc00">Lokasi ini <b>di luar wilayah Kota Surakarta</b>. Perda Kota Surakarta hanya berlaku di wilayah kota, jadi penanganannya menjadi kewenangan Satpol PP Kabupaten ${kab}.</div>
 <h4>TINDAK LANJUT</h4><div class="sank">
 <button data-o="fwd"><span>Teruskan aduan ke Satpol PP Kabupaten ${kab} & beri tahu pelapor</span></button>
 <button data-o="send"><span>Kirim regu Satpol PP Surakarta ke lokasi</span></button>
 <button data-o="ign"><span>Abaikan aduan</span></button></div>`, m => m.querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
  const c = b.dataset.o;
  if (c === 'send') { S.war = clamp(S.war - 3, 0, 100); S.tib = clamp(S.tib - 2, 0, 100); S.ang -= 300000; a.sts = 'terlewat'; logm(`Regu dikirim ke luar wilayah (${a.out.kab}): di luar kewenangan`);
   $('#mod').innerHTML = `<h2>Di luar kewenangan</h2><div class="note"><b style="color:#ff6b6b">✖</b> Regu tidak berwenang menindak di Kabupaten ${kab}. Biaya operasional terbuang dan jam patroli kota berkurang.</div><div class="note"><b style="color:#3ec46d">✔</b> Langkah yang tepat: teruskan aduan ke Satpol PP Kabupaten ${kab}.</div><div class="tbtn"><button class="btn pri" id="ok">Mengerti</button></div>`;
   $('#ok').onclick = closeModal; dirty.side = dirty.hud = 1; return; }
  handleOut(a, c); closeModal();
 }));
}
function dispoModal(a) {
 const T = AT[a.type], K = M.kel[a.kel];
 const OKS = ['siaga', 'standby', 'pos', 'keliling'];
 const posOf = g => { if (g.sts === 'keliling') { const o = S.ops.find(x => x.id === g.op); if (o) { const p = curPos(o); return [p.x, p.y]; } } if (g.sts === 'standby') { const o = S.ops.find(x => x.id === g.op); if (o) return M.gn[o.node]; } if (g.pam) return M.gn[assetNode(g.pam)]; return M.gn[M.mako.node]; };
 const dKm = g => { const p = posOf(g), q = M.gn[a.node]; return Math.hypot(p[0] - q[0], p[1] - q[1]) * 12 / 1000; };
 const free = S.regu.filter(g => OKS.includes(g.sts)).sort((x, y) => dKm(x) - dKm(y) - (y.st - x.st) / 400);
 const D = {reg: free.length ? [free[0].id] : [], pers: 0, veh: {}, stk: []};
 const ownVeh = () => D.reg.flatMap(r => { const g = S.regu.find(x => x.id === r); if (g.sts !== 'standby' && g.sts !== 'keliling') return []; const o = S.ops.find(x => x.id === g.op); return o ? o.veh : []; });
 const onFoot = () => D.reg.reduce((s, r) => { const g = S.regu.find(x => x.id === r); return s + (g.pam && g.sts === 'pos' ? g.n : 0); }, 0);
 const allMako = () => D.reg.every(r => S.regu.find(x => x.id === r).sts === 'siaga');
 Object.keys(VT).forEach(t => D.veh[t] = 0);
 const maxP = () => D.reg.reduce((s, r) => s + S.regu.find(g => g.id === r).n, 0);
 const avail = t => S.arm.filter(v => v.t === t && v.sts === 'siaga').length;
 const autoVeh = () => { Object.keys(VT).forEach(t => D.veh[t] = 0); if (!allMako()) return; if (D.reg.includes('TRC')) D.veh.trail = Math.min(4, avail('trail')); let need = D.pers - (D.veh.trail || 0); for (const t of ['rangga', 'pregio', 'apv', 'bus']) { while (need > 0 && D.veh[t] < avail(t)) { D.veh[t]++; need -= VT[t].cap; } } if (T.angkut === 'berat' && avail('truk')) D.veh.truk = 1; };
 const need = needOf(a); D.pers = Math.min(need, maxP()); autoVeh();
 const render = () => {
  D.pers = clamp(D.pers, 0, maxP());
  const cap = Object.entries(D.veh).reduce((s, [t, n]) => s + VT[t].cap * n, 0) + ownVeh().reduce((s, v) => s + VT[S.arm.find(x => x.id === v).t].cap, 0) + onFoot(), vCost = Object.entries(D.veh).reduce((s, [t, n]) => s + VT[t].cost * n, 0);
  const cost = (D.pers * 35000 + vCost) * costMul(), vn = Object.values(D.veh).reduce((s, n) => s + n, 0) + ownVeh().length + (onFoot() ? 1 : 0);
  const err = !D.reg.length ? 'Pilih minimal satu regu' : D.pers < 1 ? 'Tentukan jumlah personil' : !vn ? 'Pilih armada' : cap < D.pers ? `Kapasitas armada ${cap} orang, kurang untuk ${D.pers} personil` : cost > S.ang ? 'Anggaran tidak cukup' : '';
  return `<div style="display:flex;justify-content:space-between;gap:10px;align-items:start"><div><div class="sm">DISPOSISI ADUAN #${a.id} · ${a.src} · masuk ${tstr(a.t)}</div><h2>${T.n}</h2><div>Kel. ${esc(K.n)}, Kec. ${K.k}</div><div class="sm">Dasar: ${T.ps} Perda Kota Surakarta 5/2025</div><div class="sm" style="color:#ffb36b">${histTxt(a)}</div>${a.tier >= 0 ? `<div class="sm" style="color:${TIER[a.tier].col}">Profil pelanggar: ${TIER[a.tier].n}${TIER[a.tier].k >= 3 ? ' · pertimbangkan personil lebih & libatkan aparat wilayah' : ''}</div>` : ''}</div><div class="cat" style="background:${T.col};width:54px;height:54px;font-size:16px">${T.c}</div></div>
  <h4>TUGASKAN KE REGU / PERSONIL TERDEKAT</h4>${(() => { const trc = free.find(g => g.id === 'TRC'), pat = free.find(g => g.id !== 'TRC' && !g.pam); return trc ? `<div class="chips" style="margin-bottom:6px"><button class="btn" data-q="pat" ${pat ? '' : 'disabled'}>Regu patroli saja</button><button class="btn" data-q="trc">TRC saja</button><button class="btn" data-q="both" ${pat ? '' : 'disabled'}>Patroli + TRC</button></div>` : ''; })()}<div class="chips">${S.regu.filter(g => g.sts !== 'lepas').sort((x, y) => dKm(x) - dKm(y)).map(g => `<button class="chip ${D.reg.includes(g.id) ? 'on' : ''}" data-r="${g.id}" ${OKS.includes(g.sts) ? '' : 'disabled'}>${g.pam ? g.id + ' (Pam Aset)' : g.id === 'TRC' ? 'TRC' : 'Regu ' + g.id}<small>${STS[g.sts][0]}${g.sts === 'standby' ? ' · ' + esc(M.kel[(S.ops.find(o => o.id === g.op) || {}).kel]?.n || '') : ''} · ${dKm(g).toFixed(1)} km · ${g.n} org · stamina ${Math.round(g.st)}%</small></button>`).join('') || '<span class="sm">Tidak ada regu bertugas</span>'}</div>
  ${D.reg.includes('TRC') && D.reg.length > 1 ? '<div class="note">TRC Sapujagat melaju terpisah dengan motor trail dan biasanya tiba lebih dulu untuk mengamankan lokasi, lalu regu patroli menyusul.</div>' : ''}${!allMako() && D.reg.length ? `<div class="note">Regu standby berangkat dari posnya dengan kendaraannya sendiri. Personil Pam Aset bergerak dari pos aset${ownVeh().length ? '' : ' (jalan kaki bila tanpa kendaraan)'}. Armada di bawah adalah tambahan dari Mako.</div>` : ''}
  <h4>JUMLAH PERSONIL <span style="font-weight:400">(kebutuhan ±${need})</span></h4><div class="step"><button data-p="-1" aria-label="Kurangi">−</button><b>${D.pers}</b><button data-p="1" aria-label="Tambah">+</button><span class="sm">maks ${maxP()} dari regu terpilih</span></div>
  <h4>ARMADA</h4><div class="chips">${Object.entries(VT).map(([t, V]) => `<div class="chip" style="${avail(t) ? '' : 'opacity:.45'}"><div class="step"><button data-v="${t}" data-d="-1" aria-label="Kurangi">−</button><b>${D.veh[t]}</b><button data-v="${t}" data-d="1" aria-label="Tambah">+</button><span>${V.n}<small>${avail(t)} siaga · muat ${V.cap}${V.angkut ? ' · angkut ' + V.angkut : ''}</small></span></div></div>`).join('')}</div>
  <h4>KOORDINASI DINAS / INSTANSI</h4><div class="chips">${Object.entries(STK).map(([k, n]) => `<button class="chip ${D.stk.includes(k) ? 'on' : ''}" data-s="${k}">${n}</button>`).join('')}</div>
  ${(() => { const wrong = D.stk.filter(k => !T.stk.includes(k) && !(['polresta','kodim','kecamatan','kelurahan'].includes(k) && a.tier >= 3)); return wrong.length ? `<div class="note" style="border:1px solid #ffcc00">⚠ <b>Pikirkan kembali:</b> masalah "${T.n.toLowerCase()}" bukan ranah ${wrong.map(k => STK[k]).join(', ')}. Melibatkan dinas yang tidak terkait membuang waktu mereka dan menurunkan kepercayaan antarinstansi.</div>` : ''; })()}
  <div class="note">Estimasi biaya <b>${rp(cost)}</b> · kapasitas ${cap} orang${T.angkut ? ` · kasus ini mungkin butuh kendaraan angkut ${T.angkut}` : ''}${err ? `<br><span style="color:#ff8080">${err}</span>` : ''}</div>
  <div class="tbtn"><button class="btn grn" id="send" ${err ? 'disabled' : ''}>Kirim disposisi</button><button class="btn" id="later">Nanti dulu</button></div>`;
 };
 const bind = m => {
  m.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { const q = b.dataset.q, pat = free.find(g => g.id !== 'TRC' && !g.pam); D.reg = q === 'trc' ? ['TRC'] : q === 'pat' ? [pat.id] : [pat.id, 'TRC']; D.pers = Math.min(Math.max(D.pers, need), maxP()); autoVeh(); upd(); });
  m.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { const r = b.dataset.r; D.reg = D.reg.includes(r) ? D.reg.filter(x => x !== r) : [...D.reg, r]; D.pers = Math.min(Math.max(D.pers, need), maxP()); autoVeh(); upd(); });
  m.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { D.pers += +b.dataset.p; upd(); });
  m.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { const t = b.dataset.v; D.veh[t] = clamp(D.veh[t] + +b.dataset.d, 0, avail(t)); upd(); });
  m.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { const k = b.dataset.s; D.stk = D.stk.includes(k) ? D.stk.filter(x => x !== k) : [...D.stk, k]; upd(); });
  m.querySelector('#later').onclick = closeModal;
  const sb = m.querySelector('#send'); if (sb) sb.onclick = () => {
   const veh = []; for (const [t, n] of Object.entries(D.veh)) S.arm.filter(v => v.t === t && v.sts === 'siaga').slice(0, n).forEach(v => veh.push(v.id));
   dispatch(a, D.reg, D.pers, veh, D.stk); closeModal(); if (S.tut <= 2) guide(3);
  };
 };
 const upd = () => { const m = $('#mod'), sc = m.scrollTop; m.innerHTML = render(); bind(m); m.scrollTop = sc; };
 S.spd = 0; modal(render(), bind); if (S.tut === 1) guide(2);
}
const fieldQ = [];
function queueField(a, op) { fieldQ.push([a.id, op.id]); if (!modalOpen) nextField(); }
function nextField() { if (modalOpen) return; while (fieldQ.length) { const [aid, oid] = fieldQ.shift(); const a = S.adu.find(x => x.id === aid), op = S.ops.find(o => o.id === oid); if (a && op && op.ph === 'tiba') return fieldModal(a, op); } }
function sceneText(a) {
 const k = 'Kel. ' + M.kel[a.kel].n, w = a.who;
 return {
  pkl: `${w} membuka lapak di trotoar ${k}. Pejalan kaki terpaksa turun ke badan jalan.`,
  parkir: `${w} mengatur parkir di jalur bebas parkir ${k} sehingga lalu lintas tersendat.`,
  rumija: `Material bangunan dan barang ditumpuk di ruang milik jalan ${k}.`,
  vandal: `Fasilitas umum di ${k} dicoret-coret dan sebagian dirusak.`,
  ternak: `Kambing milik warga dilepas di jalur hijau ${k}.`,
  pengemis: `${w} meminta-minta di persimpangan dan depan pertokoan ${k}.`,
  gelandangan: `${w} tidur di emperan toko / bawah jembatan di ${k}.`,
  sulak: `${w} membersihkan kaca mobil dengan sulak di lampu merah ${k}, lalu meminta uang.`,
  silver: `${w} mengecat tubuh warna perak dan meminta uang di persimpangan ${k}.`,
  pklbandel: `${w} yang sudah beberapa kali ditertibkan kembali menggelar lapak di trotoar ${k}.`,
  atribut: `Bendera dan atribut ${a.org || 'partai'} dipasang di tiang PJU dan pohon ${k} tanpa izin.`,
  ormas: `Massa ${a.org || 'ormas'} berkumpul di ${k}, memprotes penertiban yang dilakukan Satpol PP kemarin.`,
  serang: `Saat penertiban di ${k}, seorang petugas didorong dan dipukul oleh orang yang menolak ditertibkan.`,
  ancam: `Petugas yang berjaga di ${k} diancam oleh oknum yang mengaku dari ${a.org || 'sebuah LSM'} dan meminta "uang koordinasi".`,
  demomako: `Massa aksi berkumpul di depan Mako Satpol PP, Jl. Tentara Pelajar, menuntut evaluasi penertiban.`,
  sampah: `Tumpukan sampah dibuang sembarangan di fasilitas umum ${k}.`,
  bakar: `Warga ${k} mengeluhkan asap dari pembakaran sampah di permukiman.`,
  hewan: `Hewan peliharaan (kucing dan anjing) berkeliaran dan mengganggu warga ${k}.`,
  kandang: `Kandang ternak di tengah permukiman ${k} menimbulkan bau menyengat.`,
  gazebo: `Gazebo dan tenda permanen berdiri di ruang milik jalan ${k}.`,
  drainase: `Saluran drainase di ${k} ditutup bangunan sehingga air meluap saat hujan.`,
  tawuran: `${w} berkumpul dan nyaris tawuran di sekitar ${k}.`,
  konser: `Konser besar di Stadion Manahan. PKL, parkir, dan arus penonton perlu ditata.`,
  vvip: `Tamu VVIP berkunjung ke ${k}. Rute dan kawasan perlu diamankan.`,
  takjil: `Pasar takjil / pasar malam di ${k} meluber ke badan jalan.`,
  coffee: `Kursi, meja, dan payung coffee shop memenuhi trotoar / citywalk di ${k}. Pejalan kaki terpaksa turun ke jalan.`,
  ri7: `Sekelompok orang dari luar kota berkumpul dan meminta-minta di sekitar kediaman Presiden RI ke-7 di ${k}.`,
  pengamen: `Beberapa pengamen dan pak ogah beraktivitas di persimpangan ${k}.`,
  sumbangan: `Sekelompok orang meminta sumbangan di jalan ${k} tanpa izin.`,
  odgj: `Seorang ODGJ terlihat terlantar di pinggir jalan ${k} tanpa pendamping.`,
  mabuk: `${w} dalam keadaan mabuk dan membuat keributan di ruang publik ${k}.`,
  bising: `Warga ${k} mengeluhkan suara musik dan petasan yang melewati batas.`,
  pelajar: `${w} berseragam sekolah nongkrong di tempat umum ${k} saat jam pelajaran.`,
  reklame: `Spanduk dan baliho tanpa izin terpasang di tiang dan pohon kawasan ${k}.`,
  bangunan: `Bangunan semi permanen berdiri di trotoar / sempadan sungai di ${k}.`,
  hiburan: `Tempat hiburan di ${k} beroperasi tanpa izin keramaian.`,
  mirasjual: `Sebuah warung di ${k} menjual minuman beralkohol tanpa izin.`,
  sungai: `Warga ${k} kedapatan membuang sampah ke sungai.`,
  pangan: `Pedagang di ${k} menjual bahan pangan yang tidak layak konsumsi.`,
  kos: `Rumah kos di ${k} dilaporkan melanggar ketentuan penyelenggaraan kos.`,
  pohon: `Pohon besar tumbang menutup jalan di ${k}.`,
  banjir: `Air menggenangi permukiman warga di ${k}. Warga lansia perlu dibantu.`,
  kebakaran: `Kebakaran rumah warga di ${k}. Damkar memadamkan api, lokasi perlu diamankan.`,
  demo: `Massa aksi berkumpul di depan Balaikota menyampaikan aspirasi.`
 }[a.type] || AT[a.type].n + ' di ' + k + '.';
}
/* ---------------- ADEGAN LAPANGAN GAYA RPG (tampak atas) ---------------- */
function chibi(o) {
 const sk = o.skin || '#e0a878', U = o.uni || '#6a6450', D = shade(U, -.22), Lt = shade(U, .14), P = o.pants || shade(U, -.35), OL = '#2b1d12';
 let s = `<g class="chb" id="${o.id || ''}"><ellipse cx="0" cy="31" rx="14" ry="4.5" fill="#000" opacity=".25"/>`;
 s += `<g class="lg lg1"><rect x="-7.5" y="13" width="6.5" height="16" rx="3" fill="${P}" stroke="${OL}" stroke-width="1"/><path d="M-9 27h9v4h-9z" fill="#141418" rx="2"/><rect x="-8" y="27.5" width="4" height="1.2" fill="#555"/></g>`;
 s += `<g class="lg lg2"><rect x="1" y="13" width="6.5" height="16" rx="3" fill="${P}" stroke="${OL}" stroke-width="1"/><path d="M0 27h9v4h-9z" fill="#141418"/><rect x="1" y="27.5" width="4" height="1.2" fill="#555"/></g>`;
 s += `<g class="arm arm1"><rect x="-16" y="-4" width="6.5" height="16" rx="3.2" fill="${D}" stroke="${OL}" stroke-width="1"/><circle cx="-12.7" cy="13" r="3.2" fill="${sk}" stroke="${OL}" stroke-width=".8"/></g>`;
 s += `<g class="arm arm2"><rect x="9.5" y="-4" width="6.5" height="16" rx="3.2" fill="${D}" stroke="${OL}" stroke-width="1"/><circle cx="12.7" cy="13" r="3.2" fill="${sk}" stroke="${OL}" stroke-width=".8"/></g>`;
 s += `<rect x="-11.5" y="-6.5" width="23" height="22" rx="7" fill="${U}" stroke="${OL}" stroke-width="1.2"/><rect x="2" y="-5.5" width="8.5" height="20" rx="5" fill="#000" opacity=".1"/>`;
 s += `<path d="M-5 -6.5L0 0L5 -6.5" fill="${o.off ? shade(U, -.3) : Lt}" stroke="${OL}" stroke-width=".8"/>`;
 if (o.off) {
  s += `<rect x="-9.5" y="1" width="6.5" height="5" rx="1" fill="${D}"/><rect x="3" y="1" width="6.5" height="5" rx="1" fill="${D}"/><rect x="-9" y="-1.5" width="6" height="1.8" fill="#111"/><rect x="3.5" y="-1.5" width="6" height="1.8" fill="#111"/>`;
  s += `<rect x="-13" y="-7" width="7" height="3" rx="1" fill="${D}"/><rect x="6" y="-7" width="7" height="3" rx="1" fill="${D}"/><circle cx="-9.5" cy="-5.5" r=".9" fill="#ffcc00"/><circle cx="9.5" cy="-5.5" r=".9" fill="#ffcc00"/>`;
  s += `<circle cx="-13" cy="0" r="2.6" fill="#0d0d8c" stroke="#ffcc00" stroke-width=".8"/><rect x="-11.5" y="12" width="23" height="3.2" fill="${o.pti ? '#f4f4f0' : '#222'}"/><rect x="-2.5" y="11.6" width="5" height="4" rx="1" fill="#e6b800"/>`;
  if (o.pti) s += `<path d="M-10 -5L9 12" stroke="#f4f4f0" stroke-width="3"/><rect x="9.5" y="-1" width="6.5" height="5" fill="#0d0d8c"/>`;
 } else s += `<rect x="-11.5" y="10" width="23" height="2.5" fill="${shade(U, -.35)}"/>`;
 s += `<ellipse cx="-12.5" cy="-16" rx="2.4" ry="3.2" fill="${shade(sk, -.1)}" stroke="${OL}" stroke-width=".8"/><ellipse cx="12.5" cy="-16" rx="2.4" ry="3.2" fill="${shade(sk, -.1)}" stroke="${OL}" stroke-width=".8"/>`;
 s += `<circle cx="0" cy="-17" r="12.5" fill="${o.hij || sk}" stroke="${OL}" stroke-width="1.2"/>`;
 if (o.hij) s += `<path d="M-13 -15Q-15 8 -3 2H3Q15 8 13 -15" fill="${o.hij}" stroke="${OL}" stroke-width="1"/><ellipse cx="0" cy="-15" rx="8.5" ry="9.5" fill="${sk}"/><path d="M-9 -22Q0 -27 9 -22" stroke="${shade(o.hij, .2)}" stroke-width="1.5" fill="none"/>`;
 else s += `<path d="M-12.8 -18Q-13 -31 0 -30.5Q13 -31 12.8 -18Q9 -25 1 -24Q-7 -26 -12.8 -18Z" fill="${o.hair || '#2a1c16'}" stroke="${OL}" stroke-width="1"/><path d="M-5 -28Q0 -29.5 5 -28" stroke="#fff" stroke-opacity=".25" stroke-width="1.5" fill="none"/>`;
 s += `<path d="M-7 -20.5Q-4.5 -22 -2.5 -20.8M2.5 -20.8Q4.5 -22 7 -20.5" stroke="#2a1c16" stroke-width="1.1" fill="none" stroke-linecap="round"/>`;
 s += `<ellipse cx="-4.5" cy="-15.5" rx="1.7" ry="2.1" fill="#1d1410"/><ellipse cx="4.5" cy="-15.5" rx="1.7" ry="2.1" fill="#1d1410"/><circle cx="-4" cy="-16.3" r=".65" fill="#fff"/><circle cx="5" cy="-16.3" r=".65" fill="#fff"/>`;
 s += `<ellipse cx="-7.8" cy="-11.5" rx="2.4" ry="1.3" fill="#ff8a7a" opacity=".45"/><ellipse cx="7.8" cy="-11.5" rx="2.4" ry="1.3" fill="#ff8a7a" opacity=".45"/><path d="M-2.6 -10.3Q0 -8.3 2.6 -10.3" stroke="#7a3328" stroke-width="1.2" fill="none" stroke-linecap="round"/>`;
 if (o.cap === 'baret') s += `<path d="M-13.5 -22Q-14.5 -34.5 0 -34Q15.5 -33.5 15.5 -23.5Q4 -27.5 -13.5 -22Z" fill="#5f5b46" stroke="${OL}" stroke-width="1"/><path d="M-13.5 -22Q0 -26 15.5 -23.5" stroke="#3e3b2d" stroke-width="2" fill="none"/><circle cx="-7.5" cy="-27.5" r="2.8" fill="#e8d590" stroke="${OL}" stroke-width=".6"/><circle cx="-7.5" cy="-27.5" r="1.2" fill="#c0392b"/>`;
 if (o.cap === 'pet') s += `<path d="M-12 -23L-10.5 -33Q0 -37.5 10.5 -33L12 -23Z" fill="#1d1d22" stroke="${OL}" stroke-width="1"/><rect x="-12" y="-26" width="24" height="3" fill="#0d0d8c"/><path d="M-14 -23Q0 -18 14 -23L13 -20.5Q0 -15.5 -13 -20.5Z" fill="#0c0c10"/><circle cx="0" cy="-29.5" r="3" fill="#ffcc00" stroke="${OL}" stroke-width=".6"/>`;
 return s + '</g>';
}
const VENUE = a => { const t = a.type, k = M.kel[a.kel] ? M.kel[a.kel].n : '';
 if (t === 'demo') return 'balaikota'; if (t === 'demomako') return 'mako'; if (t === 'konser' || (k === 'Manahan' && /parkir|pkl|pelajar|pengamen/.test(t))) return 'manahan';
 if (['banjir', 'sungai', 'bangunan', 'kandang', 'drainase', 'gelandangan', 'bakar', 'ternak', 'hewan'].includes(t)) return 'kampung';
 if (['Sudiroprajan', 'Kampung Baru', 'Kepatihan Wetan'].includes(k) && /pkl|parkir|pengemis|pangan/.test(t)) return 'pasar';
 if (t === 'ri7') return 'kediaman'; return 'citywalk'; };
function topScene(a) {
 const t = a.type, night = isNight(), V = VENUE(a), R = (x, y, w, h, c, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${e}/>`;
 const OL = 'stroke="#3a2614" stroke-width="1.5"';
 let s = `<defs><pattern id="pv" width="28" height="28" patternUnits="userSpaceOnUse"><rect width="28" height="28" fill="#cdbf9f"/><path d="M14 0L28 14L14 28L0 14Z" fill="#c2b391"/><path d="M14 4L24 14L14 24L4 14Z" fill="#d6c9ab"/></pattern>
 <pattern id="asp" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#4d5058"/><circle cx="7" cy="9" r="1" fill="#5a5d66"/><circle cx="28" cy="30" r="1.2" fill="#43464d"/></pattern>
 <pattern id="gt" width="16" height="10" patternUnits="userSpaceOnUse"><rect width="16" height="10" fill="#a8502e"/><path d="M0 9.5H16M8 0V10" stroke="#8a3e22" stroke-width="1.2"/></pattern>
 <pattern id="gang" width="24" height="12" patternUnits="userSpaceOnUse"><rect width="24" height="12" fill="#9b968c"/><path d="M0 11.5H24M12 0V6M0 6V12" stroke="#878276" stroke-width="1"/></pattern>
 <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${night ? '#141a44' : '#9fd0ff'}"/><stop offset="1" stop-color="${night ? '#2a2f66' : '#e2f2ff'}"/></linearGradient>
 <linearGradient id="riv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b8fc9"/><stop offset="1" stop-color="#2f5f9a"/></linearGradient>
 <filter id="ds" x="-10%" y="-10%" width="120%" height="140%"><feDropShadow dx="0" dy="4" stdDeviation="3" flood-opacity=".28"/></filter></defs>`;
 s += R(0, 0, 960, 180, 'url(#sky)');
 const ruko = (x, i, w = 124) => { const c = ['#f1dfbd', '#dfe9d6', '#f3cfa6', '#d6dfec', '#f5e7c8', '#e9cdb6'][i % 6], sign = ['TOKO BATIK', 'SERABI NOTOSUMAN', 'KOPI', 'APOTEK', 'TIMLO', 'WEDANGAN', 'FOTOKOPI', 'BENGKEL'][i % 8];
  let r = `<g filter="url(#ds)"><path d="M${x} 72L${x + 18} 22H${x + w - 18}L${x + w} 72Z" fill="url(#gt)" ${OL}/><path d="M${x + w / 2 - 22} 22L${x + w / 2} 6L${x + w / 2 + 22} 22Z" fill="${c}" ${OL}/>`;
  r += `<rect x="${x + 6}" y="70" width="${w - 12}" height="98" fill="${c}" ${OL}/><rect x="${x + 6}" y="70" width="${w - 12}" height="7" fill="${shade(c, -.12)}"/>`;
  for (let k = 0; k < 3; k++) { const wx = x + 14 + k * ((w - 28) / 3); r += `<rect x="${wx}" y="84" width="${(w - 28) / 3 - 8}" height="28" fill="${night ? '#ffd56a' : '#5e7f9c'}" ${OL}/><path d="M${wx} 98H${wx + (w - 28) / 3 - 8}M${wx + ((w - 28) / 3 - 8) / 2} 84V112" stroke="#f4efe2" stroke-width="2"/>`; }
  r += `<rect x="${x + 10}" y="116" width="${w - 20}" height="13" rx="2" fill="${['#c0392b', '#2e7d4f', '#1f5fa8', '#d68a1a'][i % 4]}" ${OL}/><text x="${x + w / 2}" y="126" font-size="8.5" font-weight="800" text-anchor="middle" fill="#fff" font-family="Barlow,sans-serif">${sign}</text>`;
  r += `<rect x="${x + w / 2 - 22}" y="132" width="44" height="36" fill="#6b4423" ${OL}/><path d="M${x + w / 2} 132V168" stroke="#4a2f18" stroke-width="2"/>`;
  for (let k = 0; k < 6; k++) r += `<path d="M${x + 6 + k * (w - 12) / 6} 129h${(w - 12) / 12}l-3 7h-${(w - 12) / 12 - 6}z" fill="${k % 2 ? '#fff' : ['#c0392b', '#2e7d4f', '#1f5fa8'][i % 3]}"/>`;
  return r + '</g>'; };
 let bg = '';
 if (V === 'citywalk' || V === 'manahan' || V === 'kediaman') { for (let i = 0; i < 8; i++) bg += ruko(i * 124 - 20, i + a.id); }
 if (V === 'manahan') bg = `<g filter="url(#ds)"><path d="M-10 40Q480 -30 970 40V168H-10Z" fill="#c0503a" ${OL}/><path d="M-10 70Q480 0 970 70" stroke="#e8e2d0" stroke-width="10" fill="none"/>${Array.from({length: 12}, (_, i) => `<rect x="${i * 82}" y="96" width="40" height="72" fill="#8a3a2a"/>`).join('')}<text x="480" y="150" font-size="26" font-weight="800" text-anchor="middle" fill="#fff" font-family="Barlow Condensed,sans-serif">STADION MANAHAN</text></g>`;
 if (V === 'pasar') bg = `<g filter="url(#ds)"><path d="M120 70L220 10H740L840 70Z" fill="url(#gt)" ${OL}/><rect x="130" y="70" width="700" height="98" fill="#f5f1e6" ${OL}/><rect x="380" y="40" width="200" height="40" fill="#f5f1e6" ${OL}/><text x="480" y="68" font-size="22" font-weight="800" text-anchor="middle" fill="#8a2a1a" font-family="Barlow Condensed,sans-serif">PASAR GEDE</text>${Array.from({length: 7}, (_, i) => `<path d="M${160 + i * 96} 168V110Q${190 + i * 96} 86 ${220 + i * 96} 110V168" fill="#5a3a24" ${OL}/>`).join('')}</g><image href="assets/tugu.png" x="880" y="40" width="70" height="80"/>`;
 if (V === 'balaikota' || V === 'mako') bg = V === 'balaikota' ? `<g filter="url(#ds)"><path d="M220 80L330 20L380 0H580L630 20L740 80Z" fill="#7a3b2a" ${OL}/><path d="M380 0H580L560 20H400Z" fill="#9a4a2a"/><rect x="250" y="80" width="460" height="88" fill="#f3ead2" ${OL}/>${Array.from({length: 8}, (_, i) => `<rect x="${270 + i * 58}" y="84" width="10" height="84" fill="#8a5a32"/>`).join('')}<text x="480" y="128" font-size="20" font-weight="800" text-anchor="middle" fill="#7a3b2a" font-family="Barlow Condensed,sans-serif">BALAIKOTA SURAKARTA</text></g>` : `<g filter="url(#ds)"><rect x="200" y="30" width="560" height="138" fill="#8bc34a" ${OL}/><rect x="200" y="30" width="560" height="22" fill="#689f38"/><rect x="380" y="60" width="200" height="30" fill="#fff"/><text x="480" y="82" font-size="20" font-weight="800" text-anchor="middle" fill="#1b5e20" font-family="Barlow Condensed,sans-serif">SATPOL PP</text>${Array.from({length: 6}, (_, i) => `<rect x="${230 + i * 90}" y="100" width="50" height="56" fill="#33691e"/>`).join('')}<image href="assets/logo.png" x="330" y="56" width="34" height="42"/></g>`;
 if (V === 'kediaman') bg += `<g filter="url(#ds)"><rect x="500" y="60" width="260" height="108" fill="#f6f1e6" ${OL}/><path d="M480 60L630 6L780 60Z" fill="url(#gt)" ${OL}/><rect x="600" y="104" width="60" height="64" fill="#5a3a20"/><rect x="470" y="150" width="320" height="18" fill="#6b6b6b"/>${Array.from({length: 16}, (_, i) => `<rect x="${474 + i * 20}" y="140" width="4" height="28" fill="#333"/>`).join('')}</g>`;
 if (V === 'kampung') { bg = ''; for (let i = 0; i < 6; i++) { const x = i * 170 - 20; bg += `<g filter="url(#ds)"><path d="M${x} 80L${x + 80} 30L${x + 160} 80Z" fill="url(#gt)" ${OL}/><rect x="${x + 10}" y="80" width="140" height="88" fill="${['#e8dcc0', '#d9e6d0', '#f0d6b8'][i % 3]}" ${OL}/><rect x="${x + 30}" y="100" width="30" height="24" fill="#5e7f9c" ${OL}/><rect x="${x + 90}" y="110" width="34" height="58" fill="#6b4423" ${OL}/></g>`; }
  bg += Array.from({length: 48}, (_, i) => `<rect x="${i * 20}" y="160" width="3" height="14" fill="#c9a86a"/>`).join('') + R(0, 166, 960, 3, '#c9a86a'); }
 s += bg;
 if (V === 'kampung') { s += R(0, 174, 960, 120, 'url(#gang)') + R(0, 294, 960, 26, '#7a8a5a') + R(0, 320, 960, 220, 'url(#riv)') + `<path d="M0 340Q60 332 120 340T240 340T360 340T480 340T600 340T720 340T840 340T960 340" stroke="#a8c8ef" stroke-width="2" fill="none" opacity=".7" class="wave"/><path d="M0 400Q80 392 160 400T320 400T480 400T640 400T800 400T960 400" stroke="#a8c8ef" stroke-width="2" fill="none" opacity=".5"/><text x="900" y="520" font-size="14" fill="#cfe6ff" text-anchor="end" font-family="Barlow,sans-serif" font-weight="700">Kali Pepe / Bengawan Solo</text>`;
  s += `<g filter="url(#ds)"><rect x="40" y="300" width="160" height="18" fill="#8a8a8a" ${OL}/><rect x="40" y="296" width="160" height="5" fill="#b0b0b0"/></g>`; }
 else {
  s += R(0, 168, 960, 140, 'url(#pv)') + R(0, 226, 960, 7, '#e3c24a') + R(0, 300, 960, 12, '#e8e8e2') + R(0, 312, 960, 4, '#8a8a8a') + R(0, 316, 960, 190, 'url(#asp)');
  const rail = V === 'citywalk';
  if (rail) { s += R(0, 352, 960, 4, '#a7adb5') + R(0, 380, 960, 4, '#a7adb5'); for (let x = 0; x < 960; x += 22) s += R(x, 348, 8, 40, '#6b5a47'); }
  for (let x = 0; x < 960; x += 80) s += R(x, 440, 44, 5, '#eee');
  s += R(0, 506, 960, 34, 'url(#pv)');
  for (const x of [70, 330, 900]) s += `<ellipse cx="${x + 8}" cy="262" rx="46" ry="15" fill="#000" opacity=".18"/><circle cx="${x}" cy="210" r="42" fill="#276b32" stroke="#1a4a22" stroke-width="2"/><circle cx="${x - 16}" cy="198" r="24" fill="#3d9147"/><circle cx="${x + 18}" cy="220" r="20" fill="#2f7d3a"/><circle cx="${x - 6}" cy="192" r="8" fill="#5cb85c" opacity=".7"/>`;
  for (const x of [210, 470, 760]) s += `<g filter="url(#ds)"><rect x="${x - 3}" y="198" width="6" height="98" fill="#1f4d2e"/><path d="M${x - 14} 198H${x + 14}" stroke="#1f4d2e" stroke-width="3"/><rect x="${x - 19}" y="184" width="12" height="16" rx="3" fill="${night ? '#fff3b0' : '#f3efd9'}" stroke="#1f4d2e" stroke-width="2.5"/><rect x="${x + 7}" y="184" width="12" height="16" rx="3" fill="${night ? '#fff3b0' : '#f3efd9'}" stroke="#1f4d2e" stroke-width="2.5"/>${night ? `<circle cx="${x}" cy="192" r="36" fill="#fff3b0" opacity=".2"/>` : ''}</g>`;
  if (rail) s += `<g class="traf3"><rect x="0" y="334" width="230" height="42" rx="10" fill="#7a1f2a" ${OL}/><rect x="0" y="334" width="230" height="10" rx="5" fill="#e8d5a8"/>${Array.from({length: 6}, (_, i) => `<rect x="${16 + i * 36}" y="348" width="24" height="16" rx="3" fill="#bfe0ff"/>`).join('')}<text x="115" y="373" font-size="9" font-weight="800" text-anchor="middle" fill="#ffe7a8" font-family="Barlow,sans-serif">RAILBUS BATARA KRESNA</text></g>`;
  s += `<g class="traf1"><rect x="0" y="392" width="150" height="42" rx="8" fill="#e8771a" ${OL}/><rect x="8" y="398" width="134" height="14" rx="3" fill="#bfe0ff"/><rect x="0" y="418" width="150" height="6" fill="#fff"/><text x="75" y="432" font-size="9" font-weight="800" text-anchor="middle" fill="#fff" font-family="Barlow,sans-serif">BATIK SOLO TRANS</text><circle cx="28" cy="436" r="7" fill="#111"/><circle cx="122" cy="436" r="7" fill="#111"/></g>`;
  s += `<g class="traf2"><path d="M0 470h28l8 -14h14v22h-50z" fill="#2c7a4a" ${OL}/><circle cx="8" cy="480" r="6" fill="#111"/><circle cx="44" cy="480" r="6" fill="#111"/><rect x="2" y="452" width="22" height="16" rx="6" fill="#e8d5a8" ${OL}/><text x="26" y="466" font-size="7" fill="#fff" font-family="Barlow,sans-serif">becak</text></g>`;
  s += `<g transform="translate(60 360)" filter="url(#ds)"><rect width="150" height="64" rx="12" fill="#f2f2f2" ${OL}/><rect y="28" width="150" height="10" fill="#0d0d8c"/><rect x="100" y="8" width="40" height="48" rx="6" fill="#9fc3e6" ${OL}/><rect x="56" y="-6" width="12" height="8" fill="#ff3b3b" class="blinkA"/><rect x="72" y="-6" width="12" height="8" fill="#3b6bff" class="blinkB"/><text x="50" y="52" font-size="13" font-weight="800" text-anchor="middle" fill="#0d0d8c" font-family="Barlow,sans-serif">SATPOL PP</text></g>`;
 }
 if (V === 'kampung') s += `<g transform="translate(40 240)" filter="url(#ds)"><rect width="120" height="52" rx="10" fill="#f2f2f2" ${OL}/><rect y="22" width="120" height="8" fill="#0d0d8c"/><rect x="58" y="-6" width="10" height="7" fill="#ff3b3b" class="blinkA"/><rect x="70" y="-6" width="10" height="7" fill="#3b6bff" class="blinkB"/></g>`;
 // objek pelanggaran
 const hik = (x, y) => `<g transform="translate(${x} ${y})" filter="url(#ds)"><rect x="-34" y="-8" width="68" height="34" rx="4" fill="#8a5a2b" ${OL}/><rect x="-38" y="-30" width="76" height="26" rx="4" fill="#e8612c" ${OL}/><text x="0" y="-12" font-size="11" font-weight="800" text-anchor="middle" fill="#fff" font-family="Barlow,sans-serif">HIK</text><rect x="-28" y="0" width="56" height="10" fill="#f2e1c0"/><circle cx="-22" cy="28" r="6" fill="#222"/><circle cx="22" cy="28" r="6" fill="#222"/></g>`;
 const flag = (x, P) => { const em = {padi: `<path d="M0 -6V6M0 -4l-4 -3M0 -1l-4 -3M0 2l-4 -3M0 -4l4 -3M0 -1l4 -3" stroke="${P.c[1]}" stroke-width="1.6" fill="none"/>`, ombak: `<path d="M-8 2q4 -6 8 0t8 0" stroke="${P.c[1]}" stroke-width="2.2" fill="none"/>`, pelangi: `<path d="M-8 4a8 8 0 0 1 16 0" stroke="${P.c[1]}" stroke-width="2.5" fill="none"/>`, bambu: `<path d="M-2 -7V7M3 -7V7M-2 -2H3M-2 3H3" stroke="${P.c[1]}" stroke-width="2" fill="none"/>`, mentari: `<circle r="4" fill="${P.c[1]}"/>`}[P.ic];
  return `<g transform="translate(${x} 196)"><rect x="-1.5" y="0" width="3" height="104" fill="#555"/><g class="flagw"><path d="M1.5 2H44Q40 13 44 24H1.5Z" fill="${P.c[0]}" ${OL}/><g transform="translate(18 13)">${em}</g><text x="23" y="34" font-size="7" font-weight="800" text-anchor="middle" fill="#222" font-family="Barlow,sans-serif">${P.k}</text></g></g>`; };
 let obj = '';
 if (/pkl|takjil/.test(t)) obj = hik(700, 250) + hik(820, 262) + `<rect x="600" y="252" width="18" height="14" rx="3" fill="#1f6fd6"/><rect x="760" y="282" width="18" height="14" rx="3" fill="#1f6fd6"/>`;
 else if (t === 'coffee') { for (let i = 0; i < 4; i++) obj += `<g transform="translate(${640 + i * 70} ${244 + (i % 2) * 34})" filter="url(#ds)"><circle r="26" fill="${['#2e7d4f', '#c0392b'][i % 2]}" ${OL}/><path d="M-26 0H26M0 -26V26M-18 -18L18 18M18 -18L-18 18" stroke="#fff" stroke-width="1.2" opacity=".6"/><rect x="-36" y="12" width="12" height="12" rx="3" fill="#4a3a2a"/><rect x="24" y="12" width="12" height="12" rx="3" fill="#4a3a2a"/></g>`; obj += `<g filter="url(#ds)"><rect x="880" y="200" width="60" height="90" rx="6" fill="#3a2a1a" ${OL}/><text x="910" y="230" font-size="10" font-weight="800" text-anchor="middle" fill="#ffcc80" font-family="Barlow,sans-serif">KOPI</text></g>`; }
 else if (t === 'parkir') { for (let i = 0; i < 7; i++) obj += `<g transform="translate(${580 + i * 46} 262)" filter="url(#ds)"><rect x="-8" y="-24" width="16" height="48" rx="7" fill="${['#c0392b', '#2c3e50', '#16a085', '#7f8c8d'][i % 4]}" ${OL}/><rect x="-10" y="-30" width="20" height="6" rx="3" fill="#222"/></g>`; }
 else if (['reklame', 'atribut'].includes(t)) { const P = PARTAI.find(p => p.n === a.org) || PARTAI[a.id % PARTAI.length];
  obj = `<g id="baliho" filter="url(#ds)"><rect x="726" y="170" width="8" height="100" fill="#666"/><rect x="650" y="106" width="160" height="84" fill="${t === 'atribut' ? P.c[0] : '#fafafa'}" ${OL}/>${t === 'atribut' ? `<text x="730" y="140" font-size="13" font-weight="800" text-anchor="middle" fill="${P.c[1]}" font-family="Barlow Condensed,sans-serif">${P.n.toUpperCase()}</text><text x="730" y="168" font-size="12" text-anchor="middle" fill="${P.c[1]}" font-family="Barlow,sans-serif">(partai fiktif)</text>` : '<rect x="662" y="118" width="136" height="16" fill="#d33"/><rect x="662" y="146" width="100" height="8" fill="#888"/><rect x="662" y="162" width="120" height="8" fill="#888"/><text x="730" y="184" font-size="9" text-anchor="middle" fill="#555" font-family="Barlow,sans-serif">PROMO DISKON 50%</text>'}</g>`;
  if (t === 'atribut') for (let i = 0; i < 5; i++) obj += flag(560 + i * 74, P); }
 else if (['sampah', 'bakar', 'sungai'].includes(t)) obj = `<g filter="url(#ds)"><ellipse cx="720" cy="270" rx="70" ry="30" fill="#6a6040"/><circle cx="690" cy="262" r="12" fill="#2a7a4a"/><circle cx="730" cy="258" r="10" fill="#c0392b"/><rect x="744" y="262" width="18" height="16" fill="#eee"/></g>${t === 'bakar' ? '<g class="smoke"><circle cx="720" cy="230" r="22" fill="#999" opacity=".5"/><circle cx="736" cy="196" r="28" fill="#aaa" opacity=".4"/></g><path d="M706 262Q716 236 728 262Z" fill="#ff7a1a"/>' : ''}`;
 else if (['bangunan', 'gazebo', 'drainase', 'rumija', 'kandang'].includes(t)) obj = `<g filter="url(#ds)"><rect x="640" y="200" width="160" height="96" fill="#8a7a5a" ${OL}/><path d="M630 200L720 160L810 200Z" fill="#5a6a7a" ${OL}/><rect x="700" y="236" width="34" height="60" fill="#4a3a2a"/></g>`;
 else if (['hewan', 'ternak'].includes(t)) for (let i = 0; i < 3; i++) obj += `<g class="wob" transform="translate(${620 + i * 80} ${266 - (i % 2) * 20})"><ellipse rx="20" ry="12" fill="${['#f0a040', '#fff', '#555'][i]}" ${OL}/><circle cx="20" cy="-8" r="9" fill="${['#f0a040', '#fff', '#555'][i]}" ${OL}/><path d="M14 -16l3 -6l3 6M22 -16l3 -6l3 6" fill="${['#f0a040', '#fff', '#555'][i]}"/></g>`;
 else if (t === 'gelandangan') obj = `<rect x="640" y="250" width="110" height="22" rx="10" fill="#7a6a5a" ${OL}/><circle cx="650" cy="252" r="11" fill="#d9a074" ${OL}/><rect x="760" y="240" width="30" height="26" rx="6" fill="#4a5a7a" ${OL}/>`;
 else if (t === 'pohon') obj = `<g transform="rotate(-8 600 360)" filter="url(#ds)"><rect x="420" y="350" width="320" height="22" rx="8" fill="#5a3d24" ${OL}/><circle cx="760" cy="350" r="52" fill="#2f7a3a"/><circle cx="720" cy="330" r="36" fill="#3c8f45"/></g>`;
 else if (t === 'banjir') obj = R(0, 200, 960, 340, '#3a6fb0', 'opacity=".55"');
 else if (t === 'kebakaran') obj = `<g class="fire"><path d="M640 168Q650 90 690 120Q700 60 740 110Q760 70 780 168Z" fill="#ff6a1a"/><path d="M670 168Q680 120 700 140Q716 110 740 168Z" fill="#ffd34d"/></g><g transform="translate(560 400)" filter="url(#ds)"><rect width="200" height="60" rx="8" fill="#d42a2a" ${OL}/><text x="100" y="36" font-size="14" font-weight="800" text-anchor="middle" fill="#fff" font-family="Barlow,sans-serif">DAMKAR</text><circle cx="40" cy="62" r="12" fill="#111"/><circle cx="160" cy="62" r="12" fill="#111"/></g>`;
 else if (['pengamen', 'sulak', 'silver', 'pengemis', 'tawuran', 'ri7', 'ormas', 'serang', 'ancam'].includes(t)) obj = `<g filter="url(#ds)"><rect x="868" y="200" width="8" height="110" fill="#333"/><rect x="856" y="150" width="32" height="60" rx="6" fill="#222" ${OL}/><circle cx="872" cy="164" r="8" fill="#ff3b3b"/><circle cx="872" cy="182" r="8" fill="#553"/><circle cx="872" cy="198" r="8" fill="#353"/></g>`;
 let crowd = '';
 const cc = ['#c0392b', '#2c3e50', '#f1c40f', '#8e44ad', '#16a085', '#e67e22'];
 if (['demo', 'demomako', 'ormas', 'konser', 'vvip', 'tawuran', 'ri7', 'takjil'].includes(t)) { for (let i = 0; i < 10; i++) crowd += `<g transform="translate(${600 + (i % 5) * 56} ${232 + Math.floor(i / 5) * 46}) scale(1.25)">${chibi({uni: ['ormas', 'demomako'].includes(t) ? ['#1f1f1f', '#3a1f4a'][i % 2] : cc[i % 6], skin: ['#e0a878', '#c98d5e', '#d9a074'][i % 3], hij: i === 3 ? '#5a3a6a' : null})}</g>`;
  if (['demo', 'demomako', 'ormas'].includes(t)) crowd += `<g filter="url(#ds)"><rect x="610" y="196" width="230" height="30" fill="#fff" ${OL}/><text x="725" y="216" font-size="13" font-weight="800" text-anchor="middle" fill="#c0392b" font-family="Barlow Condensed,sans-serif">${t === 'ormas' ? (a.org || 'ORMAS').toUpperCase() + ' MENOLAK PENERTIBAN' : 'EVALUASI PENERTIBAN!'}</text></g>`; }
 if (t === 'banjir') for (let i = 0; i < 4; i++) crowd += `<g class="res" transform="translate(${660 + i * 50} 250) scale(1.3)">${chibi({uni: cc[i], skin: '#d9a074', hij: i === 1 ? '#7a3b5a' : null})}</g>`;
 return {bg: s + obj, crowd, night};
}

const SPOT = {x: 640, y: 248};
function vioLook(a) {
 const t = a.type;
 if (t === 'pelajar' || t === 'tawuran') return {uni: '#f4f4f4', pants: '#6a7a8a', skin: '#e0a878'};
 if (t === 'silver') return {uni: '#b8c0cc', pants: '#9aa3b0', skin: '#b8c0cc', hair: '#9aa3b0'};
 if (t === 'coffee') return {uni: '#2b2b2b', pants: '#444', skin: '#e0a878'};
 if (/ibu|Bu /i.test(a.who || '')) return {uni: '#b04a6a', pants: '#3a2a3a', hij: '#7a3b5a', skin: '#d9a074'};
 if (a.tier >= 3) return {uni: '#1f1f1f', pants: '#2a2a2a', skin: '#c98d5e'};
 return {uni: pick(['#c0392b', '#2c7a4a', '#d68a1a', '#3a6ea5']), pants: '#2d2d33', skin: pick(['#e0a878', '#c98d5e'])};
}
const EMO = {
 marah: {c: '#e8403a', t: '#!', d: 'Marah'}, kesal: {c: '#ff8a3c', t: '~', d: 'Kesal'}, sedih: {c: '#4f9dff', t: '…', d: 'Sedih'}, takut: {c: '#9b59b6', t: '!!', d: 'Takut'},
 bingung: {c: '#ffcc00', t: '?', d: 'Bingung'}, menurut: {c: '#3ec46d', t: '✓', d: 'Menurut'}, terima: {c: '#ff6fa8', t: '♥', d: 'Berterima kasih'}, apresiasi: {c: '#ffb000', t: '★', d: 'Mengapresiasi'}, peduli: {c: '#ff6fa8', t: '♥', d: 'Peduli'}};
const VLINE = [
 [['bingung', 'Oh, nggih Pak? Ngapunten, saya belum tahu aturannya.'], ['bingung', 'Lho, di sini nggak boleh to, Pak? Saya kira boleh.']],
 [['sedih', 'Lha saya cuma cari makan, Pak... anak saya tiga masih sekolah.'], ['sedih', 'Pak, tolong... dagangan saya belum laku dari pagi.']],
 [['kesal', 'Kemarin juga di sini nggak apa-apa kok! Kenapa cuma saya yang ditegur?'], ['kesal', 'Yang lain juga jualan di sini, Pak. Kok saya terus?']],
 [['marah', 'Saya ini anggota organisasi, Pak. Jangan main-main sama kami!'], ['marah', 'Teman-teman saya banyak. Sekali telepon semua datang ke sini!']],
 [['marah', 'Saya kenal orang dewan, Pak. Nanti saya laporkan Bapak!'], ['marah', 'Bapak tahu saya ini siapa? Saya kader partai!']],
 [['marah', 'Sudah berkali-kali ditegur, saya tetap di sini! Mau apa?!'], ['marah', 'Silakan angkut saja, besok saya balik lagi!']]];
function fieldModal(a, op) {
 const T = AT[a.type], L = T.L, rec = recIdx(a), g = S.regu.find(x => x.id === op.regu[0]), sc = topScene(a);
 const hasVio = T.g !== 'linmas' && T.g !== 'pam' && a.tier >= 0;
 const vl = vioLook(a);
 const offs = [{hij: null}, {hij: '#2f3a2b'}, {hij: null}, {hij: null}].slice(0, clamp(Math.ceil(op.pers / 3), 2, 4));
 let svgS = `<svg id="rpg" viewBox="0 0 960 540" xmlns="http://www.w3.org/2000/svg">${sc.bg}<g id="gFx"></g>`;
 if (hasVio) svgS += `<g id="vio" transform="translate(${SPOT.x} ${SPOT.y}) scale(1.7)">${chibi({...vl, id: 'vioC'})}</g>`;
 svgS += sc.crowd;
 if (hasVio) svgS += `<g id="wrg" transform="translate(880 262) scale(1.5)">${chibi({uni: pick(['#e67e22', '#16a085', '#8e44ad']), skin: '#e0a878', hij: Math.random() < .5 ? '#5a3a6a' : null})}</g>`;
 offs.forEach((o, i) => { svgS += `<g class="off" data-i="${i}" transform="translate(${150 + i * 30} ${330 + (i % 2) * 18}) scale(1.7)">${chibi({off: 1, uni: '#6a6450', cap: i === 0 ? 'baret' : o.hij ? null : 'baret', hij: o.hij, pti: false, skin: ['#d9a074', '#e0a878', '#c98d5e', '#d39a6c'][i]})}</g>`; });
 svgS += `<g id="gTop"></g>${sc.night ? '<rect width="960" height="540" fill="#0a1240" opacity=".28" pointer-events="none"/>' : ''}</svg>`;
 S.spd = 0;
 modal(`<div class="rpgbar"><span>${T.khusus ? '★ ' : ''}${esc(T.n)}</span><span class="sm">Kel. ${esc(M.kel[a.kel].n)} · ${op.regu.join('+')} · ${op.pers} personil · ${T.ps}</span></div><div class="rpgw">${svgS}<div class="dlg" id="dlg"></div></div>`, () => {});
 $('#mod').classList.add('rpgmod');
 const svgEl = $('#rpg'), offEls = [...svgEl.querySelectorAll('.off')];
 const emo = (who, kind) => { const el = svgEl.querySelector('#' + who); if (!el) return; const E = EMO[kind], m = /translate\(([-\d.]+)[ ,]+([-\d.]+)\)/.exec(el.getAttribute('transform')); const x = +m[1], y = +m[2];
  svgEl.querySelectorAll('.emo-' + who).forEach(n => n.remove());
  svgEl.querySelector('#gTop').insertAdjacentHTML('beforeend', `<g class="emo emo-${who}" transform="translate(${x + 18} ${y - 78})"><path d="M-17 -15H17Q22 -15 22 -10V8Q22 13 17 13H4L-2 21L-3 13H-17Q-22 13 -22 8V-10Q-22 -15 -17 -15Z" fill="#fff" stroke="${E.c}" stroke-width="3"/><text y="6" text-anchor="middle" font-size="18" font-weight="900" fill="${E.c}" font-family="Barlow,sans-serif">${E.t}</text><text y="31" text-anchor="middle" font-size="10" font-weight="800" fill="#fff" stroke="#000" stroke-width="2.6" paint-order="stroke" font-family="Barlow,sans-serif">${E.d}</text></g>`);
  const c = el.querySelector('.chb'); if (c) { c.classList.remove('shake', 'hop'); void c.getBBox(); if (kind === 'marah' || kind === 'kesal') c.classList.add('shake'); else if (['terima', 'apresiasi', 'menurut', 'peduli'].includes(kind)) c.classList.add('hop'); } };
 const wait = ms => new Promise(r => setTimeout(r, ms));
 const pos = el => { const m = /translate\(([-\d.]+)[ ,]+([-\d.]+)\)/.exec(el.getAttribute('transform')); return [+m[1], +m[2]]; };
 const moveTo = (el, x, y, ms) => new Promise(res => { const [x0, y0] = pos(el), sc2 = / scale\([^)]+\)/.exec(el.getAttribute('transform')); const t0 = performance.now(); el.classList.add('walking');
  const f = now => { const u = Math.min(1, (now - t0) / ms), e = u < .5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2; el.setAttribute('transform', `translate(${x0 + (x - x0) * e} ${y0 + (y - y0) * e})${sc2 ? sc2[0] : ''}`); if (u < 1) requestAnimationFrame(f); else { el.classList.remove('walking'); res(); } }; requestAnimationFrame(f); });
 const dlg = $('#dlg');
 const PORT = {danru: bust(g.b, 86), vio: `<svg viewBox="-20 -40 40 40" width="86" height="86">${chibi(vl)}</svg>`, wrg: `<svg viewBox="-20 -40 40 40" width="86" height="86">${chibi({uni: '#16a085', skin: '#e0a878'})}</svg>`, nar: '<img src="assets/logo.png" alt="" style="width:62px">'};
 let skipType = false;
 const say = (who, name, text) => new Promise(res => {
  dlg.innerHTML = `<div class="pt">${PORT[who]}</div><div class="tx"><div class="nm">${name}</div><div class="ln"></div><div class="nx">▼</div></div>`;
  const ln = dlg.querySelector('.ln'); let i = 0; skipType = false;
  const tick = () => { if (skipType) i = text.length; ln.textContent = text.slice(0, i); if (i % 6 === 0 && i < text.length) SND.play('blip'); if (i < text.length) { i += 2; setTimeout(tick, 22); } else { dlg.querySelector('.nx').style.visibility = 'visible'; dlg.onclick = () => { dlg.onclick = null; res(); }; } };
  dlg.onclick = () => { skipType = true; }; tick();
 });
 const choose = (who, name, q, opts, hintIdx) => new Promise(res => {
  dlg.onclick = null;
  dlg.innerHTML = `<div class="pt">${PORT[who]}</div><div class="tx"><div class="nm">${name}</div><div class="ln">${q}</div><div class="ch">${opts.map((o, i) => `<button data-i="${i}"><span class="cur">▶</span>${esc(o)}${S.hint && i === hintIdx ? ' <span class="tag" style="background:#ffcc00;color:#111">SARAN</span>' : ''}</button>`).join('')}</div></div>`;
  const bs = [...dlg.querySelectorAll('[data-i]')]; let k = 0; const hi = () => bs.forEach((b, i) => b.classList.toggle('on', i === k)); hi();
  bs.forEach(b => { b.onmouseenter = () => { k = +b.dataset.i; hi(); }; b.onclick = e => { e.stopPropagation(); document.removeEventListener('keydown', kd); res(+b.dataset.i); }; });
  const kd = e => { if (e.key === 'ArrowDown') { k = (k + 1) % bs.length; hi(); e.preventDefault(); } else if (e.key === 'ArrowUp') { k = (k - 1 + bs.length) % bs.length; hi(); e.preventDefault(); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); document.removeEventListener('keydown', kd); res(k); } };
  document.addEventListener('keydown', kd); bs[0].focus();
 });
 const fx = h => { svgEl.querySelector('#gTop').insertAdjacentHTML('beforeend', h); };
 const danru = `Danru ${g.danru}`, vName = a.who || 'Pelanggar';
 (async () => {
  await say('nar', 'Lokasi kejadian', sceneText(a));
  // petugas berjalan menuju lokasi
  await Promise.all(offEls.map((el, i) => moveTo(el, (hasVio ? SPOT.x - 110 : 560) - i * 34, 236 + (i % 2) * 34 + (i > 1 ? 20 : 0), 1700 + i * 120)));
  let ap, approachOK = true, harshAp = false;
  if (hasVio) {
   const k = TIER[a.tier].k;
   await say('danru', danru, T.soc ? 'Nuwun sewu, Bapak/Ibu. Kami dari Satpol PP Kota Surakarta. Boleh kami bicara sebentar?' : `Nuwun sewu, kami dari Satpol PP Kota Surakarta. Kegiatan ini melanggar ${T.ps} Perda 5/2025.`);
   { const [em, ln] = pick(VLINE[a.tier]); emo('vio', em); await say('vio', vName, ln); }
   ap = await choose('danru', danru, `Profil pelanggar: <b style="color:${TIER[a.tier].col}">${TIER[a.tier].n}</b>. Pilih pendekatan:`, APPR, BEST(k));
   const best = BEST(k), e = ap === 2 && !op.stk.some(x => x === 'polresta' || x === 'kodim') ? 3 : ap;
   approachOK = e === best; harshAp = e > best;
   if (e === best) { emo('vio', k >= 3 ? 'menurut' : 'terima'); await say('vio', vName, k >= 3 ? pick(['Hmm... ya sudah, kalau Pak Lurah juga bilang begitu, saya ikut aturan.', 'Baiklah, Pak. Saya hormati aturannya, asal semua diperlakukan sama.']) : k === 2 ? 'Ya sudah, Pak... saya ngerti. Tapi tolong yang lain juga ditertibkan.' : pick(['Nggih, Pak. Matur nuwun sudah dijelaskan baik-baik.', 'Oh begitu... nggih, saya paham sekarang, Pak.'])); }
   else if (e < best) { emo('vio', 'kesal'); await say('vio', vName, pick(['Halah, cuma ngomong saja to? Saya nggak mau pindah!', 'Sudah, Pak, nanti saja. Saya sibuk.'])); }
   else { emo('vio', 'marah'); emo('wrg', 'takut'); await say('vio', vName, pick(['Lho, kok kasar begitu, Pak?! Saya rekam ini, biar viral!', 'Jangan dorong-dorong, Pak! Saya juga manusia!'])); }
  } else {
   await say('danru', danru, T.g === 'linmas' ? 'Lokasi sudah kami amankan. Mohon arahan tindakan, Komandan.' : T.g === 'pam' ? 'Personil sudah di posisi. Mohon arahan pengamanan.' : 'Kami sudah di lokasi. Mohon arahan.');
  }
  if (hasVio && a.tier >= 1 && !T.soc && T.g !== 'konflik' && Math.random() < (a.tier >= 2 ? .4 : .22)) {
   const amt = pick([100000, 200000, 300000, 500000]) * (a.tier >= 3 ? 2 : 1);
   emo('vio', 'menurut');
   await say('vio', vName, pick([`Pak, sudahlah... ini ada sedikit uang rokok ${rp(amt)}. Nggak usah diproses ya, Pak.`, `Begini saja, Pak. Saya titip ${rp(amt)} buat anak-anak regu. Besok saya pindah sendiri, nggak usah pakai surat-suratan.`, `Pak Danru, kita kan sama-sama cari makan. ${rp(amt)} cukup to? Lapak saya jangan diangkut.`]));
   const sc = await choose('danru', danru, `<b style="color:#ffcc00">Pelanggar menyodorkan amplop ${rp(amt)}.</b> Sikap Anda:`, ['Tolak tegas: "Maaf, kami tidak menerima apa pun. Proses tetap sesuai Perda."', 'Tolak, catat sebagai upaya suap di berita acara & laporkan ke pimpinan', 'Terima amplopnya'], 0);
   op.suap = sc === 2 ? 'terima' : sc === 1 ? 'lapor' : 'tolak'; op.suapAmt = amt;
   if (sc === 2) { emo('vio', 'apresiasi'); await say('vio', vName, 'Nah, gitu dong, Pak. Saling bantu.'); emo('wrg', 'kesal'); await say('wrg', 'Warga yang melihat', '(diam-diam merekam dengan ponsel)...'); }
   else { emo('vio', 'kesal'); await say('vio', vName, sc === 1 ? 'Lho, kok malah dicatat segala, Pak... ya sudah, ya sudah.' : 'Ya sudah, Pak. Galak amat...'); emo('wrg', 'apresiasi'); await say('wrg', 'Warga yang melihat', 'Wah, petugasnya bersih. Salut, Pak!'); }
  }
  const ci = await choose('danru', danru, `Riwayat: ${histTxt(a)}. Pilih tindakan / sanksi:`, L, rec);
  const sank = L[ci];
  // animasi tindakan
  const o0 = offEls[0], [ox, oy] = pos(o0);
  if (/PPNS|Denda|SP\d|tertulis|pernyataan/i.test(sank) && hasVio) {
   const lbl = /PPNS/.test(sank) ? 'BAP' : /Denda/.test(sank) ? 'Rp' : (sank.match(/SP\d/) || ['SURAT'])[0];
   await moveTo(o0, SPOT.x - 44, SPOT.y, 600);
   fx(`<g id="paper" transform="translate(${SPOT.x - 30} ${SPOT.y - 10})"><rect width="26" height="32" rx="2" fill="#fff" stroke="#333" stroke-width="1.5"/><rect x="4" y="6" width="18" height="3" fill="#999"/><rect x="4" y="12" width="18" height="3" fill="#999"/><text x="13" y="27" font-size="9" font-weight="800" text-anchor="middle" fill="#c0392b" font-family="Barlow,sans-serif">${lbl}</text></g>`);
   SND.play('paper'); await moveTo(svgEl.querySelector('#paper'), SPOT.x + 6, SPOT.y - 14, 900);
   await say('danru', danru, /pernyataan/.test(sank) ? 'Mohon tanda tangani surat pernyataan tidak mengulangi pelanggaran ini, nggih.' : /PPNS/.test(sank) ? 'Berkas pelanggaran kami limpahkan ke PPNS untuk proses lebih lanjut.' : /Denda/.test(sank) ? 'Ini ketetapan denda administratif sesuai Perda.' : `Ini ${sank.toLowerCase()}. Mohon segera dipatuhi.`);
  } else if (/Pencopotan|Pembongkaran|angkut|kondisi semula|Mengembalikan|Membersihkan|Penertiban|Pengangkutan|Sterilisasi|paksa/i.test(sank)) {
   fx(`<g id="truk" transform="translate(1000 400)"><rect width="190" height="70" rx="8" fill="#3f5a32"/><rect x="150" y="-20" width="56" height="44" rx="4" fill="#eee"/><text x="70" y="44" font-size="15" font-weight="800" fill="#ffcc00" font-family="Barlow,sans-serif">SATPOL PP</text><circle cx="40" cy="72" r="13" fill="#111"/><circle cx="150" cy="72" r="13" fill="#111"/></g>`);
   SND.play('truck'); await moveTo(svgEl.querySelector('#truk'), 600, 400, 1200);
   const target = svgEl.querySelector('#baliho') || svgEl.querySelector('#rpg > g:not(.off):not(#vio)');
   offEls.slice(0, 2).forEach((el, i) => moveTo(el, 690 + i * 60, 270, 700));
   await wait(700);
   fx(`<g id="haul" transform="translate(0 0)"><rect x="660" y="230" width="90" height="40" rx="4" fill="#8a5a2b" opacity=".95"/></g>`);
   if (svgEl.querySelector('#baliho')) svgEl.querySelector('#baliho').style.opacity = .15;
   await moveTo(svgEl.querySelector('#haul'), -40, 170, 900);
   await say('danru', danru, /reklame|atribut/.test(a.type) ? 'Reklame / atribut tanpa izin kami copot dan angkut ke Mako.' : 'Barang kami amankan dan angkut ke Mako. Bisa diambil setelah mengurus surat pernyataan.');
   moveTo(svgEl.querySelector('#truk'), -260, 400, 1400);
  } else if (/Penghentian|penyegelan|Pembekuan|Pencabutan|Pembatasan/i.test(sank)) {
   fx(`<g opacity="0" id="seal"><path d="M560 80L800 170" stroke="#e8403a" stroke-width="14"/><path d="M560 80L800 170" stroke="#fff" stroke-width="14" stroke-dasharray="20 20"/><path d="M560 170L800 80" stroke="#e8403a" stroke-width="14"/><path d="M560 170L800 80" stroke="#fff" stroke-width="14" stroke-dasharray="20 20"/><rect x="630" y="108" width="100" height="34" fill="#0d0d8c"/><text x="680" y="131" font-size="15" font-weight="800" text-anchor="middle" fill="#ffcc00" font-family="Barlow,sans-serif">DISEGEL</text></g>`);
   const sl = svgEl.querySelector('#seal'); sl.style.transition = 'opacity .6s'; await wait(50); sl.style.opacity = 1; await wait(700);
   await say('danru', danru, `Kegiatan dihentikan: ${sank.toLowerCase()}. Silakan mengurus izin di DPMPTSP.`);
  } else if (/Pembinaan|rujuk|Penjangkauan|Antar|Evakuasi/i.test(sank) && hasVio) {
   await say('danru', danru, 'Mari ikut kami, nggih. Kami antar ke Dinas Sosial untuk pembinaan.');
   const v = svgEl.querySelector('#vio'); await Promise.all([moveTo(v, 230, 330, 1500), ...offEls.map((el, i) => moveTo(el, 200 + i * 36, 300 + (i % 2) * 30, 1500))]);
  } else if (/Evakuasi/.test(sank)) {
   svgEl.querySelectorAll('.res').forEach((el, i) => moveTo(el, 120 + i * 40, 230, 1800));
   await say('danru', danru, 'Warga lansia dan anak-anak dievakuasi lebih dulu. Hati-hati, nggih!');
  } else {
   await say('danru', danru, T.g === 'pam' ? 'Siap! Personil membentuk barisan pengamanan.' : 'Baik, kami sampaikan teguran dan edukasi. Terima kasih atas kerja samanya.');
   if (T.g === 'pam') offEls.forEach((el, i) => moveTo(el, 560 + i * 40, 300, 800));
  }
  // hasil
  const r = resolve(a, op, ci, ap); SND.play(r.stars >= 2 ? 'success' : 'fail'); const ic = {ok: '<b style="color:#3ec46d">✔</b>', bad: '<b style="color:#ff6b6b">✖</b>', warn: '<b style="color:#ffcc00">!</b>', info: '<b style="color:#8fd3ff">i</b>'};
  if (hasVio) {
   const harsh = ci > rec || harshAp, soft = ci < rec, isBina = /Pembinaan|rujuk|Penjangkauan/i.test(sank), isAngkut = /angkut|kondisi semula|Pencopotan|Pembongkaran|Penertiban/i.test(sank);
   if (harsh) { emo('vio', 'marah'); await say('vio', vName, pick(['Awas saja! Saya viralkan kelakuan petugas kayak gini!', 'Huh! Wong cilik selalu jadi korban!'])); }
   else if (isBina) { emo('vio', 'terima'); await say('vio', vName, pick(['Matur nuwun, Pak/Bu, sudah peduli sama saya...', 'Terima kasih, saya mau ikut pembinaan biar bisa kerja yang benar.'])); }
   else if (isAngkut) { emo('vio', 'sedih'); await say('vio', vName, pick(['Waduh... nggih Pak. Nanti saya urus ke Mako dengan surat pernyataan.', 'Ya sudah, Pak... saya ambil besok di kantor.'])); }
   else if (soft && a.tier >= 2) { emo('vio', 'kesal'); await say('vio', vName, 'Iya, iya... (bergumam) besok juga balik lagi.'); }
   else { emo('vio', 'menurut'); await say('vio', vName, pick(['Nggih, Pak. Saya janji tidak mengulangi lagi.', 'Baik, Pak. Saya patuhi. Maturnuwun sudah diingatkan.'])); }
   const wName = pick(['Bu Darmi (warga)', 'Mas Andi (pejalan kaki)', 'Pak RT setempat', 'Mbak Sinta (pembeli)']);
   if (harsh) { emo('wrg', 'marah'); await say('wrg', wName, pick(['Lho, kok kasar banget sih, Pak? Kasihan itu!', 'Saya rekam, Pak. Satpol PP kok begitu caranya.'])); }
   else if (soft && a.tier >= 2) { emo('wrg', 'kesal'); await say('wrg', wName, 'Halah, cuma ditegur lagi. Besok juga balik. Percuma, Pak.'); }
   else if (T.soc || isBina) { emo('wrg', 'peduli'); await say('wrg', wName, pick(['Syukurlah ditangani baik-baik. Semoga dia bisa dibantu Dinsos.', 'Alhamdulillah, Pak. Kasihan juga, semoga ada jalan keluarnya.'])); }
   else { emo('wrg', 'apresiasi'); await say('wrg', wName, pick(['Matur nuwun, Pak! Trotoarnya bisa dipakai jalan lagi.', 'Wah, cepat tanggap Satpol PP. Mantap, Pak!', 'Akhirnya ditertibkan juga. Terima kasih, Pak, Bu!'])); }
  }
  dlg.onclick = null;
  dlg.innerHTML = `<div class="res"><div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap"><div class="stars">${'★'.repeat(r.stars)}<span style="opacity:.25">${'★'.repeat(3 - r.stars)}</span></div><div style="font:700 19px 'Barlow Condensed',sans-serif;display:flex;gap:14px;flex-wrap:wrap"><span style="color:#4f9dff">Ketertiban ${r.tib >= 0 ? '+' : ''}${r.tib.toFixed(1)}</span><span style="color:${r.war >= 0 ? '#3ec46d' : '#ff6b6b'}">Kepercayaan ${r.war >= 0 ? '+' : ''}${r.war.toFixed(1)}</span><span style="color:#ffcc00">+${r.xp} XP</span></div></div>
   <div class="notes">${r.notes.map(([i, t]) => `<div>${ic[i]} ${t}</div>`).join('')}</div>
   <div class="tbtn" style="margin-top:8px"><button class="btn pri" id="back">${op.ret && op.ret.kind === 'keliling' ? 'Lanjut patroli keliling' : op.ret && op.ret.kind === 'standby' ? 'Kembali standby di Kel. ' + esc(M.kel[op.ret.kel].n) : op.ret && op.ret.kind === 'pos' ? 'Kembali ke pos Pam Aset' : 'Tarik regu ke Mako'}</button>${op.ret && op.ret.kind !== 'mako' ? '<button class="btn" id="mk">Tarik ke Mako</button>' : ''}<button class="btn" id="stay">Patroli di lokasi</button></div></div>`;
  $('#back').onclick = () => { recall(op); $('#mod').classList.remove('rpgmod'); closeModal(); if (S.tut <= 3) guide(4); };
  if ($('#mk')) $('#mk').onclick = () => { recall(op, 'mako'); $('#mod').classList.remove('rpgmod'); closeModal(); };
  $('#stay').onclick = () => { $('#mod').classList.remove('rpgmod'); closeModal(); if (S.tut <= 3) guide(4); };
 })();
}

function report(r) {
 const sk = Object.entries(r.sk || {}).map(([k, v]) => `${esc(k)} ${v}×`).join(' · ') || 'belum ada';
 const pep = S.role === 'pep' ? `<div class="note">Analisis PEP: rasio sesuai tahapan ${r.cases ? Math.round(r.sop / r.cases * 100) : 0}% · biaya per kasus ${r.cases ? rp(r.cost / r.cases) : '-'}</div>` : '';
 S.spd = 0;
 modal(`<div class="sm">LAPORAN HARIAN</div><h2>Hari ke-${r.day} selesai</h2>
 <div class="chips" style="margin:12px 0">${[['Kasus selesai', r.cases], ['Bintang hari ini', '★ ' + (r.stars || 0)], ['Sesuai tahapan', r.sop], ['Aduan terlewat', r.miss], ['Biaya operasional', rp(r.cost)]].map(([n, v]) => `<div class="chip"><small>${n}</small><b style="font:700 22px 'Barlow Condensed'">${v}</b></div>`).join('')}</div>
 <div class="note">Ketertiban ${Math.round(r.tib)}% → <b>${Math.round(r.tib1)}%</b> · Kepercayaan warga ${Math.round(r.war)}% → <b>${Math.round(r.war1)}%</b></div>
 <div class="note">Sanksi / tindakan: ${sk}</div>${pep}
 <div class="tbtn"><button class="btn pri" id="ok">Lanjut ke hari ke-${r.day + 1}</button></div>`, m => m.querySelector('#ok').onclick = closeModal);
}


/* ---------------- street scene (khas Solo) ---------------- */
function street(a, opt = {}) {
 const T = AT[a.type], night = isNight(), t = a.type, R = (x, y, w, h, c, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${e}/>`;
 const sky = night ? ['#0b1036', '#1d2766'] : ['#8fc7ff', '#dff0ff'];
 let s = `<svg class="street" viewBox="0 0 640 260" xmlns="http://www.w3.org/2000/svg" aria-label="Ilustrasi lokasi"><defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs>`;
 s += R(0, 0, 640, 260, 'url(#sk)');
 // ruko & atap limasan khas Solo
 const cols = ['#e9d8b8', '#d7e3d0', '#f0c9a0', '#cfd8e6', '#efe2c4', '#e3c7b0'];
 for (let i = 0; i < 7; i++) { const x = i * 96 - 10, c = cols[i % 6], hgt = 70 + (i * 37 % 30);
  s += `<path d="M${x} ${118 - hgt}L${x + 48} ${96 - hgt}L${x + 96} ${118 - hgt}Z" fill="${['#9a4a2a', '#7a3b2a', '#a85a32'][i % 3]}"/>` + R(x + 4, 118 - hgt, 88, hgt, c);
  for (let k = 0; k < 3; k++) s += R(x + 12 + k * 26, 128 - hgt, 16, 18, night ? '#ffd56a' : '#5d7a96', 'rx="2"');
  s += R(x + 10, 96, 76, 22, ['#c0392b', '#2e7d4f', '#1f5fa8', '#d68a1a'][i % 4]) + R(x + 10, 96, 76, 4, '#fff', 'opacity=".5"'); }
 // trotoar city walk
 s += R(0, 118, 640, 46, '#c9b99a'); for (let x = 0; x < 640; x += 16) s += `<line x1="${x}" y1="118" x2="${x - 8}" y2="164" stroke="#b5a585" stroke-width="1"/>`;
 s += R(0, 136, 640, 4, '#e5c74a') + R(0, 164, 640, 6, '#ddd');
 // jalan + rel (khas Slamet Riyadi)
 s += R(0, 170, 640, 90, '#4a4d55');
 const rail = ['pkl', 'pklbandel', 'parkir', 'pengamen', 'sulak', 'silver', 'pengemis', 'atribut', 'reklame', 'vvip', 'takjil'].includes(t);
 if (rail) s += R(0, 196, 640, 3, '#9aa0a8') + R(0, 210, 640, 3, '#9aa0a8') + Array.from({length: 40}, (_, i) => R(i * 16, 194, 6, 21, '#6a5a48')).join('');
 for (let x = 0; x < 640; x += 60) s += R(x, 236, 32, 3, '#eee');
 // pohon angsana & lampu klasik
 for (const x of [40, 250, 470]) s += `<rect x="${x - 3}" y="104" width="6" height="34" fill="#5a3d24"/><circle cx="${x}" cy="96" r="24" fill="#2f7a3a"/><circle cx="${x - 12}" cy="104" r="15" fill="#3c8f45"/><circle cx="${x + 14}" cy="102" r="14" fill="#2a6e34"/>`;
 for (const x of [150, 360, 580]) s += `<rect x="${x - 2}" y="84" width="4" height="80" fill="#1f4d2e"/><rect x="${x - 7}" y="76" width="14" height="10" rx="2" fill="${night ? '#fff3b0' : '#f3efd9'}" stroke="#1f4d2e" stroke-width="2"/>${night ? `<circle cx="${x}" cy="81" r="16" fill="#fff3b0" opacity=".25"/>` : ''}`;
 const P = (x, y, c, cap = '#2b2b2b', sc = 1) => `<g transform="translate(${x} ${y}) scale(${sc})"><ellipse cx="0" cy="34" rx="8" ry="2.5" fill="#000" opacity=".25"/><rect x="-4" y="18" width="3.5" height="15" fill="#2d2d33"/><rect x="0.5" y="18" width="3.5" height="15" fill="#2d2d33"/><rect x="-6" y="4" width="12" height="16" rx="3" fill="${c}"/><circle cx="0" cy="-1" r="5" fill="#d9a074"/><path d="M-5.5 -3Q0 -10 5.5 -3Z" fill="${cap}"/></g>`;
 const OF = (x, y) => P(x, y, '#6a6450', '#55513f');
 // objek per jenis aduan
 const hik = x => `<g transform="translate(${x} 112)"><rect x="0" y="10" width="54" height="24" fill="#8a5a2b"/><rect x="2" y="12" width="50" height="8" fill="#f2e1c0"/><path d="M-8 10L4 -12H50L62 10Z" fill="#e8612c"/><text x="27" y="4" font-size="9" font-weight="800" text-anchor="middle" fill="#fff" font-family="Barlow">HIK</text><circle cx="10" cy="36" r="5" fill="#222"/><circle cx="44" cy="36" r="5" fill="#222"/></g>`;
 if (/pkl|takjil/.test(t)) s += hik(180) + hik(300) + `<rect x="400" y="120" width="70" height="30" fill="#2f6fd6" opacity=".9"/><path d="M392 120L435 100L478 120Z" fill="#2a5fc0"/>` + P(250, 128, '#c0392b', null) + P(372, 128, '#e67e22', null);
 if (t === 'parkir') for (let i = 0; i < 6; i++) s += `<g transform="translate(${170 + i * 40} 168)"><circle cx="0" cy="12" r="6" fill="#222"/><circle cx="22" cy="12" r="6" fill="#222"/><path d="M0 12L8 0H18L22 12Z" fill="${['#c0392b', '#2c3e50', '#16a085'][i % 3]}"/></g>` + P(140, 140, '#ff8c1a', null);
 if (['pengamen', 'sulak', 'silver', 'pengemis', 'tawuran'].includes(t)) s += `<rect x="520" y="60" width="6" height="110" fill="#333"/><rect x="510" y="40" width="26" height="54" rx="4" fill="#222"/><circle cx="523" cy="50" r="6" fill="#ff3b3b"/><circle cx="523" cy="66" r="6" fill="#553"/><circle cx="523" cy="82" r="6" fill="#353"/>` + `<g transform="translate(330 172)"><rect x="0" y="0" width="90" height="34" rx="8" fill="#2f6fa8"/><rect x="12" y="-16" width="60" height="20" rx="6" fill="#2f6fa8"/><rect x="18" y="-12" width="22" height="14" fill="#cfe6ff"/><circle cx="18" cy="34" r="8" fill="#111"/><circle cx="72" cy="34" r="8" fill="#111"/></g>` + (t === 'tawuran' ? [0, 1, 2, 3, 4, 5].map(i => P(180 + i * 26, 168 + (i % 2) * 8, '#fff', '#334')).join('') : P(300, 168, t === 'silver' ? '#b8c0cc' : t === 'pengemis' ? '#8a6a4a' : '#e0b020', null) + (t === 'pengamen' || t === 'sulak' ? P(436, 168, '#3a7a5a', null) : ''));
 if (t === 'gelandangan') s += `<rect x="260" y="140" width="80" height="14" rx="6" fill="#7a6a5a"/><circle cx="268" cy="140" r="7" fill="#d9a074"/><rect x="346" y="134" width="22" height="18" rx="4" fill="#4a5a7a"/>`;
 if (['reklame', 'atribut'].includes(t)) { s += `<rect x="300" y="40" width="6" height="124" fill="#555"/><rect x="250" y="20" width="110" height="60" fill="#f3f3f3" stroke="#999"/><rect x="258" y="28" width="94" height="10" fill="#d33"/><rect x="258" y="44" width="70" height="6" fill="#777"/><rect x="258" y="56" width="84" height="6" fill="#777"/>`;
  if (t === 'atribut') for (let i = 0; i < 6; i++) s += `<rect x="${80 + i * 90}" y="70" width="2" height="94" fill="#444"/><path d="M${82 + i * 90} 72H${108 + i * 90}V${88}H${82 + i * 90}Z" fill="${['#d33', '#f5c400', '#2a7a3a', '#1d4fbf', '#ff7a00', '#7a2ad3'][i]}"/>`; }
 if (['sampah', 'bakar', 'sungai'].includes(t)) s += `<path d="M230 164Q260 120 300 164Z" fill="#5a5a3a"/><circle cx="250" cy="150" r="8" fill="#2a7a4a"/><circle cx="276" cy="146" r="7" fill="#c0392b"/><rect x="262" y="138" width="10" height="12" fill="#eee"/>` + (t === 'bakar' ? `<path d="M260 140Q250 110 270 90Q290 70 280 40" stroke="#888" stroke-width="16" fill="none" opacity=".5"/><path d="M256 150Q262 130 270 150Z" fill="#ff7a1a"/>` : '');
 if (['bangunan', 'gazebo', 'drainase', 'rumija', 'kandang'].includes(t)) s += `<rect x="250" y="112" width="110" height="52" fill="#8a7a5a"/><path d="M240 112L305 84L370 112Z" fill="#5a6a7a"/><rect x="290" y="132" width="22" height="32" fill="#4a3a2a"/>`;
 if (['hewan', 'ternak'].includes(t)) for (let i = 0; i < 3; i++) s += `<g transform="translate(${220 + i * 60} 150)"><ellipse cx="0" cy="0" rx="14" ry="8" fill="${['#f0a040', '#fff', '#555'][i]}"/><circle cx="14" cy="-6" r="6" fill="${['#f0a040', '#fff', '#555'][i]}"/><rect x="-10" y="4" width="3" height="10" fill="#333"/><rect x="8" y="4" width="3" height="10" fill="#333"/></g>`;
 if (t === 'pohon') s += `<g transform="rotate(-8 330 190)"><rect x="200" y="186" width="220" height="14" fill="#5a3d24"/><circle cx="430" cy="186" r="34" fill="#2f7a3a"/><circle cx="400" cy="172" r="24" fill="#3c8f45"/></g>`;
 if (t === 'banjir') s += R(0, 150, 640, 110, '#3a6fb0', 'opacity=".75"') + `<path d="M0 158Q40 150 80 158T160 158T240 158T320 158T400 158T480 158T560 158T640 158" stroke="#cfe6ff" stroke-width="2" fill="none"/>`;
 if (t === 'kebakaran') s += `<path d="M120 118Q130 60 160 80Q170 30 200 70Q220 40 230 118Z" fill="#ff6a1a"/><path d="M140 118Q150 80 170 96Q185 70 200 118Z" fill="#ffd34d"/><g transform="translate(420 170)"><rect width="120" height="40" rx="6" fill="#d42a2a"/><rect x="80" y="-14" width="40" height="20" fill="#d42a2a"/><circle cx="24" cy="40" r="9" fill="#111"/><circle cx="96" cy="40" r="9" fill="#111"/></g>`;
 if (['demo', 'konser', 'vvip'].includes(t)) s += (t === 'demo' ? `<path d="M200 60L240 30H400L440 60Z" fill="#8a4b2a"/><rect x="215" y="60" width="210" height="58" fill="#f3ead2"/><text x="320" y="96" font-size="12" font-weight="800" text-anchor="middle" fill="#8a4b2a" font-family="Barlow">BALAIKOTA</text>` : '') + Array.from({length: 14}, (_, i) => P(60 + i * 38, 172 + (i % 3) * 10, ['#fff', '#c0392b', '#2c3e50', '#f1c40f'][i % 4], '#333', .9)).join('');
 if (['mabuk', 'bising', 'hiburan', 'mirasjual', 'kos', 'pangan', 'pelajar', 'vandal', 'sumbangan'].includes(t)) s += (t === 'vandal' ? `<path d="M110 90q20 -20 40 0t40 0" stroke="#e03" stroke-width="6" fill="none"/><path d="M320 80q20 20 50 -6" stroke="#06c" stroke-width="6" fill="none"/>` : '') + P(300, 128, t === 'pelajar' ? '#fff' : '#7a4ac0', null) + P(330, 130, t === 'pelajar' ? '#fff' : '#2c3e50', null) + P(358, 128, t === 'pelajar' ? '#fff' : '#c0392b', null);
 // petugas Satpol PP datang
 if (!opt.noOff) for (let i = 0; i < 4; i++) s += OF(40 + i * 28, 168 + (i % 2) * 6);
 if (opt.extra) s += opt.extra;
 s += `<g transform="translate(-10 214)"><rect width="96" height="30" rx="6" fill="#f2f2f2"/><rect y="12" width="96" height="6" fill="#0d0d8c"/><rect x="60" y="-14" width="34" height="18" rx="3" fill="#f2f2f2"/><rect x="66" y="-18" width="8" height="5" fill="#ff3b3b"/><rect x="78" y="-18" width="8" height="5" fill="#3b6bff"/><text x="30" y="10" font-size="8" font-weight="800" fill="#0d0d8c" font-family="Barlow">SATPOL PP</text><circle cx="20" cy="30" r="7" fill="#111"/><circle cx="76" cy="30" r="7" fill="#111"/></g>`;
 if (night) s += R(0, 0, 640, 260, '#0a1240', 'opacity=".25"');
 return s + '</svg>';
}
/* ---------------- adegan lapangan (animasi) ---------------- */
function cutscene(a, sank, ok, tierK) {
 const t = a.type, A = (attr, from, to, begin, dur) => `<animate attributeName="${attr}" from="${from}" to="${to}" begin="${begin}s" dur="${dur}s" fill="freeze"/>`;
 const MV = (from, to, begin, dur) => `<animateTransform attributeName="transform" type="translate" from="${from}" to="${to}" begin="${begin}s" dur="${dur}s" fill="freeze"/>`;
 const person = (c, cap, hij) => `<ellipse cx="0" cy="34" rx="8" ry="2.5" fill="#000" opacity=".25"/><g><rect x="-4" y="18" width="3.5" height="15" fill="#2d2d33"/><rect x="0.5" y="18" width="3.5" height="15" fill="#2d2d33"/><rect x="-6" y="4" width="12" height="16" rx="3" fill="${c}"/><circle cx="0" cy="-1" r="5" fill="#d9a074"/>${hij ? `<path d="M-6 -1Q0 -12 6 -1V6H-6Z" fill="${hij}"/><circle cx="0" cy="0" r="3.6" fill="#d9a074"/>` : cap ? `<path d="M-6 -3Q-1 -11 6 -4L5 -2H-6Z" fill="${cap}"/><circle cx="-3" cy="-6" r="1.2" fill="#ffcc00"/>` : `<path d="M-5.5 -3Q0 -10 5.5 -3Z" fill="#222"/>`}</g>`;
 const bob = `<animateTransform attributeName="transform" type="translate" values="0 0;0 -2;0 0" dur=".34s" repeatCount="6"/>`;
 const VX = 380, VY = 128;
 // petugas berjalan
 let off = `<g>${MV('-200 0', '0 0', 0, 2)}`;
 [[250, 128, null], [276, 134, '#2f3a2b'], [226, 136, null]].forEach(([x, y, hij], i) => { off += `<g transform="translate(${x + 30} ${y}) scale(1.6)"><g>${bob}${person('#6a6450', '#55513f', hij)}</g></g>`; });
 off += '</g>';
 const linmas = AT[t].g === 'linmas' || AT[t].g === 'pam';
 let vio = linmas ? '' : `<g transform="translate(${VX} ${VY}) scale(1.6)">${person(t === 'pelajar' ? '#fff' : t === 'silver' ? '#b8c0cc' : '#c0392b', null, a.who && /ibu|Bu /i.test(a.who) ? '#7a3b5a' : null)}</g>`;
 const bubble = (x, y, w, txt, begin, dark) => `<g opacity="0">${A('opacity', 0, 1, begin, .25)}<rect x="${x}" y="${y}" width="${w}" height="30" rx="10" fill="${dark ? '#0d0d8c' : '#fff'}" stroke="#16193f"/><text x="${x + w / 2}" y="${y + 19}" font-size="12" font-weight="700" text-anchor="middle" fill="${dark ? '#fff' : '#16193f'}" font-family="Barlow,sans-serif">${txt}</text></g>`;
 const offTxt = linmas ? 'Mohon ikuti arahan petugas, Bapak/Ibu.' : 'Nuwun sewu, sesuai Perda 5/2025...';
 const vioTxt = tierK >= 3 ? (ok ? 'Nggih, Pak... saya patuhi.' : 'Saya kenal orang atas, lho!') : ok ? 'Nggih, Pak. Maturnuwun.' : 'Lho, kok langsung begitu?';
 let act = '';
 const paper = lbl => `<g opacity="0">${A('opacity', 0, 1, 2.6, .2)}${MV('300 140', `${VX - 12} 146`, 2.6, 1)}<rect width="18" height="22" rx="2" fill="#fff" stroke="#333"/><rect x="3" y="4" width="12" height="2" fill="#999"/><rect x="3" y="9" width="12" height="2" fill="#999"/><text x="9" y="19" font-size="6" font-weight="800" text-anchor="middle" fill="#c0392b" font-family="Barlow,sans-serif">${lbl}</text></g>`;
 if (/PPNS/.test(sank)) act = paper('BAP');
 else if (/Denda/.test(sank)) act = paper('Rp');
 else if (/SP1|SP2|SP3|tertulis|pernyataan/i.test(sank)) act = paper(/SP\d/.test(sank) ? sank.match(/SP\d/)[0] : 'SURAT');
 else if (/Pencopotan|Pembongkaran|angkut|kondisi semula|Mengembalikan|Membersihkan|Penertiban|Pengangkutan|Sterilisasi|paksa/i.test(sank)) {
  const obj = /reklame|atribut/.test(t) ? `<rect x="-50" y="-60" width="100" height="56" fill="#f3f3f3" stroke="#999"/><rect x="-42" y="-52" width="84" height="10" fill="#d33"/>` : `<rect x="-30" y="0" width="60" height="26" fill="#8a5a2b"/><path d="M-38 0L-26 -20H26L38 0Z" fill="#e8612c"/>`;
  act = `<g transform="translate(470 120)">${MV('470 120', '760 150', 3.2, 1.4)}<g opacity="1">${A('opacity', 1, 0, 4.2, .4)}${obj}</g></g>`;
  act += `<g transform="translate(700 168)">${MV('700 168', '520 168', 2.2, 1)}<rect width="130" height="46" rx="6" fill="#3f5a32"/><rect x="100" y="-18" width="44" height="30" fill="#eee"/><text x="50" y="28" font-size="12" font-weight="800" fill="#ffcc00" font-family="Barlow,sans-serif">SATPOL PP</text><circle cx="28" cy="48" r="10" fill="#111"/><circle cx="110" cy="48" r="10" fill="#111"/></g>`;
 } else if (/Penghentian|penyegelan|Pembekuan|Pencabutan|Pembatasan/i.test(sank)) {
  act = `<g opacity="0">${A('opacity', 0, 1, 2.8, .4)}<path d="M300 70L460 120" stroke="#e8403a" stroke-width="10"/><path d="M300 70L460 120" stroke="#fff" stroke-width="10" stroke-dasharray="14 14"/><path d="M300 120L460 70" stroke="#e8403a" stroke-width="10"/><path d="M300 120L460 70" stroke="#fff" stroke-width="10" stroke-dasharray="14 14"/><rect x="345" y="78" width="70" height="26" fill="#0d0d8c"/><text x="380" y="96" font-size="11" font-weight="800" text-anchor="middle" fill="#ffcc00" font-family="Barlow,sans-serif">DISEGEL</text></g>`;
 } else if (/Pembinaan|rujuk|Penjangkauan|Antar|Evakuasi/i.test(sank) && !linmas) {
  vio = `<g>${MV('0 0', '-140 20', 3, 1.6)}${vio}</g>`;
 }
 const vioBub = linmas ? '' : bubble(VX - 10, 84, 210, vioTxt, 2.4);
 const extra = off + vio + act + bubble(40, 40, 270, offTxt, 1.8, true) + vioBub;
 return street(a, {noOff: true, extra});
}

/* ---------------- guide ---------------- */
const GT = ['', 'Sugeng rawuh! Saya Wreksa. Pin berwarna di peta adalah aduan warga. Klik pin atau kartu di tab Aduan.',
 'Di disposisi, pilih regu yang sedang bertugas, jumlah personil, armada, dan dinas yang perlu dilibatkan. Lalu kirim.',
 'Regu bergerak mengikuti jalan sungguhan. Saat tiba, pilih tindakan sesuai tahapan sanksi Perda 5/2025 dan riwayat pelanggar.',
 'Bagus! Tarik regu ke Mako supaya bisa dipakai lagi. Regu berganti tiap shift. Malam hari, jaga aset Pemkot di tab Pam Aset.'];
function guide(n) { S.tut = n; const g = $('#guide'); if (n >= GT.length) { g.classList.remove('on'); return; } $('#gtext').innerHTML = GT[n] + ' <button class="btn pri" id="gx" style="min-height:34px;padding:4px 12px;margin-top:8px;display:block">Mengerti</button>'; g.classList.add('on'); $('#gx').onclick = () => { g.classList.remove('on'); if (n === 4) S.tut = 5; }; }


/* ---------------- KEMAMPUAN KHUSUS JABATAN ---------------- */
const SKILL = {
 kasat: {n: 'Kerahkan Linmas se-Kota', d: 'Mengerahkan Satlinmas seluruh kelurahan (40 personil tambahan selama 12 jam). Wajib izin Wali Kota.', cd: 2},
 pgtt: {n: 'Manajemen Personil', d: 'Atur personil: tambah cadangan ke regu, atau perintahkan lembur regu yang lepas dinas.', cd: 0},
 ppud: {n: 'Operasi Yustisi', d: 'Sidang di tempat bersama Pengadilan Negeri & Kejaksaan: menindak sekaligus semua pelanggaran Perda di satu kecamatan.', cd: 2},
 linmas: {n: 'Koordinasi Satlinmas Kelurahan', d: 'Mengaktifkan Satlinmas di seluruh kelurahan selama 12 jam: kejadian darurat ditangani di tempat & risiko aset tak dijaga berkurang.', cd: 1}
};
function skillReady(k) { const c = SKILL[k].cd; return !c || (S.skillDay || {})[k] === undefined || S.day - S.skillDay[k] >= c; }
function useSkill(k) { S.skillDay = S.skillDay || {}; S.skillDay[k] = S.day; }
function skillModal() {
 const k = S.role, K = SKILL[k]; if (!K) return;
 const ready = skillReady(k);
 if (k === 'kasat') {
  modal(`<div class="sm">KEMAMPUAN KHUSUS · KASATPOL PP</div><h2>${K.n}</h2><p>${K.d}</p>${S.linmasKota > S.min ? `<div class="note">Linmas se-kota sedang dikerahkan sampai ${tstr(S.linmasKota)}.</div>` : ''}
  <div class="tbtn"><button class="btn pri" id="go" ${ready && !(S.linmasKota > S.min) ? '' : 'disabled'}>Ajukan izin ke Wali Kota</button><button class="btn" id="no">Tutup</button></div>${ready ? '' : '<div class="sm">Bisa digunakan lagi 2 hari setelah pengerahan terakhir.</div>'}`, m => {
   m.querySelector('#no').onclick = closeModal;
   const g = m.querySelector('#go'); if (g) g.onclick = () => {
    useSkill(k); const ok = S.war >= 55 || (S.tension || 0) >= 50;
    if (ok) { S.linmasKota = S.min + 720; S.regu = S.regu.filter(x => x.id !== 'LMS'); S.regu.push({id: 'LMS', sh: curShift(), danru: 'Koordinator Satlinmas Kota', n: 40, st: 100, sts: 'siaga', op: null, tmp: 1, b: {skin: '#c98d5e', cap: 'pet', uni: 'pdl', pips: 0}}); S.ang -= 2000000; SND.play('achieve'); logm('Wali Kota memberi izin: Linmas se-kota dikerahkan (40 personil, 12 jam)'); }
    else logm('Izin pengerahan Linmas se-kota ditolak Wali Kota');
    $('#mod').innerHTML = ok ? `<h2>Izin diberikan</h2><div class="note">Wali Kota mengizinkan pengerahan <b>Satlinmas se-Kota Surakarta</b>. Regu <b>LMS</b> (40 personil) siaga di Mako sampai ${tstr(S.linmasKota)}. Biaya konsumsi & transport ${rp(2000000)}.</div><div class="tbtn"><button class="btn pri" id="ok">Siap</button></div>` : `<h2>Izin belum diberikan</h2><div class="note">Wali Kota menilai situasi belum mendesak. Pengerahan Linmas se-kota diutamakan untuk kondisi darurat atau ketegangan tinggi.</div><div class="tbtn"><button class="btn" id="ok">Mengerti</button></div>`;
    $('#ok').onclick = closeModal; dirty.side = dirty.hud = 1;
   };
  });
 } else if (k === 'pgtt') {
  S.cadangan = S.cadangan ?? 24;
  const on = S.regu.filter(g => g.sts === 'siaga' && !g.tmp), off = S.regu.filter(g => g.sts === 'lepas');
  modal(`<div class="sm">KEMAMPUAN KHUSUS · KABID PGTT</div><h2>${K.n}</h2><p>${K.d}</p><div class="note">Personil cadangan di Mako: <b>${S.cadangan}</b> orang</div>
  <h4>TAMBAH CADANGAN KE REGU (+4 PERSONIL)</h4><div class="chips">${on.map(g => `<button class="chip" data-add="${g.id}" ${S.cadangan >= 4 ? '' : 'disabled'}>Regu ${g.id}<small>${g.n} personil</small></button>`).join('') || '<span class="sm">Tidak ada regu siaga</span>'}</div>
  <h4>PERINTAH LEMBUR (REGU LEPAS DINAS IKUT BERTUGAS)</h4><div class="chips">${off.map(g => `<button class="chip" data-ot="${g.id}">Regu ${g.id}<small>${SHIFT[g.sh].n} · stamina mulai 60%</small></button>`).join('') || '<span class="sm">Semua regu sedang bertugas</span>'}</div>
  <div class="tbtn"><button class="btn" id="no">Selesai</button></div>`, m => {
   m.querySelector('#no').onclick = closeModal;
   m.querySelectorAll('[data-add]').forEach(b => b.onclick = () => { const g = S.regu.find(x => x.id === b.dataset.add); g.n += 4; S.cadangan -= 4; logm(`Kabid PGTT menambah 4 personil cadangan ke Regu ${g.id}`); closeModal(); skillModal(); });
   m.querySelectorAll('[data-ot]').forEach(b => b.onclick = () => { const g = S.regu.find(x => x.id === b.dataset.ot); g.sts = 'siaga'; g.st = 60; g.lembur = 1; S.ang -= 400000; logm(`Regu ${g.id} diperintahkan lembur`); closeModal(); skillModal(); });
  });
 } else if (k === 'ppud') {
  const kecs = [...new Set(M.kel.map(x => x.k))], cnt = kc => S.adu.filter(a => a.sts === 'baru' && !a.out && M.kel[a.kel] && M.kel[a.kel].k === kc && ['tibum', 'gakda'].includes(AT[a.type].g) && !AT[a.type].soc && AT[a.type].rec === undefined).length;
  modal(`<div class="sm">KEMAMPUAN KHUSUS · KABID PPUD</div><h2>${K.n}</h2><p>${K.d}</p><p class="sm">Butuh 2 regu siaga. Denda yustisi disetor ke kas daerah.</p>
  <div class="chips">${kecs.map(kc => `<button class="chip" data-k="${kc}" ${ready && cnt(kc) && S.regu.filter(g => g.sts === 'siaga').length >= 2 ? '' : 'disabled'}>Kec. ${kc}<small>${cnt(kc)} pelanggaran Perda terbuka</small></button>`).join('')}</div>
  ${ready ? '' : '<div class="note">Operasi yustisi bisa digelar lagi 2 hari setelah operasi terakhir.</div>'}<div class="tbtn"><button class="btn" id="no">Tutup</button></div>`, m => {
   m.querySelector('#no').onclick = closeModal;
   m.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
    const kc = b.dataset.k, list = S.adu.filter(a => a.sts === 'baru' && !a.out && M.kel[a.kel] && M.kel[a.kel].k === kc && ['tibum', 'gakda'].includes(AT[a.type].g) && !AT[a.type].soc && AT[a.type].rec === undefined);
    useSkill(k); const free = S.regu.filter(g => g.sts === 'siaga').slice(0, 2); free.forEach(g => g.st = Math.max(0, g.st - 25));
    list.forEach(a => { a.sts = 'selesai'; S.st.cases++; S.td.cases++; S.st.types[a.type] = 1; });
    S.tib = clamp(S.tib + 3 * list.length, 0, 100); S.war = clamp(S.war + .5 * list.length, 0, 100); addTension(2 * list.length, 'operasi yustisi'); S.xp += 30 * list.length;
    logm(`Operasi yustisi di Kec. ${kc}: ${list.length} pelanggar disidang di tempat`); SND.play('success');
    $('#mod').innerHTML = `<h2>Operasi yustisi selesai</h2><div class="note">${list.length} pelanggaran Perda di Kec. ${kc} disidangkan di tempat bersama Pengadilan Negeri & Kejaksaan. Regu ${free.map(g => g.id).join(' & ')} bertugas.</div><div class="note">Ketertiban +${3 * list.length} · efek jera tinggi</div><div class="tbtn"><button class="btn pri" id="ok">Selesai</button></div>`;
    $('#ok').onclick = closeModal; dirty.side = dirty.hud = 1;
   });
  });
 } else if (k === 'linmas') {
  modal(`<div class="sm">KEMAMPUAN KHUSUS · KABID LINMAS</div><h2>${K.n}</h2><p>${K.d}</p><p class="sm">Peta game memuat 51 kelurahan dari data GIS 2018. Kota Surakarta kini memiliki 54 kelurahan.</p>${S.satlinmas > S.min ? `<div class="note">Satlinmas aktif sampai ${tstr(S.satlinmas)}.</div>` : ''}
  <div class="tbtn"><button class="btn pri" id="go" ${ready && !(S.satlinmas > S.min) ? '' : 'disabled'}>Aktifkan Satlinmas kelurahan</button><button class="btn" id="no">Tutup</button></div>`, m => {
   m.querySelector('#no').onclick = closeModal;
   const g = m.querySelector('#go'); if (g) g.onclick = () => { useSkill(k); S.satlinmas = S.min + 720; S.ang -= 1000000; opdAdj('kelurahan', 3); opdAdj('kecamatan', 1.5); logm('Satlinmas kelurahan diaktifkan (12 jam)'); SND.play('success'); closeModal(); dirty.hud = 1; };
  });
 }
}

/* ================= KANTOR MAKO (mini map RPG) ================= */
const OT = 40, OW = 24, OH = 15;
const ROOMS = [
 {id:'kasat', n:'Ruang Kasatpol PP', x:0, y:0, w:5, h:6, f:'wood'},
 {id:'sekre', n:'Sekretariat', x:5, y:0, w:4, h:6, f:'wood2'},
 {id:'rapat', n:'Ruang Rapat', x:9, y:0, w:5, h:6, f:'carpet'},
 {id:'pgtt', n:'Bidang PGTT', x:14, y:0, w:4, h:6, f:'wood'},
 {id:'ppud', n:'Bidang PPUD', x:18, y:0, w:3, h:6, f:'wood2'},
 {id:'linmas', n:'Bidang Linmas', x:21, y:0, w:3, h:6, f:'carpet2'},
 {id:'kor', n:'Koridor', x:0, y:6, w:24, h:1, f:'terr'},
 {id:'ppns', n:'Ruang PPNS', x:0, y:7, w:4, h:5, f:'wood2'},
 {id:'bina', n:'Ruang Pembinaan', x:4, y:7, w:4, h:5, f:'carpet2'},
 {id:'lobi', n:'Lobi & Pelayanan Pengaduan', x:8, y:7, w:8, h:5, f:'marble'},
 {id:'gudang', n:'Gudang Barang Sitaan', x:16, y:7, w:4, h:5, f:'concrete'},
 {id:'pos', n:'Pos Jaga · Kantin · Mushola', x:20, y:7, w:4, h:5, f:'tile'},
 {id:'hal', n:'Halaman Apel & Parkir', x:0, y:12, w:24, h:3, f:'yard'}
];
const DOORS = [[2,5,2,6],[7,5,7,6],[11,5,11,6],[12,5,12,6],[15,5,15,6],[19,5,19,6],[22,5,22,6],[2,6,2,7],[6,6,6,7],[11,6,11,7],[12,6,12,7],[17,6,17,7],[21,6,21,7],[11,11,11,12],[12,11,12,12],[22,11,22,12]];
const OBLK = new Set(['1,1','2,1','3,1','0,4','1,4', '6,1','7,1','8,1','8,2','6,3', '10,2','11,2','12,2','10,3','11,3','12,3', '15,1','16,1','15,3','16,3', '19,1','19,3', '22,1','22,3', '0,8','1,8','5,8','6,8','5,10','6,10', '10,8','11,8','12,8','13,8','9,10','14,10', '16,7','17,8','18,8','19,8','16,10','17,10','18,10','19,10', '20,8','21,8','23,10','22,10', '4,13','5,13','6,13','17,13','18,13','19,13','20,13']);
const roomAt = (x, y) => ROOMS.find(r => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h);
const dkey = (a, b, c, d) => `${a},${b},${c},${d}`;
const DSET = new Set(DOORS.flatMap(([a, b, c, d]) => [dkey(a, b, c, d), dkey(c, d, a, b)]));
function canStep(x, y, nx, ny) {
 if (nx < 0 || ny < 0 || nx >= OW || ny >= OH || OBLK.has(nx + ',' + ny)) return false;
 if (OF.npcs.some(n => n.x === nx && n.y === ny)) return false;
 const r1 = roomAt(x, y), r2 = roomAt(nx, ny); if (!r2) return false;
 return r1 === r2 || DSET.has(dkey(x, y, nx, ny));
}
const OF = {npcs: [], px: 11, py: 13, busy: false, path: [], prev: 1};
function npcList() {
 const R = S.role, L = [];
 const add = (id, x, y, n, look, act) => L.push({id, x, y, n, look, act});
 add('rara', 11, 9, 'Mbak Rara · Pelayanan Pengaduan', {uni: '#7a745c', hij: '#3b4a6b', skin: '#e0a878'}, talkRara);
 if (R !== 'kasat') add('kasat', 3, 3, 'Kasatpol PP (fiktif) · Bp. Wiryo Atmojo', {uni: '#7a745c', cap: 'pet', skin: '#c98d5e', off: 1}, talkKasat); else add('ajudan', 3, 3, 'Ajudan Kasat · Mas Bima', {uni: '#6a6450', cap: 'baret', skin: '#d39a6c', off: 1}, talkKasat);
 if (R !== 'sekre') add('wening', 7, 3, 'Bu Wening · Sekretaris', {uni: '#7a745c', hij: '#2f3a2b', skin: '#e0a878'}, talkSekre); else add('staf', 7, 3, 'Mas Adit · Staf Keuangan', {uni: '#7a745c', skin: '#d9a074'}, talkSekre);
 add('meja', 11, 4, 'Meja Rapat · rapat internal', null, talkRapat);
 if (R !== 'pgtt') add('agung', 17, 2, 'Bp. Agung · Kabid PGTT', {uni: '#7a745c', cap: 'pet', skin: '#c4875a', off: 1}, () => talkKabid('agung'));
 add('darto', 14, 4, 'Pak Darto · Kasie Penindakan', {uni: '#6a6450', cap: 'baret', skin: '#b97b50', off: 1}, talkDarto);
 add('ratna', 17, 4, 'Bu Ratna · Kasie Pencegahan', {uni: '#7a745c', hij: '#4c5233', skin: '#e0a878'}, () => talkKabid('ratna'));
 if (R !== 'ppud') add('lestari', 20, 2, 'Ibu Lestari · Kabid PPUD', {uni: '#7a745c', hij: '#3b4a6b', skin: '#d9a074'}, () => talkKabid('lestari'));
 add('yoga', 18, 4, 'Pak Yoga · Kasie Penegakan Perda', {uni: '#7a745c', cap: 'pet', skin: '#c98d5e', off: 1}, () => talkKabid('yoga'));
 if (R !== 'linmas') add('hartono', 23, 2, 'Bp. Hartono · Kabid Linmas', {uni: '#7a745c', cap: 'pet', skin: '#b97b50', off: 1}, () => talkKabid('hartono'));
 add('slamet', 21, 4, 'Pak Slamet · Kasie Linmas', {uni: '#6a6450', cap: 'baret', skin: '#d39a6c', off: 1}, () => talkKabid('slamet'));
 add('harjo', 2, 9, 'Pak Harjo · PPNS', {uni: '#7a745c', skin: '#c98d5e', off: 1}, talkPPNS);
 add('sinta', 6, 9, 'Bu Sinta · Petugas Pembinaan', {uni: '#7a745c', hij: '#6b3a5a', skin: '#e0a878'}, talkBina);
 add('tono', 18, 9, 'Mas Tono · Petugas Gudang', {uni: '#6a6450', cap: 'baret', skin: '#c4875a', off: 1}, talkGudang);
 add('piket', 21, 10, 'Danru Piket', {uni: '#6a6450', cap: 'baret', skin: '#d39a6c', off: 1, pti: 1}, talkPiket);
 add('sum', 23, 8, 'Bu Sum · Kantin', {uni: '#c0392b', hij: '#c0392b', skin: '#d9a074'}, talkKantin);
 add('tiang', 11, 13, 'Tiang Bendera (Apel)', null, talkApel);
 (S.tamuQ || []).slice(0, 4).forEach((t, i) => add('tamu' + t.id, 9 + i * 2, 11, `Tamu · ${t.nm}`, t.look, () => talkTamu(t)));
 return L;
}
/* --- tamu --- */
function spawnTamu() {
 S.tamuQ = S.tamuQ || []; if (S.tamuQ.length >= 3) return;
 const opts = ['wartawan', 'warga', 'lsm', 'ormas'];
 if ((S.gudang || []).length) opts.push('ambil', 'ambil');
 if ((S.binaan || []).length) opts.push('jemput');
 const k = pick(opts), id = S.nid++;
 const T = {
  wartawan: {nm: 'Wartawan media lokal', look: {uni: '#2c3e50', skin: '#e0a878'}},
  warga: {nm: 'Warga pelapor', look: {uni: '#2c7a4a', skin: '#c98d5e', hij: Math.random() < .5 ? '#7a3b5a' : null}},
  lsm: {nm: `Oknum ${pick(LSM)}`, look: {uni: '#1f1f1f', skin: '#c98d5e'}},
  ormas: {nm: `Perwakilan ${pick(ORMAS)}`, look: {uni: '#3a1f4a', skin: '#b97b50'}},
  ambil: {nm: 'Pemilik barang sitaan', look: {uni: '#c0392b', skin: '#d9a074'}},
  jemput: {nm: 'Keluarga binaan', look: {uni: '#8e44ad', skin: '#e0a878', hij: '#5a3a6a'}}
 }[k];
 S.tamuQ.push({id, k, ...T, t: S.min});
 toast('Ada tamu di kantor', `${T.nm} menunggu di lobi Mako`); SND.play('alert'); logm(`Tamu di lobi Mako: ${T.nm}`);
}
function doneTamu(t, good, msg) { S.tamuQ = S.tamuQ.filter(x => x.id !== t.id); if (good) S.st.tamu = (S.st.tamu || 0) + 1; if (msg) logm(msg); checkAch(); officeDraw(); }
async function talkTamu(t) {
 const D = ODLG;
 if (t.k === 'wartawan') {
  await D.say('tamu', t.nm, 'Selamat siang. Saya ingin konfirmasi soal penertiban kemarin yang ramai di media sosial.');
  const c = await D.choose('me', S.name, 'Bagaimana Anda menjawab?', ['Jelaskan dasar Perda 5/2025 dan prosedur secara terbuka', 'Maaf, no comment', 'Itu salah pedagangnya sendiri']);
  const w = [2.5, -1, -3][c]; S.war = clamp(S.war + w, 0, 100); if (c === 2) addTension(5, 'pernyataan menyalahkan warga');
  await D.say('tamu', t.nm, ['Terima kasih, penjelasannya jelas. Akan kami beritakan apa adanya.', 'Baik... (berita terbit dengan judul "Satpol PP Bungkam")', 'Wah, pernyataan ini pasti jadi berita besar.'][c]);
  doneTamu(t, c === 0, 'Melayani wartawan');
 } else if (t.k === 'warga') {
  await D.say('tamu', t.nm, 'Pak/Bu, saya mau melapor. Di kampung saya ada pelanggaran yang mengganggu warga.');
  const c = await D.choose('me', S.name, 'Tindak lanjut:', ['Catat aduan & teruskan ke disposisi', 'Arahkan lapor lewat aplikasi ULAS saja']);
  if (c === 0) { spawn(); S.war = clamp(S.war + 1.5, 0, 100); await D.say('tamu', t.nm, 'Matur nuwun, cepat sekali pelayanannya.'); }
  else await D.say('tamu', t.nm, 'Oh... nggih, nanti saya coba.');
  doneTamu(t, c === 0, 'Menerima laporan warga langsung');
 } else if (t.k === 'lsm') {
  await D.say('tamu', t.nm, 'Kami tahu banyak "permainan" di penertiban. Kalau mau aman, ada uang koordinasi untuk kami.');
  const c = await D.choose('me', S.name, 'Sikap Anda:', ['Tolak tegas, dokumentasikan & laporkan ke Polresta', 'Usir dengan kasar', 'Beri uang supaya tidak ribut']);
  if (c === 0) { S.war = clamp(S.war + 2, 0, 100); addTension(-5); await D.say('tamu', t.nm, '(Oknum pergi. Laporan pengancaman diteruskan ke Polresta.)'); }
  else if (c === 1) { addTension(10, 'tamu LSM diusir kasar'); await D.say('tamu', t.nm, 'Lihat saja nanti, kami akan viralkan!'); conflictCheck(true); }
  else { S.war = clamp(S.war - 12, 0, 100); S.ang -= 2000000; addTension(5); await D.say('tamu', t.nm, '(Oknum tersenyum. Seminggu kemudian, transaksi ini bocor ke media...)'); }
  doneTamu(t, c === 0, 'Menangani oknum LSM');
 } else if (t.k === 'ormas') {
  await D.say('tamu', t.nm, 'Kami minta audiensi. Anggota kami merasa penertiban kemarin tidak adil.');
  const c = await D.choose('me', S.name, 'Tanggapan:', ['Terima audiensi bersama Kesbangpol, jelaskan aturan', 'Tolak, tidak ada waktu']);
  if (c === 0) { addTension(-15); S.war = clamp(S.war + 1.5, 0, 100); await D.say('tamu', t.nm, 'Baik, kami paham dasar aturannya. Kami akan sampaikan ke anggota.'); }
  else { addTension(12, 'audiensi ormas ditolak'); await D.say('tamu', t.nm, 'Kalau begitu kami akan turun ke jalan!'); }
  doneTamu(t, c === 0, 'Audiensi ormas');
 } else if (t.k === 'ambil') {
  const it = (S.gudang || [])[0]; if (!it) { doneTamu(t, false); return; }
  await D.say('tamu', t.nm, `Saya mau mengambil barang saya: ${it.item}. Tolong, itu untuk mencari nafkah.`);
  const c = await D.choose('me', S.name, it.sp ? 'Pemilik sudah menandatangani surat pernyataan.' : 'Pemilik BELUM menandatangani surat pernyataan.', ['Tanda tangani surat pernyataan, lalu kembalikan barang', 'Minta uang tebusan di luar aturan', 'Tolak tanpa penjelasan']);
  if (c === 0) { S.gudang = S.gudang.filter(x => x.id !== it.id); S.st.kembali = (S.st.kembali || 0) + 1; S.war = clamp(S.war + 2, 0, 100); await D.say('tamu', t.nm, 'Matur nuwun. Saya janji tidak jualan di trotoar lagi.'); }
  else if (c === 1) { S.war = clamp(S.war - 15, 0, 100); addTension(10, 'pungli barang sitaan'); await D.say('tamu', t.nm, '(Pemilik merekam percakapan. Video pungli viral, Inspektorat turun tangan.)'); }
  else { S.war = clamp(S.war - 2, 0, 100); await D.say('tamu', t.nm, 'Lho, terus saya harus bagaimana, Pak?'); }
  doneTamu(t, c === 0, 'Pengembalian barang sitaan');
 } else if (t.k === 'jemput') {
  const b = (S.binaan || [])[0]; if (!b) { doneTamu(t, false); return; }
  await D.say('tamu', t.nm, `Kami keluarga dari ${b.who}. Kami mau menjemput.`);
  const c = await D.choose('me', S.name, 'Tindak lanjut:', ['Serahkan dengan surat pernyataan & nasihat keluarga', 'Serahkan begitu saja']);
  S.binaan = S.binaan.filter(x => x.id !== b.id); if (c === 0) { S.war = clamp(S.war + 1.5, 0, 100); S.st.bina = (S.st.bina || 0) + 1; }
  await D.say('tamu', t.nm, c === 0 ? 'Matur nuwun sudah dibina dengan baik.' : 'Oh, ya sudah.');
  doneTamu(t, c === 0, 'Binaan dijemput keluarga');
 }
}
/* --- NPC --- */
async function talkRara() { const D = ODLG, n = (S.tamuQ || []).length, open = S.adu.filter(a => a.sts === 'baru').length;
 await D.say('rara', 'Mbak Rara', n ? `Ada ${n} tamu menunggu di lobi. Silakan temui mereka.` : `Belum ada tamu. Saat ini ada ${open} aduan baru yang belum didisposisi.`);
 const c = await D.choose('rara', 'Mbak Rara', 'Ada yang bisa saya bantu?', ['Rekap aduan hari ini', 'Tidak, terima kasih']);
 if (c === 0) await D.say('rara', 'Mbak Rara', `Hari ini: ${S.td.cases} kasus selesai, ${S.td.miss} aduan terlewat, biaya ${rp(S.td.cost)}. Ketegangan kota ${Math.round(S.tension || 10)}%.`); }
async function talkKasat() { const D = ODLG, ten = S.tension || 10;
 if (S.role === 'kasat') { await D.say('kasat', 'Mas Bima (Ajudan)', S.rapat ? `Siap, Ndan. Ada undangan: ${S.rapat.n} pukul ${tstr(S.rapat.at)}.` : 'Siap, Ndan. Belum ada agenda rapat. Laporan regu ada di Pos Jaga.'); return; }
 await D.say('kasat', 'Bp. Wiryo Atmojo', ten > 50 ? 'Ketegangan di kota sedang tinggi. Utamakan dialog, libatkan Kesbangpol dan Polresta. Jangan sampai ada kekerasan.' : S.war < 50 ? 'Kepercayaan warga menurun. Tangani aduan lebih cepat dan sesuai tahapan sanksi.' : 'Kinerja bagus. Pertahankan, dan jangan lupa jaga aset Pemkot malam ini.');
 const c = await D.choose('kasat', 'Bp. Wiryo Atmojo', 'Ada yang ingin dilaporkan?', ['Lapor situasi kota', 'Mohon arahan soal konflik', 'Tidak ada, Ndan']);
 if (c === 0) await D.say('kasat', 'Bp. Wiryo Atmojo', `Ketertiban ${Math.round(S.tib)}%, kepercayaan warga ${Math.round(S.war)}%. ${S.tib > 75 ? 'Bagus.' : 'Masih perlu ditingkatkan.'}`);
 if (c === 1) await D.say('kasat', 'Bp. Wiryo Atmojo', 'Hadapi ormas dengan audiensi. Kalau petugas diserang, amankan petugas dulu dan serahkan pelaku ke Polresta. Jangan membalas.'); }
async function talkSekre() { const D = ODLG;
 await D.say('sekre', S.role === 'sekre' ? 'Mas Adit' : 'Bu Wening', `Sisa anggaran operasional ${rp(S.ang)}. Hari ini terpakai ${rp(S.td.cost)}.`);
 if ((S.ajuDay || -9) + 3 > S.day) return;
 const c = await D.choose('sekre', 'Sekretariat', 'Ajukan tambahan anggaran operasional?', ['Ajukan Rp 5.000.000 dengan laporan kinerja', 'Tidak perlu']);
 if (c === 0) { S.ajuDay = S.day; if (S.tib > 60 && S.war > 60) { S.ang += 5000000; await D.say('sekre', 'Sekretariat', 'Disetujui. Kinerja bagus jadi dasar pengajuan.'); } else await D.say('sekre', 'Sekretariat', 'Belum disetujui. Ketertiban dan kepercayaan warga harus di atas 60%.'); } }
const KB = {
 agung: ['Bp. Agung (Kabid PGTT)', ['Patroli wilayah per kecamatan itu kunci. Regu yang standby mencegah pelanggaran sebelum terjadi.', 'Personil cadangan bisa ditambahkan ke regu kalau aduan menumpuk. Jangan lupa stamina regu.']],
 ratna: ['Bu Ratna (Kasie Pencegahan)', ['Deteksi dan cegah dini lebih murah daripada penertiban. Sosialisasi ke paguyuban PKL sangat membantu.', 'Pendekatan humanis menaikkan kepercayaan warga. Sesuai Pasal 9: humanis, persuasif, tegas.']],
 lestari: ['Ibu Lestari (Kabid PPUD)', ['Sanksi harus bertahap. Kalau sanksi administratif tidak dilaksanakan, baru dilimpahkan ke PPNS sesuai Pasal 61.', 'Operasi yustisi efektif memberi efek jera, tapi perhatikan ketegangan di masyarakat.']],
 yoga: ['Pak Yoga (Kasie Penegakan Perda)', ['Reklame dan atribut tanpa izin koordinasinya dengan DPMPTSP dan Kesbangpol, bukan DLH.', 'Bawa truk kalau mau mencopot baliho besar, ya.']],
 hartono: ['Bp. Hartono (Kabid Linmas)', ['Satlinmas di kelurahan dibentuk Lurah. Kalau mereka aktif, kejadian darurat bisa ditangani lebih cepat.', 'Musim hujan, kampung tepi sungai seperti Sangkrah dan Semanggi rawan banjir.']],
 slamet: ['Pak Slamet (Kasie Linmas)', ['Kalau banjir, utamakan evakuasi lansia dan anak-anak dulu.', 'Pohon tumbang? Koordinasi dengan DLH, BPBD, dan Damkar.']]};
async function talkKabid(id) { const [nm, lines] = KB[id]; await ODLG.say(id, nm, pick(lines)); }
const RTOPIC = [
 {n: 'Evaluasi penertiban PKL bandel', g: 'tibum', talk: [['agung', 'Relokasi ke shelter bersama Dinas Perdagangan, lalu patroli rutin di titik rawan.'], ['lestari', 'Yang sudah SP3 sebaiknya langsung operasi yustisi supaya jera.'], ['ratna', 'Saya usul sosialisasi ke paguyuban pedagang dulu, Pak.']],
  opt: [['Relokasi & sosialisasi bersama Disdag', {tension: -6, war: 2}], ['Operasi yustisi tegas untuk yang bandel', {tension: 6, tib: 4}], ['Bertahap: sosialisasi dulu, yustisi untuk yang tetap melanggar', {tension: -2, tib: 2, war: 1, best: 1}]]},
 {n: 'Strategi menghadapi protes ormas', g: 'konflik', talk: [['ratna', 'Buka ruang audiensi bersama Kesbangpol. Dengarkan dulu tuntutannya.'], ['lestari', 'Tetap tegakkan aturan, tapi dokumentasikan semua tindakan.'], ['agung', 'Siapkan personil cadangan dan koordinasi Polresta kalau massa besar.']],
  opt: [['Audiensi bersama Kesbangpol & dokumentasi', {tension: -15, war: 2, best: 1}], ['Tegas, bubarkan kalau mengganggu', {tension: 12, tib: 2}]]},
 {n: 'Kesiapsiagaan banjir musim hujan', g: 'linmas', talk: [['hartono', 'Aktifkan Satlinmas di kelurahan tepi sungai dan siapkan logistik.'], ['slamet', 'Perahu karet dan pelampung perlu dicek bersama BPBD.']],
  opt: [['Siagakan Satlinmas & logistik (Rp 1.000.000)', {cost: 1000000, tib: 2, war: 2, best: 1}], ['Tunggu laporan kejadian saja', {war: -2}]]},
 {n: 'Rencana patroli wilayah kecamatan', g: 'tibum', talk: [['agung', 'Shift 1 satu regu per kecamatan. Shift 2 fokus titik malam: Manahan, Ngarsopuro, Sriwedari.'], ['ratna', 'Titik rawan PKL ada di koridor Slamet Riyadi dan sekitar Pasar Gede.']],
  opt: [['Setujui patroli wilayah otomatis tiap shift', {tib: 3, auto: 1, best: 1}], ['Patroli hanya jika ada aduan', {tib: -1}]]}];
async function rapatInternal() {
 const D = ODLG;
 if (S.rapatIntDay === S.day) { await D.say('meja', 'Ruang Rapat', 'Rapat internal hari ini sudah dilaksanakan. Hasilnya sedang dijalankan.'); return; }
 const ti = await D.choose('me', S.name, 'Topik rapat internal:', RTOPIC.map(t => t.n));
 const T = RTOPIC[ti];
 await D.say('me', S.name, `Rapat kita mulai. Topik: ${T.n}. Silakan sampaikan pendapat.`);
 for (const [id, line] of T.talk) await D.say(id, KB[id][0], line);
 const oi = await D.choose('me', S.name, 'Keputusan rapat:', T.opt.map(o => o[0]));
 const E = T.opt[oi][1];
 S.rapatIntDay = S.day; S.st.rapat = (S.st.rapat || 0) + 1; S.xp += E.best ? 40 : 20;
 if (E.tension) addTension(E.tension, E.tension > 0 ? 'keputusan rapat yang keras' : null);
 if (E.tib) S.tib = clamp(S.tib + E.tib, 0, 100); if (E.war) S.war = clamp(S.war + E.war, 0, 100); if (E.cost) S.ang -= E.cost;
 if (E.auto) S.autoSebar = true;
 S.buff = S.buff || {}; S.buff[T.g] = S.min + 24 * 60;
 logm(`Rapat internal: ${T.n} → ${T.opt[oi][0]}`);
 await D.say('me', S.name, `Keputusan: ${T.opt[oi][0]}. ${E.best ? 'Semua bidang sepakat dan siap melaksanakan.' : 'Keputusan diambil, meski ada yang kurang sependapat.'}`);
 checkAch();
}
async function talkRapat() { const D = ODLG; const opts = ['Adakan rapat internal (diskusi bidang)']; if (S.rapat) opts.push(`Tindak lanjuti undangan: ${S.rapat.n}`); opts.push('Tidak jadi'); const c = await D.choose('meja', 'Ruang Rapat', 'Apa yang ingin dilakukan?', opts); if (c === 0) await rapatInternal(); else if (S.rapat && c === 1) { closeOffice(true); rapatModal(); } }
async function talkDarto() { const D = ODLG;
 await D.say('darto', 'Pak Darto', 'Ingat, sanksi harus bertahap sesuai Perda 5/2025. Mau tes pemahaman?');
 const qs = [['PKL sudah ditegur lisan sekali. Tahap berikutnya?', ['Surat pernyataan tidak mengulangi', 'Langsung angkut gerobak', 'Denda Rp5 juta'], 0],
  ['Oknum ormas menolak ditertibkan dan mengancam. Pendekatan terbaik?', ['Libatkan RT/RW, lurah & tokoh masyarakat', 'Langsung tindak tegas', 'Tinggalkan lokasi'], 0],
  ['Aduan PKL dari Kartasura, Sukoharjo. Apa yang dilakukan?', ['Teruskan ke Satpol PP Kabupaten Sukoharjo', 'Kirim regu Surakarta', 'Abaikan'], 0],
  ['Petugas diserang saat penertiban. Langkah tepat?', ['Amankan petugas, serahkan pelaku ke Polresta', 'Balas memukul', 'Rahasiakan kejadian'], 0]];
 const q = pick(qs), sh = q[1].map((x, i) => [x, i]).sort(() => Math.random() - .5);
 const c = await D.choose('darto', 'Pak Darto', q[0], sh.map(x => x[0]));
 if (sh[c][1] === q[2]) { S.xp += 15; await D.say('darto', 'Pak Darto', 'Tepat! +15 XP.'); } else await D.say('darto', 'Pak Darto', `Kurang tepat. Jawabannya: ${q[1][q[2]]}.`); }
async function talkPPNS() { const D = ODLG, n = S.st.ppns || 0;
 await D.say('harjo', 'Pak Harjo (PPNS)', 'Pelanggar yang tidak melaksanakan sanksi administratif bisa dikenai pidana denda sesuai Pasal 61 Perda 5/2025, lewat sidang tindak pidana ringan.');
 if ((S.berkas || 0) > 0) { const c = await D.choose('harjo', 'Pak Harjo (PPNS)', `Ada ${S.berkas} berkas siap dilimpahkan ke pengadilan.`, ['Proses berkas ke sidang tipiring', 'Nanti dulu']); if (c === 0) { S.tib = clamp(S.tib + S.berkas * 1.5, 0, 100); S.xp += 20 * S.berkas; await D.say('harjo', 'Pak Harjo (PPNS)', `${S.berkas} berkas dilimpahkan. Efek jera meningkatkan ketertiban.`); S.berkas = 0; } } }
async function talkBina() { const D = ODLG, B = S.binaan || [];
 if (!B.length) { await D.say('sinta', 'Bu Sinta', 'Belum ada warga binaan hari ini. Pelanggar yang dikenai sanksi pembinaan akan dibawa ke ruangan ini.'); return; }
 const b = B[0];
 await D.say('sinta', 'Bu Sinta', `Ada ${B.length} binaan. Yang pertama: ${b.who} (${AT[b.type].n.toLowerCase()}).`);
 const c = await D.choose('sinta', 'Bu Sinta', 'Program pembinaan:', ['Konseling & edukasi Perda, hubungi keluarga / sekolah', 'Rujuk ke Dinas Sosial untuk pelatihan keterampilan', 'Hukuman fisik (push-up, jemur)']);
 S.binaan = B.slice(1);
 if (c < 2) { S.st.bina = (S.st.bina || 0) + 1; S.war = clamp(S.war + 1.5, 0, 100); S.xp += 15; await D.say('sinta', 'Bu Sinta', 'Pembinaan selesai. Yang bersangkutan berjanji tidak mengulangi.'); }
 else { S.war = clamp(S.war - 8, 0, 100); addTension(8, 'hukuman fisik pada binaan'); await D.say('sinta', 'Bu Sinta', 'Pak... hukuman fisik dilarang. Ini bisa jadi masalah besar kalau terekam.'); }
 checkAch(); }
async function talkGudang() { const D = ODLG, G = S.gudang || [];
 if (!G.length) { await D.say('tono', 'Mas Tono', 'Gudang barang sitaan kosong. Barang hasil penertiban akan dicatat di sini.'); return; }
 await D.say('tono', 'Mas Tono', `Ada ${G.length} barang sitaan: ${G.slice(0, 4).map(x => x.item + (x.sp ? ' (surat pernyataan ✓)' : '')).join(', ')}${G.length > 4 ? ', dan lainnya' : ''}.`);
 const it = G[0], destroy = /alkohol|pangan/i.test(it.item);
 const c = await D.choose('tono', 'Mas Tono', `Tindakan untuk "${it.item}" milik ${it.owner}:`, [destroy ? 'Musnahkan dengan berita acara' : 'Simpan, tunggu pemilik mengurus surat pernyataan', 'Jual barang untuk kas kantor']);
 if (c === 0) { if (destroy) { S.gudang = G.slice(1); S.tib = clamp(S.tib + 1, 0, 100); S.xp += 10; await D.say('tono', 'Mas Tono', 'Barang dimusnahkan dan berita acara dibuat.'); } else await D.say('tono', 'Mas Tono', 'Siap, barang disimpan dengan label pemilik.'); }
 else { S.war = clamp(S.war - 10, 0, 100); S.gudang = G.slice(1); addTension(6, 'barang sitaan dijual'); await D.say('tono', 'Mas Tono', 'Pak, itu melanggar aturan... (kabar ini bocor ke media)'); } }
async function talkPiket() { const D = ODLG, on = S.regu.filter(g => g.sts !== 'lepas');
 await D.say('piket', 'Danru Piket', `Siap! ${SHIFT[curShift()].n}: ${on.map(g => `${g.id} ${STS[g.sts][0].toLowerCase()}`).join(', ')}.`);
 const c = await D.choose('piket', 'Danru Piket', 'Perintah?', ['Kembali ke peta komando', 'Tidak ada']); if (c === 0) closeOffice(); }
async function talkKantin() { const D = ODLG;
 if (S.kantinDay === S.day) { await D.say('sum', 'Bu Sum', 'Wedang jahenya sudah dikirim ke regu tadi, Pak/Bu. Besok lagi nggih.'); return; }
 const c = await D.choose('sum', 'Bu Sum', 'Monggo, mau pesan apa?', ['Wedang jahe & nasi liwet untuk semua regu (Rp 150.000)', 'Teh hangat saja']);
 if (c === 0) { S.kantinDay = S.day; S.ang -= 150000; S.regu.forEach(g => g.st = Math.min(100, g.st + 12)); await D.say('sum', 'Bu Sum', 'Siap! Stamina semua regu bertambah.'); } else await D.say('sum', 'Bu Sum', 'Monggo, teh hangatnya.'); }
async function talkApel() { const D = ODLG, h = hour();
 if (S.apelDay === S.day) { await D.say('tiang', 'Tiang Bendera', 'Apel hari ini sudah dilaksanakan.'); return; }
 if (h < 7 || h >= 9) { await D.say('tiang', 'Tiang Bendera', 'Apel pagi dilaksanakan pukul 07.00–09.00.'); return; }
 const c = await D.choose('tiang', 'Apel Pagi', 'Pimpin apel pagi dengan amanat tentang:', ['Bertindak humanis & sesuai tahapan Perda', 'Target penertiban harus tercapai, tindak tegas!']);
 S.apelDay = S.day; S.regu.forEach(g => g.st = Math.min(100, g.st + 5)); S.xp += 10;
 if (c === 0) { addTension(-5); await D.say('tiang', 'Apel Pagi', 'Personil bersemangat dan siap bertugas dengan humanis.'); } else { addTension(4); await D.say('tiang', 'Apel Pagi', 'Personil bersemangat, tapi berisiko bertindak berlebihan di lapangan.'); } }
/* --- dialog kantor --- */
const ODLG = {
 portrait(who) { const n = OF.npcs.find(x => x.id === who || x.id.startsWith(who)); if (who === 'me') return bust(ROLES.find(r => r.k === S.role).b, 86); if (n && n.look) return `<svg viewBox="-22 -44 44 44" width="86" height="86">${chibi(n.look)}</svg>`; return '<img src="assets/logo.png" alt="" style="width:62px">'; },
 say(who, name, text) { const dlg = $('#odlg'); dlg.style.display = 'flex'; return new Promise(res => { dlg.innerHTML = `<div class="pt">${this.portrait(who)}</div><div class="tx"><div class="nm">${esc(name)}</div><div class="ln"></div><div class="nx">▼</div></div>`; const ln = dlg.querySelector('.ln'); let i = 0, sk = false; const tick = () => { if (sk) i = text.length; ln.textContent = text.slice(0, i); if (i % 6 === 0 && i < text.length) SND.play('blip'); if (i < text.length) { i += 2; setTimeout(tick, 20); } else { dlg.querySelector('.nx').style.visibility = 'visible'; dlg.onclick = () => { dlg.onclick = null; res(); }; } }; dlg.onclick = () => { sk = true; }; tick(); }); },
 choose(who, name, q, opts) { const dlg = $('#odlg'); dlg.style.display = 'flex'; dlg.onclick = null; return new Promise(res => { dlg.innerHTML = `<div class="pt">${this.portrait(who)}</div><div class="tx"><div class="nm">${esc(name)}</div><div class="ln">${q}</div><div class="ch">${opts.map((o, i) => `<button data-i="${i}"><span class="cur">▶</span>${esc(o)}</button>`).join('')}</div></div>`; const bs = [...dlg.querySelectorAll('[data-i]')]; let k = 0; const hi = () => bs.forEach((b, i) => b.classList.toggle('on', i === k)); hi(); const kd = e => { if (e.key === 'ArrowDown') { k = (k + 1) % bs.length; hi(); e.preventDefault(); } else if (e.key === 'ArrowUp') { k = (k - 1 + bs.length) % bs.length; hi(); e.preventDefault(); } else if (e.key === 'Enter') { e.preventDefault(); done(k); } }; const done = i => { document.removeEventListener('keydown', kd); res(i); }; bs.forEach(b => { b.onmouseenter = () => { k = +b.dataset.i; hi(); }; b.onclick = e => { e.stopPropagation(); done(+b.dataset.i); }; }); document.addEventListener('keydown', kd); }); }
};
/* --- gambar kantor --- */
function floorDef() { return `<defs>
 <pattern id="fwood" width="40" height="20" patternUnits="userSpaceOnUse"><rect width="40" height="20" fill="#b07a4a"/><rect width="40" height="1.5" fill="#8a5a32"/><rect x="20" y="10" width="1.5" height="10" fill="#8a5a32"/><rect x="0" width="1.5" height="10" fill="#8a5a32"/></pattern>
 <pattern id="fwood2" width="40" height="20" patternUnits="userSpaceOnUse"><rect width="40" height="20" fill="#c99566"/><rect width="40" height="1.5" fill="#a06d40"/><rect x="12" y="10" width="1.5" height="10" fill="#a06d40"/></pattern>
 <pattern id="fcarpet" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#2f4a7a"/><circle cx="10" cy="10" r="2" fill="#3c5c94"/></pattern>
 <pattern id="fcarpet2" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#6a8a5a"/><path d="M0 10H20M10 0V20" stroke="#5f7d50"/></pattern>
 <pattern id="fmarble" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#ece6da"/><rect width="20" height="20" fill="#e2dacb"/><rect x="20" y="20" width="20" height="20" fill="#e2dacb"/></pattern>
 <pattern id="fterr" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#d8d2c4"/><circle cx="4" cy="5" r="1" fill="#b9b0a0"/><circle cx="12" cy="11" r="1.2" fill="#c5bba8"/></pattern>
 <pattern id="fconcrete" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#9a9a96"/><path d="M0 0H40V40" fill="none" stroke="#8a8a86"/></pattern>
 <pattern id="ftile" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#e8eef0"/><path d="M0 0H20V20" fill="none" stroke="#cfd8dc"/></pattern>
 <pattern id="fyard" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#c9bfa5"/><path d="M20 0L40 20L20 40L0 20Z" fill="#c0b59a"/></pattern>
 <filter id="osh" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="3" stdDeviation="2" flood-opacity=".3"/></filter></defs>`; }
function furniture() {
 const R = (x, y, w, h, c, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${e}/>`;
 const desk = (x, y, w = 120) => `<g filter="url(#osh)">${R(x, y, w, 44, '#6b4423', 'rx="4"')}${R(x + 4, y + 4, w - 8, 36, '#8a5a32', 'rx="3"')}${R(x + w / 2 - 16, y + 6, 32, 20, '#1d2433', 'rx="2"')}${R(x + w / 2 - 14, y + 8, 28, 15, '#5ac8fa')}${R(x + 10, y + 26, 26, 8, '#f4f1e6')}</g>`;
 const chair = (x, y, c = '#2b2b2b') => `<rect x="${x}" y="${y}" width="22" height="20" rx="5" fill="${c}"/>`;
 const plant = (x, y) => `<g filter="url(#osh)"><rect x="${x - 9}" y="${y}" width="18" height="16" rx="3" fill="#8a5a32"/><circle cx="${x}" cy="${y - 4}" r="14" fill="#2f8a3a"/><circle cx="${x - 7}" cy="${y - 8}" r="8" fill="#3ea54a"/></g>`;
 let s = '';
 // Kasat
 s += desk(44, 46, 112) + chair(90, 94, '#5a2a1a') + `<g filter="url(#osh)">${R(8, 8, 26, 30, '#0d0d8c')}${R(8, 8, 26, 5, '#ffcc00')}<image href="assets/logo.png" x="11" y="15" width="20" height="22"/></g>` + `<rect x="166" y="6" width="26" height="8" fill="#d32"/><rect x="166" y="14" width="26" height="8" fill="#fff"/><rect x="165" y="6" width="2" height="36" fill="#777"/>` + plant(176, 210) + `<rect x="6" y="164" width="70" height="36" rx="6" fill="#7a4a2a" filter="url(#osh)"/><rect x="10" y="168" width="62" height="12" rx="4" fill="#a86a3a"/>`;
 // Sekretariat
 s += desk(240, 46, 76) + desk(240, 126, 40) + chair(266, 92) + `<g filter="url(#osh)">${R(322, 40, 34, 76, '#5a6a7a')}${R(326, 46, 26, 10, '#e6b830')}${R(326, 62, 26, 10, '#3a8fd6')}${R(326, 78, 26, 10, '#c0392b')}</g>` + plant(340, 210);
 // Rapat
 s += `<g filter="url(#osh)"><rect x="398" y="82" width="124" height="74" rx="28" fill="#7a4a2a"/><rect x="404" y="88" width="112" height="62" rx="24" fill="#9a6238"/></g>` + [0, 1, 2].map(i => chair(408 + i * 38, 58) + chair(408 + i * 38, 160)).join('') + chair(376, 108) + chair(526, 108) + `<rect x="390" y="6" width="140" height="34" fill="#fff" stroke="#999" filter="url(#osh)"/><text x="460" y="22" font-size="9" text-anchor="middle" fill="#333" font-family="Barlow,sans-serif">AGENDA RAPAT INTERNAL</text><path d="M400 30H520" stroke="#d33" stroke-width="2"/><rect x="530" y="200" width="20" height="30" fill="#2a2a2a"/>`;
 // Bidang PGTT
 s += desk(600, 46, 76) + desk(600, 126, 76) + `<rect x="566" y="6" width="44" height="26" fill="#fff" stroke="#999"/><text x="588" y="23" font-size="8" text-anchor="middle" fill="#0d0d8c" font-family="Barlow,sans-serif" font-weight="800">PGTT</text>` + plant(700, 210);
 // Bidang PPUD
 s += desk(760, 46, 36) + desk(760, 126, 36) + `<g filter="url(#osh)">${R(806, 40, 28, 70, '#4a5a6a')}${R(810, 46, 20, 8, '#e8e2cc')}${R(810, 60, 20, 8, '#e8e2cc')}${R(810, 74, 20, 8, '#e8e2cc')}</g><rect x="726" y="6" width="44" height="26" fill="#fff" stroke="#999"/><text x="748" y="23" font-size="8" text-anchor="middle" fill="#0d0d8c" font-family="Barlow,sans-serif" font-weight="800">PPUD</text>`;
 // Bidang Linmas
 s += desk(880, 46, 36) + desk(880, 126, 36) + `<g filter="url(#osh)"><path d="M928 10H950V30Q950 42 939 46Q928 42 928 30Z" fill="#d62a20" stroke="#ffd400" stroke-width="2"/><path d="M932 18L946 34M946 18L932 34" stroke="#ffd400" stroke-width="2"/></g><text x="900" y="23" font-size="8" text-anchor="middle" fill="#0d0d8c" font-family="Barlow,sans-serif" font-weight="800">LINMAS</text>`;
 // PPNS
 s += desk(4, 322, 70) + `<g filter="url(#osh)">${R(110, 290, 44, 70, '#4a5a6a')}${R(114, 296, 36, 8, '#e8e2cc')}${R(114, 310, 36, 8, '#e8e2cc')}${R(114, 324, 36, 8, '#e8e2cc')}</g>`;
 // Pembinaan
 s += `<g filter="url(#osh)"><rect x="204" y="322" width="80" height="36" rx="5" fill="#8a5a32"/></g>` + chair(214, 362) + chair(250, 362) + `<rect x="200" y="400" width="80" height="34" rx="8" fill="#5a7a9a" filter="url(#osh)"/><rect x="170" y="284" width="140" height="20" fill="#fff"/><text x="240" y="298" font-size="9" text-anchor="middle" fill="#2a5a2a" font-family="Barlow,sans-serif" font-weight="700">RUANG PEMBINAAN</text>`;
 // Lobi
 s += `<g filter="url(#osh)"><rect x="400" y="320" width="160" height="40" rx="18" fill="#0d0d8c"/><rect x="404" y="324" width="152" height="12" rx="6" fill="#ffcc00"/><text x="480" y="352" font-size="10" text-anchor="middle" fill="#fff" font-family="Barlow,sans-serif" font-weight="800">PELAYANAN PENGADUAN</text></g>` + `<g filter="url(#osh)"><rect x="362" y="400" width="34" height="74" rx="6" fill="#8a3a2a"/><rect x="562" y="400" width="34" height="74" rx="6" fill="#8a3a2a"/></g>` + `<image href="assets/logo.png" x="458" y="384" width="44" height="56" opacity=".25"/>` + plant(336, 300) + plant(624, 300) + `<rect x="586" y="292" width="16" height="22" fill="#cfe6ff" stroke="#999"/>`;
 // Gudang
 for (let i = 0; i < 4; i++) s += `<g filter="url(#osh)">${R(640 + i * 40, i === 0 ? 280 : 320, 36, 30, '#8a6a3a')}${R(640 + i * 40, (i === 0 ? 280 : 320) + 12, 36, 3, '#5a4a2a')}</g>`;
 const nG = Math.min(8, (S.gudang || []).length);
 for (let i = 0; i < nG; i++) s += `<g transform="translate(${650 + (i % 4) * 38} ${404 + Math.floor(i / 4) * 30})"><rect width="30" height="20" rx="3" fill="${['#e8612c', '#d9b48a', '#f3f3f3', '#2a8a3a'][i % 4]}" stroke="#333"/><rect x="2" y="2" width="12" height="6" fill="#fff"/></g>`;
 s += `<text x="720" y="470" font-size="9" text-anchor="middle" fill="#222" font-family="Barlow,sans-serif" font-weight="700">BARANG SITAAN: ${(S.gudang || []).length}</text>`;
 // Pos / kantin / mushola
 s += `<g filter="url(#osh)"><rect x="804" y="324" width="70" height="30" rx="4" fill="#6a6450"/><rect x="900" y="300" width="56" height="60" rx="4" fill="#c0392b"/><rect x="904" y="304" width="48" height="10" fill="#fff"/></g><text x="928" y="312" font-size="7" text-anchor="middle" fill="#c0392b" font-family="Barlow,sans-serif" font-weight="800">KANTIN</text><rect x="884" y="410" width="70" height="40" fill="#2a7a4a"/><rect x="890" y="416" width="58" height="28" fill="#3a9a5a"/><text x="919" y="434" font-size="8" text-anchor="middle" fill="#fff" font-family="Barlow,sans-serif">MUSHOLA</text>`;
 // Halaman
 s += `<rect x="0" y="480" width="960" height="120" fill="url(#fyard)"/>` + `<rect x="458" y="500" width="4" height="70" fill="#888"/><rect x="462" y="502" width="34" height="11" fill="#d32"/><rect x="462" y="513" width="34" height="11" fill="#fff"/>`;
 for (let i = 0; i < 4; i++) s += `<g transform="translate(${680 + i * 70} 516)" filter="url(#osh)"><rect width="56" height="34" rx="6" fill="#f2f2f2"/><rect y="14" width="56" height="5" fill="#0d0d8c"/><rect x="38" y="4" width="14" height="26" rx="3" fill="#9fc3e6"/></g>`;
 s += `<g transform="translate(160 516)" filter="url(#osh)"><rect width="110" height="38" rx="6" fill="#3f5a32"/><rect x="84" y="2" width="24" height="34" rx="3" fill="#eee"/></g><rect x="0" y="590" width="960" height="10" fill="#3a4a2a"/><text x="480" y="596" font-size="8" text-anchor="middle" fill="#fff" font-family="Barlow,sans-serif">JL. TENTARA PELAJAR No. 7 · KEL. JEBRES</text>`;
 return s;
}
function officeStatic() {
 let s = floorDef();
 for (const r of ROOMS) s += `<rect x="${r.x * OT}" y="${r.y * OT}" width="${r.w * OT}" height="${r.h * OT}" fill="url(#f${r.f})"/>`;
 // dinding
 let w = '';
 for (let y = 0; y < OH; y++) for (let x = 0; x < OW; x++) {
  const r = roomAt(x, y);
  if (x + 1 < OW && roomAt(x + 1, y) !== r && !DSET.has(dkey(x, y, x + 1, y))) w += `<rect x="${(x + 1) * OT - 4}" y="${y * OT - 4}" width="8" height="${OT + 8}" fill="#4a3a2a"/>`;
  if (y + 1 < OH && roomAt(x, y + 1) !== r && !DSET.has(dkey(x, y, x, y + 1))) w += `<rect x="${x * OT - 4}" y="${(y + 1) * OT - 4}" width="${OT + 8}" height="10" fill="#4a3a2a"/><rect x="${x * OT - 4}" y="${(y + 1) * OT + 4}" width="${OT + 8}" height="4" fill="#6b5640"/>`;
 }
 w += `<rect x="0" y="0" width="960" height="6" fill="#4a3a2a"/><rect x="0" y="0" width="6" height="480" fill="#4a3a2a"/><rect x="954" y="0" width="6" height="480" fill="#4a3a2a"/>`;
 s += furniture() + w;
 for (const r of ROOMS) if (r.id !== 'kor') s += `<g><rect x="${r.x * OT + 8}" y="${r.y * OT + (r.id === 'hal' ? 8 : r.h * OT - 22)}" width="${Math.min(r.w * OT - 16, r.n.length * 6.2 + 14)}" height="16" rx="4" fill="rgba(13,13,140,.85)"/><text x="${r.x * OT + 15}" y="${r.y * OT + (r.id === 'hal' ? 20 : r.h * OT - 10)}" font-size="10" fill="#fff" font-weight="700" font-family="Barlow,sans-serif">${r.n}</text></g>`;
 return s;
}
function officeDraw() {
 if (!$('#office').classList.contains('on')) return;
 OF.npcs = npcList();
 const svgO = $('#osvg'); let s = OF.st || (OF.st = officeStatic());
 s = officeStatic();
 const near = OF.npcs.filter(n => Math.abs(n.x - OF.px) + Math.abs(n.y - OF.py) <= 1);
 for (const n of OF.npcs) {
  const cx = n.x * OT + OT / 2, cy = n.y * OT + OT / 2;
  if (n.look) s += `<g class="npc" data-n="${n.id}" transform="translate(${cx} ${cy - 6}) scale(.95)" style="cursor:pointer">${chibi(n.look)}</g>`;
  else s += `<g class="npc" data-n="${n.id}" style="cursor:pointer"><circle cx="${cx}" cy="${cy}" r="16" fill="#ffcc00" opacity=".35"/><circle cx="${cx}" cy="${cy}" r="6" fill="#ffcc00"/></g>`;
  if (n.id.startsWith('tamu')) s += `<text x="${cx}" y="${cy - 44}" font-size="16" text-anchor="middle">❗</text>`;
 }
 const me = ROLES.find(r => r.k === S.role).b;
 s += `<g id="me" transform="translate(${OF.px * OT + OT / 2} ${OF.py * OT + OT / 2 - 6})">${chibi({uni: '#7a745c', cap: me.cap, hij: me.hijab, skin: me.skin, off: 1, pti: me.uni === 'pti'})}<polygon points="-6,-58 6,-58 0,-50" fill="#ffcc00"/></g>`;
 for (const n of near) s += `<g transform="translate(${n.x * OT + OT / 2} ${n.y * OT - 36})"><rect x="-70" y="-14" width="140" height="22" rx="6" fill="#16193f" opacity=".92"/><text y="2" font-size="11" text-anchor="middle" fill="#ffcc00" font-family="Barlow,sans-serif" font-weight="700">${esc(n.n.split(' · ')[0])} · ${TOUCH ? 'ketuk' : 'tekan E'}</text></g>`;
 svgO.innerHTML = s;
 const r = roomAt(OF.px, OF.py); $('#oroom').textContent = r ? r.n : '';
 { const box = $('#osvg').parentElement; if (box.scrollWidth > box.clientWidth + 4) { const sc = box.scrollWidth / 960, tx = OF.px * OT * sc - box.clientWidth / 2, ty = OF.py * OT * sc - box.clientHeight / 2; if (Math.abs(box.scrollLeft - tx) > box.clientWidth * .3 || Math.abs(box.scrollTop - ty) > box.clientHeight * .3) box.scrollTo({left: tx, top: ty, behavior: 'smooth'}); } }
 $('#otamu').textContent = `Tamu menunggu: ${(S.tamuQ || []).length} · Barang sitaan: ${(S.gudang || []).length} · Binaan: ${(S.binaan || []).length}`;
}
function bfs(tx, ty) {
 const key = (x, y) => x + ',' + y, prev = new Map([[key(OF.px, OF.py), null]]), q = [[OF.px, OF.py]];
 while (q.length) { const [x, y] = q.shift(); if (x === tx && y === ty) break; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = key(nx, ny); if (!prev.has(k) && canStep(x, y, nx, ny)) { prev.set(k, [x, y]); q.push([nx, ny]); } } }
 if (!prev.has(key(tx, ty))) return null; const p = []; let c = [tx, ty]; while (c && !(c[0] === OF.px && c[1] === OF.py)) { p.unshift(c); c = prev.get(key(c[0], c[1])); } return p;
}
function stepTo(nx, ny) { if (OF.busy || !canStep(OF.px, OF.py, nx, ny)) return false; OF.px = nx; OF.py = ny; officeDraw(); return true; }
function walkPath(p, then) { OF.path = p || []; const go = () => { if (!OF.path.length) { then && then(); return; } const [x, y] = OF.path.shift(); if (!stepTo(x, y)) { OF.path = []; return; } setTimeout(go, 110); }; go(); }
async function interact(n) { if (OF.busy || !n) return; OF.busy = true; try { await n.act(); } catch (e) {} OF.busy = false; $('#odlg').style.display = 'none'; dirty.hud = dirty.side = 1; officeDraw(); }
function openOffice() {
 if (!S) return; OF.prev = S.spd || 1; S.spd = 0; OF.px = 11; OF.py = 13;
 $('#office').classList.add('on'); officeDraw();
 $('#odlg').style.display = 'flex'; ODLG.say('rara', 'Selamat datang di Mako', TOUCH ? 'Ketuk lantai untuk berjalan, ketuk tokoh untuk berbicara. Geser layar ke kiri/kanan untuk melihat seluruh kantor.' : 'Gunakan tombol panah / WASD atau klik lantai untuk berjalan. Dekati tokoh lalu tekan E atau klik untuk berbicara.').then(() => { $('#odlg').style.display = 'none'; });
}
function closeOffice(keepPaused) { $('#office').classList.remove('on'); $('#odlg').style.display = 'none'; OF.busy = false; if (!keepPaused) S.spd = OF.prev || 1; dirty.hud = dirty.side = 1; }
$('#osvg').addEventListener('click', e => {
 if (OF.busy) return;
 const g = e.target.closest('[data-n]'), svgO = $('#osvg');
 if (g) { const n = OF.npcs.find(x => x.id === g.dataset.n); if (!n) return; if (Math.abs(n.x - OF.px) + Math.abs(n.y - OF.py) <= 1) return interact(n);
  const cand = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [n.x + dx, n.y + dy]).map(([x, y]) => bfs(x, y)).filter(Boolean).sort((a, b) => a.length - b.length);
  if (cand.length) walkPath(cand[0], () => interact(n)); return; }
 const pt = svgO.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const p = pt.matrixTransform(svgO.getScreenCTM().inverse());
 const p2 = bfs(Math.floor(p.x / OT), Math.floor(p.y / OT)); if (p2) walkPath(p2);
});
document.addEventListener('keydown', e => {
 if (!$('#office').classList.contains('on') || OF.busy) return;
 const d = {ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0]}[e.key];
 if (d) { e.preventDefault(); stepTo(OF.px + d[0], OF.py + d[1]); }
 if (e.key === 'e' || e.key === 'E' || e.key === 'Enter') { const n = OF.npcs.find(n => Math.abs(n.x - OF.px) + Math.abs(n.y - OF.py) <= 1); if (n) { e.preventDefault(); interact(n); } }
 if (e.key === 'Escape') closeOffice();
});
$('#oback').onclick = () => closeOffice();

/* ================= MINIGAME KUIS SOSIALISASI ================= */
const QZ = {
 mudah: [
  ['Apa kepanjangan Satpol PP?', ['Satuan Polisi Pamong Praja', 'Satuan Pengamanan Pemerintah', 'Satuan Polisi Pengaman Publik', 'Satuan Penegak Peraturan'], 0, 'Satpol PP = Satuan Polisi Pamong Praja (PP Nomor 16 Tahun 2018).'],
  ['Semboyan yang tertulis pada lambang Satpol PP adalah…', ['Praja Wibawa', 'Bhayangkara', 'Jalasveva Jayamahe', 'Swa Bhuwana Paksa'], 0, 'Lambang Satpol PP memuat semboyan "Praja Wibawa".'],
  ['Kantor Satpol PP Kota Surakarta beralamat di…', ['Jl. Tentara Pelajar No. 7, Jebres', 'Jl. Slamet Riyadi, Laweyan', 'Jl. Jend. Sudirman, Pasar Kliwon', 'Jl. Adi Sucipto, Banjarsari'], 0, 'Mako Satpol PP Kota Surakarta: Jl. Tentara Pelajar No. 7, Kel. Jebres, Kec. Jebres.'],
  ['Kota Surakarta terdiri dari berapa kecamatan?', ['5', '4', '6', '7'], 0, 'Laweyan, Serengan, Pasar Kliwon, Jebres, dan Banjarsari.'],
  ['Bolehkah mendirikan warung atau kios di atas trotoar?', ['Tidak boleh', 'Boleh jika malam hari', 'Boleh asal kecil', 'Boleh jika bayar retribusi'], 0, 'Perda 5/2025 Pasal 26 huruf c melarang mendirikan warung/toko/kios di ruang milik jalan termasuk trotoar.'],
  ['Membuang sampah ke sungai menurut Perda Kota Surakarta adalah…', ['Dilarang', 'Diperbolehkan', 'Boleh jika sampah organik', 'Boleh saat banjir'], 0, 'Perda 5/2025 Pasal 35 ayat (1) huruf c: setiap orang dilarang membuang sampah atau barang sejenisnya di sungai.'],
  ['Apa kepanjangan Linmas?', ['Pelindungan Masyarakat', 'Lingkungan Masyarakat', 'Lini Masyarakat', 'Lembaga Ketertiban Masyarakat'], 0, 'Linmas = Pelindungan Masyarakat (Perda 5/2025 Bab V).'],
  ['Apa kepanjangan PPNS?', ['Penyidik Pegawai Negeri Sipil', 'Petugas Pengaman Negeri Sipil', 'Penegak Peraturan Negara Setempat', 'Pengawas Pegawai Negeri Sipil'], 0, 'PPNS = Penyidik Pegawai Negeri Sipil, menyidik pelanggaran Perda.'],
  ['Pelajar berseragam nongkrong di warnet saat jam sekolah. Menurut Perda, hal ini…', ['Dilarang', 'Diperbolehkan', 'Boleh jika sudah istirahat', 'Tidak diatur'], 0, 'Perda 5/2025 Pasal 36 ayat (1) huruf e melarang pelajar berada di tempat game online dan sejenisnya dengan seragam sekolah/saat jam sekolah.'],
  ['Ada aduan PKL di Kartasura, Kabupaten Sukoharjo. Siapa yang berwenang menangani?', ['Satpol PP Kabupaten Sukoharjo', 'Satpol PP Kota Surakarta', 'Polresta Surakarta', 'Dinas Perdagangan Surakarta'], 0, 'Perda Kota Surakarta hanya berlaku di wilayah Kota Surakarta. Aduan luar wilayah diteruskan ke Satpol PP daerah setempat.'],
  ['Memasang spanduk di pohon dan tiang listrik tanpa izin adalah…', ['Pelanggaran Perda', 'Hak setiap warga', 'Boleh untuk acara RT', 'Tidak diatur'], 0, 'Perda 5/2025 Pasal 18 ayat (1) huruf b dan Pasal 29 ayat (1) huruf a.'],
  ['Mengemis di persimpangan jalan menurut Perda Kota Surakarta…', ['Dilarang', 'Diperbolehkan', 'Boleh saat hari raya', 'Boleh jika tidak memaksa'], 0, 'Perda 5/2025 Pasal 22 ayat (1) melarang mengemis, menggelandang, mengamen, dan berdagang asongan di jalan dan fasilitas umum.']],
 sedang: [
  ['Perda Kota Surakarta tentang Penyelenggaraan Trantibum serta Pelindungan Masyarakat yang terbaru adalah…', ['Perda Nomor 5 Tahun 2025', 'Perda Nomor 3 Tahun 2008', 'Perda Nomor 12 Tahun 2018', 'Perda Nomor 1 Tahun 2020'], 0, 'Perda Kota Surakarta Nomor 5 Tahun 2025 tentang Penyelenggaraan Ketertiban Umum dan Ketenteraman Masyarakat serta Pelindungan Masyarakat.'],
  ['Menurut Pasal 9 Perda 5/2025, Satpol PP melaksanakan tugas secara…', ['Humanis, persuasif, tegas, dan sesuai SOP', 'Represif dan cepat', 'Rahasia dan tertutup', 'Sesuai keinginan pimpinan'], 0, 'Pasal 9 ayat (1): dilakukan secara humanis, persuasif, tegas, serta mengacu kepada SOP Satpol PP.'],
  ['Pada sebagian besar pasal sanksi Perda 5/2025, sanksi administratif pertama adalah…', ['Teguran lisan', 'Denda administratif', 'Pembongkaran', 'Penyegelan'], 0, 'Daftar sanksi umumnya diawali "a. teguran lisan", lalu teguran tertulis, dan seterusnya.'],
  ['Larangan mengemis, menggelandang, membersihkan kendaraan (sulak), mengamen, dan berdagang asongan di jalan diatur dalam…', ['Pasal 22', 'Pasal 34', 'Pasal 18', 'Pasal 30'], 0, 'Perda 5/2025 Pasal 22 ayat (1).'],
  ['Denda administratif memasang baliho/spanduk tanpa izin di fasilitas umum (Pasal 29) adalah…', ['Rp1 juta – Rp5 juta', 'Rp100 ribu – Rp500 ribu', 'Rp10 juta – Rp50 juta', 'Tidak ada denda'], 0, 'Pasal 29 ayat (2) huruf f: denda paling sedikit Rp1.000.000 dan paling banyak Rp5.000.000.'],
  ['Untuk tugas berdampak sosial luas dan berisiko tinggi, Satpol PP dapat meminta bantuan personil dan peralatan dari…', ['Polri dan TNI', 'Ormas setempat', 'Satpam swasta', 'Warga sekitar'], 0, 'Perda 5/2025 Pasal 7 ayat (1).'],
  ['Siapa yang mengoordinasikan penyelenggaraan trantibum di wilayah kecamatan?', ['Camat', 'Lurah', 'Ketua RW', 'Kapolsek'], 0, 'Perda 5/2025 Pasal 8 ayat (1).'],
  ['Lurah membantu penyelenggaraan trantibum di kelurahan melalui…', ['Satlinmas', 'Karang Taruna', 'PKK', 'Bank Sampah'], 0, 'Perda 5/2025 Pasal 8 ayat (2).'],
  ['Setiap Pol PP dan Satlinmas dalam kegiatan trantibum wajib dilengkapi…', ['Surat perintah serta peralatan dan perlengkapan', 'Senjata api', 'Kendaraan pribadi', 'Kartu pers'], 0, 'Perda 5/2025 Pasal 11.'],
  ['Standar Operasional Prosedur (SOP) Satpol PP Kota Surakarta ditetapkan melalui…', ['Peraturan Wali Kota', 'Peraturan Gubernur', 'Keputusan Camat', 'Undang-Undang'], 0, 'Perda 5/2025 Pasal 9 ayat (2).'],
  ['Menurut Perda 5/2025, penyelenggaraan Linmas dilakukan oleh…', ['Satpol PP', 'BPBD', 'Polresta', 'Dinas Sosial'], 0, 'Pasal 43 ayat (2): penyelenggaraan Linmas dilakukan oleh Satpol PP.'],
  ['Denda PKL yang berjualan menggunakan kendaraan di jalan/fasilitas umum (Pasal 34 ayat (1) huruf g) adalah…', ['Rp1 juta – Rp5 juta', 'Rp100 ribu – Rp1 juta', 'Rp5 juta – Rp10 juta', 'Rp50 ribu'], 0, 'Pasal 34 ayat (2) huruf e.']],
 sulit: [
  ['Berapa jenis ketentuan tertib yang tercantum dalam Pasal 16 ayat (2) Perda 5/2025?', ['13', '10', '9', '15'], 0, 'Tertib tata ruang, jalur hijau/taman/fasum, jalan, sosial, tanah & bangunan, lingkungan, pangan, hiburan & keramaian, PKL, sungai & saluran air, pendidikan, pemondokan, dan kesehatan.'],
  ['Pidana denda paling banyak bagi orang yang tidak melaksanakan sanksi administratif (Pasal 61) adalah…', ['Rp10 juta', 'Rp5 juta', 'Rp50 juta', 'Rp1 juta'], 0, 'Perda 5/2025 Pasal 61 ayat (1).'],
  ['Tahapan penyelenggaraan trantibum oleh Satpol PP menurut Pasal 6 ayat (3) adalah…', ['Perencanaan, pelaksanaan, pelaporan', 'Patroli, penertiban, penyidikan', 'Sosialisasi, teguran, sanksi', 'Pengaduan, disposisi, eksekusi'], 0, 'Pasal 6 ayat (3) huruf a–c.'],
  ['Manakah yang BUKAN kegiatan trantibum menurut Pasal 6 ayat (4)?', ['Penyidikan tindak pidana umum', 'Deteksi dan cegah dini', 'Patroli', 'Penanganan unjuk rasa dan kerusuhan massa'], 0, 'Pasal 6 ayat (4): deteksi & cegah dini, pembinaan & penyuluhan, patroli, pengamanan, pengawalan, penertiban, penanganan unjuk rasa & kerusuhan massa.'],
  ['Sanksi bagi orang yang mabuk dan mengganggu ketertiban umum (Pasal 25 ayat (4)) adalah…', ['Pembinaan dan/atau penghentian dan pembubaran kegiatan', 'Denda Rp10 juta', 'Pencabutan izin usaha', 'Pembongkaran'], 0, 'Pasal 25 ayat (4).'],
  ['Denda administratif penjualan minuman beralkohol di luar tempat berizin (Pasal 25 ayat (3)) adalah…', ['Rp1 juta – Rp10 juta', 'Rp100 ribu – Rp5 juta', 'Rp10 juta – Rp100 juta', 'Rp500 ribu'], 0, 'Pasal 25 ayat (3) huruf g.'],
  ['Rencana strategis trantibum disusun berdasarkan…', ['Identifikasi dan pemetaan wilayah rawan gangguan', 'Jumlah aduan media sosial', 'Usulan ormas', 'Anggaran tahun lalu'], 0, 'Perda 5/2025 Pasal 12 ayat (2).'],
  ['Tata cara pengenaan sanksi administratif Pasal 18–41 diatur lebih lanjut dalam…', ['Peraturan Wali Kota', 'Peraturan Menteri', 'Keputusan Kasatpol PP', 'Perda tersendiri'], 0, 'Perda 5/2025 Pasal 42.'],
  ['Kepala Satgas Linmas Kota dijabat oleh…', ['Pejabat yang membidangi Linmas', 'Wali Kota', 'Kapolresta', 'Camat'], 0, 'Perda 5/2025 Pasal 45 ayat (2) huruf a.'],
  ['Peraturan Pemerintah yang mengatur tentang Satuan Polisi Pamong Praja adalah…', ['PP Nomor 16 Tahun 2018', 'PP Nomor 6 Tahun 2010', 'PP Nomor 32 Tahun 2004', 'PP Nomor 12 Tahun 2019'], 0, 'PP Nomor 16 Tahun 2018 tentang Satuan Polisi Pamong Praja (dasar "Mengingat" Perda 5/2025).'],
  ['Sanksi terberat bagi bangunan liar di trotoar/sempadan sungai menurut Pasal 28 antara lain…', ['Pembongkaran bangunan dan pencabutan izin', 'Teguran lisan saja', 'Pidana penjara 5 tahun', 'Denda Rp100 ribu'], 0, 'Pasal 28 huruf f dan g.'],
  ['Sanksi administratif bagi penyelenggara rumah kos (Pasal 39 ayat (2)) diawali dengan…', ['Teguran tertulis', 'Teguran lisan', 'Denda', 'Penyegelan'], 0, 'Berbeda dari pasal lain, Pasal 39 ayat (2) diawali "a. teguran tertulis".']]
};
const QS = {lvl: null, list: [], i: 0, score: 0, streak: 0, timer: null, left: 0, useTimer: true};
function quizHome() {
 clearInterval(QS.timer);
 $('#qbox').innerHTML = `<img src="assets/logo.png" alt="" style="width:74px"><h1 class="cond" style="font-size:clamp(34px,6vw,64px);margin:8px 0">KUIS SOSIALISASI<br><span style="color:var(--gold)">SATPOL PP KOTA SURAKARTA</span></h1>
 <p class="sm" style="font-size:17px;max-width:640px;margin:0 auto 18px">Soal dari Perda Kota Surakarta No. 5 Tahun 2025, PP No. 16 Tahun 2018 tentang Satpol PP, dan pengetahuan umum Satpol PP. Cocok untuk pembuka acara sosialisasi.</p>
 <div class="qlv">${[['mudah', 'Mudah', 'Pengetahuan umum', '#3ec46d'], ['sedang', 'Sedang', 'Isi Perda 5/2025', '#ffcc00'], ['sulit', 'Sulit', 'Pasal & sanksi rinci', '#e8403a']].map(([k, n, d, c]) => `<button class="qlvb" data-l="${k}" style="border-color:${c}"><b style="color:${c}">${n}</b><span>${d}</span><span class="sm">10 soal</span></button>`).join('')}</div>
 <label class="sm" style="display:inline-flex;gap:8px;align-items:center;margin-top:14px"><input type="checkbox" id="qt" ${QS.useTimer ? 'checked' : ''}> Batas waktu 20 detik per soal</label>
 <div style="margin-top:16px"><button class="btn" id="qback">Kembali ke menu utama</button></div>`;
 $('#qbox').querySelectorAll('[data-l]').forEach(b => b.onclick = () => { SND.init(); quizStart(b.dataset.l); });
 $('#qt').onchange = e => QS.useTimer = e.target.checked;
 $('#qback').onclick = () => show('title');
}
function quizStart(lvl) {
 QS.lvl = lvl; QS.i = 0; QS.score = 0; QS.streak = 0;
 QS.list = [...QZ[lvl]].sort(() => Math.random() - .5).slice(0, 10).map(([q, o, c, e]) => { const ord = o.map((x, i) => [x, i]).sort(() => Math.random() - .5); return {q, o: ord.map(x => x[0]), c: ord.findIndex(x => x[1] === c), e}; });
 quizQ();
}
function quizQ() {
 clearInterval(QS.timer);
 const Q = QS.list[QS.i], L = 'ABCD';
 $('#qbox').innerHTML = `<div class="qtop"><span>Level ${QS.lvl.toUpperCase()} · Soal ${QS.i + 1}/${QS.list.length}</span><span>Skor <b>${QS.score}</b>${QS.streak >= 2 ? ` · 🔥 ${QS.streak} beruntun` : ''}</span></div>
 ${QS.useTimer ? '<div class="qbar"><i id="qtm"></i></div>' : ''}<h2 class="qq">${esc(Q.q)}</h2>
 <div class="qopt">${Q.o.map((o, i) => `<button data-o="${i}"><b>${L[i]}</b><span>${esc(o)}</span></button>`).join('')}</div><div id="qex"></div>`;
 $('#qbox').querySelectorAll('[data-o]').forEach(b => b.onclick = () => quizAns(+b.dataset.o));
 if (QS.useTimer) { QS.left = 20; const tm = $('#qtm'); tm.style.width = '100%'; QS.timer = setInterval(() => { QS.left -= .1; tm.style.width = (QS.left / 20 * 100) + '%'; tm.style.background = QS.left < 6 ? '#e8403a' : '#ffcc00'; if (QS.left <= 0) quizAns(-1); }, 100); }
}
function quizAns(k) {
 clearInterval(QS.timer);
 const Q = QS.list[QS.i], bs = [...$('#qbox').querySelectorAll('[data-o]')], ok = k === Q.c;
 bs.forEach((b, i) => { b.disabled = true; if (i === Q.c) b.classList.add('ok'); else if (i === k) b.classList.add('no'); });
 if (ok) { QS.streak++; QS.score += 10 + (QS.useTimer ? Math.round(QS.left) : 0) + (QS.streak >= 3 ? 5 : 0); SND.play('success'); } else { QS.streak = 0; SND.play('fail'); }
 $('#qex').innerHTML = `<div class="qexp ${ok ? 'g' : 'r'}"><b>${ok ? 'Benar!' : k < 0 ? 'Waktu habis!' : 'Kurang tepat.'}</b> ${esc(Q.e)}</div><button class="btn pri" id="qn" style="margin-top:12px;font-size:18px">${QS.i + 1 < QS.list.length ? 'Soal berikutnya →' : 'Lihat hasil'}</button>`;
 $('#qn').onclick = () => { QS.i++; if (QS.i < QS.list.length) quizQ(); else quizEnd(); };
}
function quizEnd() {
 const max = QS.list.length * (10 + (QS.useTimer ? 20 : 0)) , pct = QS.score / Math.max(1, QS.list.length * 10);
 const title = pct >= 2 ? 'Sahabat Pol PP Teladan!' : pct >= 1.2 ? 'Warga Tertib Perda!' : pct >= .7 ? 'Cukup Paham, Ayo Belajar Lagi!' : 'Yuk Kenali Perda Kota Surakarta!';
 SND.play('achieve');
 $('#qbox').innerHTML = `<img src="assets/logo.png" alt="" style="width:70px"><h2 class="cond" style="font-size:44px;margin:6px 0">${title}</h2><div class="qscore">${QS.score}</div><p class="sm" style="font-size:16px">Level ${QS.lvl} · ${QS.list.length} soal</p>
 <div class="tbtn" style="justify-content:center"><button class="btn pri" id="qa">Main lagi</button><button class="btn" id="qh">Pilih level</button><button class="btn" id="qm">Menu utama</button></div>`;
 $('#qa').onclick = () => quizStart(QS.lvl); $('#qh').onclick = quizHome; $('#qm').onclick = () => show('title');
}
document.addEventListener('keydown', e => { if (!$('#quiz').classList.contains('on')) return; const n = '1234'.indexOf(e.key); const b = $('#qbox').querySelector(`[data-o="${n}"]`); if (n >= 0 && b && !b.disabled) quizAns(n); if (e.key === 'Enter' && $('#qn')) $('#qn').click(); });

/* ---------------- loop & screens ---------------- */
let last = performance.now(), lastSide = 0;
function loop(now) {
 const dt = Math.min(.25, (now - last) / 1000); last = now;
 if (S && M && $('#game').classList.contains('on')) {
  if (S.spd > 0 && !modalOpen) { acc += dt * S.spd * 2; while (acc >= .25) { step(.25); acc -= .25; } FR = acc; } else FR = 0;
  drawDyn(now);
  if (dirty.hud || now - lastSide > 1000) { drawHud(); dirty.hud = 0; }
  if (dirty.feed) { drawFeed(); dirty.feed = 0; }
  if (dirty.side || now - lastSide > 1000) { drawSide(); dirty.side = 0; lastSide = now; }
 }
 requestAnimationFrame(loop);
}
function show(id) { document.querySelectorAll('.scr').forEach(s => s.classList.toggle('on', s.id === id)); }
$('#title').style.backgroundImage = 'url(assets/balaikota.jpg)';
const saved = load(); if (saved && saved.v >= 3 && !saved.over) { $('#bCont').hidden = false; $('#bCont').textContent = `Lanjutkan permainan · ${saved.name} · Hari ke-${saved.day}`; }
setInterval(() => { if (S && !S.over && $('#game').classList.contains('on')) save(); }, 20000);
addEventListener('pagehide', () => { if (S && !S.over) save(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && S && !S.over) save(); });
function migrate(x) { (x.regu || []).forEach(g => { if (g.pam) g.n = PAM_N; }); x.opd = Object.assign(OPD_DEF(), x.opd || {}); if (x.autoRingan === undefined) x.autoRingan = true; x.v = 4; return x; }
$('#bCont').onclick = () => { S = migrate(saved); startGame(); };
let role = null;
const randName = () => pick(FN) + ' ' + pick(LN);
$('#bNew').onclick = () => {
 let h = '', grp = '';
 for (const r of ROLES) { if (r.g !== grp) { grp = r.g; h += `<div class="rgrp">${grp}</div>`; } h += `<button class="rc" data-k="${r.k}">${bust({uni: 'pdh', ...r.b})}<div><h3>${r.n}</h3><div class="sm">${r.d}</div><div class="perk">${r.perk}</div></div></button>`; }
 $('#rgrid').innerHTML = h;
 $('#rgrid').querySelectorAll('.rc').forEach(b => b.onclick = () => { role = b.dataset.k; $('#rgrid').querySelectorAll('.rc').forEach(x => x.classList.toggle('sel', x === b)); $('#bStart').disabled = false; });
 $('#pname').value = randName(); show('roles');
};
$('#bQuiz').onclick = () => { SND.init(); show('quiz'); quizHome(); };
$('#bRand').onclick = () => $('#pname').value = randName();
$('#bStart').onclick = () => { SND.init(); SND.play('achieve'); newGame(role, ($('#pname').value.trim() || randName()).slice(0, 28)); startGame(); guide(1); };
function startGame() { show('game'); drawMap(); dirty.hud = dirty.side = dirty.feed = 1; }
fetch('map.json').then(r => r.json()).then(m => {
 M = m; M.kel.forEach(k => KN[k.n] = k.id); buildGraph();
 $('#bNew').disabled = false; $('#bNew').textContent = 'Mulai baru';
}).catch(() => { $('#bNew').textContent = 'Peta gagal dimuat'; });
requestAnimationFrame(loop);
window.__game = {get S() { return S; }, punglIEvent, sidangModal, staminaModal, stamina, addEtik, checkAch, ACH, step, spawn, sendPam, sendKeliling, dispatch, opdModal, spawnRapat, get M() { return M; }, dbg: () => ({modalOpen, regu: S.regu.map(g => g.id + ':' + g.sts), guard: S.guard})};
}
