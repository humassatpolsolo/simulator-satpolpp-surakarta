/* Simulator Satpol PP Kota Surakarta — v0.2 (dasar)
   Data: peta GIS RBI 1:25.000 + pemekaran Perda 14/2017 (54 kelurahan), Perda Kota Surakarta No. 5 Tahun 2025,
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
const STK = {dishub:'Dishub', disdag:'Dinas Perdagangan', dlh:'DLH', dinsos:'Dinas Sosial', dinkes:'Dinas Kesehatan', dpupr:'DPUPR', dpmptsp:'DPMPTSP (perizinan)', dkpp:'DKPP (pangan & pertanian)', disdik:'Dinas Pendidikan', bpbd:'BPBD', damkar:'Damkar', kecamatan:'Kecamatan', kelurahan:'Kelurahan', polresta:'Polresta', kodim:'Kodim', kesbangpol:'Kesbangpol', dukcapil:'Dispendukcapil', disbudpar:'Disbudpar', pdam:'Perumda Air Minum Toya Wening', pln:'PLN (instansi vertikal)', bnn:'BNN Kota Surakarta'};
// Tingkat kesulitan pelanggar (fiktif, tanpa menyebut organisasi nyata)
const TIER = [
 {n:'Warga biasa, kooperatif', k:0, col:'#3ec46d'},
 {n:'Perlu persuasi', k:1, col:'#9bd35a'},
 {n:'Menengah, sulit diajak bicara', k:2, col:'#ffcc00'},
 {n:'Oknum mengaku anggota ormas', k:3, col:'#ff9a3c'},
 {n:'Oknum mengaku kader / simpatisan parpol', k:3, col:'#ff9a3c'},
 {n:'Alot, sudah sering melawan petugas', k:4, col:'#ff5a5a'},
 {n:'Oknum aparat / mengaku kenal pejabat', k:4, col:'#d50000'}];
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
 parkir:{n:'Parkir liar di jalur bebas parkir', c:'PRK', col:'#4f9dff', g:'nonwew', nw:'dishub', ps:'Pasal 19 ayat (3)–(4): jalur bebas parkir diatur ketentuan LLAJ — kewenangan Dishub', L:ladder(['Teguran lisan','TT','Penindakan bersama Dishub (derek / gembok)']), need:4, stk:['dishub'], h:[7,23], w:6, sla:150, kel:['Manahan','Sriwedari','Sudiroprajan','Kestalan','Gilingan','Kampung Baru','Purwosari'], who:'Juru parkir'},
 rumija:{n:'Barang / material di ruang milik jalan', c:'RMJ', col:'#9a7b4f', g:'tibum', ps:'Pasal 20 ayat (1) huruf b–c', L:ladder(['Teguran lisan','TT','Mengembalikan keadaan semula','Pembongkaran']), need:6, angkut:'ringan', stk:['dpupr','kelurahan'], h:[7,18], w:3, sla:300, who:'Pemilik barang'},
 vandal:{n:'Corat-coret / perusakan fasilitas umum', c:'VDL', col:'#8f8fa8', g:'tibum', ps:'Pasal 18 ayat (1) huruf a–b', L:ladder(['Teguran lisan','TT','Mengembalikan keadaan semula','Denda administratif Rp100rb–5jt']), need:4, stk:['dlh','kelurahan'], h:[0,24], w:3, sla:300, who:'Pelaku'},
 ternak:{n:'Hewan ternak dilepas di jalur hijau / taman', c:'TRN', col:'#a98a5a', g:'tibum', ps:'Pasal 18 ayat (1) huruf e', L:ladder(['Teguran lisan','TT','Mengembalikan keadaan semula','Denda administratif Rp100rb–5jt']), need:3, stk:['dkpp'], h:[6,18], w:2, sla:240, kel:['Mojosongo','Kadipiro','Joglo','Banjarsari','Jebres','Banyuanyar'], who:'Pemilik ternak'},
 pengamen:{n:'Pengamen / pak ogah di persimpangan', c:'AMN', col:'#21a0a0', g:'tibum', soc:1, ps:'Pasal 22 ayat (1)', L:ladder(['Teguran lisan & pendataan','TT','Pembinaan (rujuk Dinas Sosial)','Denda administratif Rp100rb–5jt']), need:4, stk:['dinsos','dishub'], h:[8,23], w:4, sla:200, kel:['Purwosari','Manahan','Kestalan','Jebres','Kemlayan','Gilingan'], who:'Pengamen'},
 sumbangan:{n:'Minta sumbangan di jalan tanpa izin', c:'SMB', col:'#3fb8c9', g:'tibum', ps:'Pasal 21 ayat (1)', L:ladder(['Teguran lisan','TT','Penghentian kegiatan','Denda administratif Rp100rb–5jt']), need:3, stk:['kelurahan'], h:[8,17], w:2, sla:240, who:'Peminta sumbangan'},
 odgj:{n:'ODGJ terlantar di jalan', c:'ODG', col:'#27a7c7', g:'tibum', soc:1, ps:'Pasal 18 ayat (1) huruf c (menghuni fasum) — penanganan bersama Dinsos/Dinkes; Pasal 23 bila ada penelantaran keluarga', L:['Pendampingan & pendataan','Penjangkauan, rujuk Dinas Sosial / Dinkes','Antar ke keluarga'], rec:1, need:4, stk:['dinsos','dinkes'], h:[0,24], w:2, sla:150, who:'Warga'},
 mabuk:{n:'Mabuk & mengganggu ketertiban umum', c:'MBK', col:'#d9563f', g:'tibum', ps:'Pasal 25 ayat (1) huruf c', L:['Pembinaan','Penghentian & pembubaran kegiatan', PPNS], need:6, stk:['polresta'], h:[20,27], w:3, sla:90, who:'Sekelompok pemuda'},
 bising:{n:'Kebisingan / petasan melebihi batas', c:'BSG', col:'#e8c13a', g:'tibum', ps:'Pasal 30 ayat (1)', L:ladder(['Teguran lisan','TT','Pembinaan','Penghentian sementara kegiatan']), need:4, stk:['kelurahan','polresta'], h:[19,26], w:4, sla:90, who:'Penyelenggara'},
 pelajar:{n:'Pelajar berseragam di tempat umum saat jam sekolah', c:'PLJ', col:'#6c8cff', g:'tibum', ps:'Pasal 36 ayat (1) huruf e, h', L:ladder(['Teguran lisan','TT','Pembinaan (panggil orang tua & sekolah)']), need:4, stk:['disdik'], h:[8,13], w:3, sla:120, kel:['Manahan','Sriwedari','Purwosari','Jebres','Kestalan'], who:'Beberapa pelajar'},
 reklame:{n:'Spanduk / baliho tanpa izin', c:'RKL', col:'#b06ee6', g:'gakda', ps:'Pasal 29 ayat (1) huruf a', L:ladder(['Teguran lisan','TT','Pencopotan & pembersihan','Penghentian kegiatan','Pembongkaran','Denda administratif Rp1–5jt']), need:4, angkut:'ringan', stk:['dpmptsp'], h:[6,18], w:5, sla:360, who:'Pemasang'},
 bangunan:{n:'Bangunan di trotoar / sempadan sungai', c:'BGN', col:'#c95a5a', g:'gakda', ps:'Pasal 26 huruf b–c, sanksi Pasal 28', L:ladder(['Teguran lisan','TT','Pembinaan','Pembatasan kegiatan pembangunan','Penghentian pekerjaan pembangunan','Pembongkaran bangunan']), need:16, angkut:'berat', heavy:'Pembongkaran', stk:['dpupr','kecamatan','kelurahan'], h:[8,16], w:2, sla:720, kel:['Sangkrah','Semanggi','Joyotakan','Pucang Sawit','Jebres','Mojosongo','Serengan'], who:'Pemilik bangunan'},
 hiburan:{n:'Tempat hiburan / keramaian tanpa izin', c:'HBR', col:'#e35da0', g:'gakda', ps:'Pasal 32 ayat (2)', L:ladder(['Teguran lisan','TT','Penghentian sementara / penyegelan','Penghentian tetap kegiatan']), need:6, stk:['dpmptsp','polresta', 'disbudpar'], h:[21,28], w:2, sla:120, who:'Pengelola'},
 mirasjual:{n:'Penjualan minuman beralkohol tanpa izin', c:'MRS', col:'#b8323a', g:'gakda', ps:'Pasal 25 ayat (1) huruf b', L:ladder(['Teguran lisan','TT','Penghentian sementara kegiatan','Penghentian tetap kegiatan','Pembekuan perizinan berusaha','Pencabutan perizinan berusaha','Denda administratif Rp1–10jt']), need:6, angkut:'ringan', stk:['dpmptsp','polresta', 'disbudpar'], h:[18,27], w:2, sla:150, who:'Pemilik warung'},
 sungai:{n:'Buang sampah ke sungai / saluran', c:'SNG', col:'#2f8fd6', g:'gakda', ps:'Pasal 35 ayat (1) huruf c', L:ladder(['Teguran lisan','TT','Pembinaan & kerja sosial','Mengembalikan kondisi semula']), need:3, stk:['dlh'], h:[5,22], w:3, sla:300, kel:['Sangkrah','Semanggi','Mojo','Joyotakan','Pucang Sawit','Gilingan','Nusukan'], who:'Warga'},
 pangan:{n:'Penjualan pangan tidak layak konsumsi', c:'PGN', col:'#7aa84a', g:'gakda', ps:'Pasal 31 ayat (1) huruf a', L:ladder(['Teguran lisan','TT','Pembinaan','Penghentian sementara kegiatan','Penghentian tetap kegiatan','Denda administratif Rp1–10jt']), need:4, angkut:'ringan', stk:['dkpp','dinkes'], h:[6,18], w:2, sla:240, kel:['Sudiroprajan','Kampung Baru','Pasar Kliwon','Kemlayan','Jebres'], who:'Pedagang'},
 kos:{n:'Rumah kos melanggar ketentuan', c:'KOS', col:'#c77dff', g:'gakda', ps:'Pasal 39 ayat (1)', L:['Teguran tertulis','Pembekuan sementara kegiatan usaha','Penghentian tetap kegiatan usaha','Pencabutan izin', PPNS], need:6, stk:['kelurahan','dpmptsp', 'disbudpar'], h:[20,26], w:1.5, sla:300, kel:['Jebres','Kentingan','Pucang Sawit','Mojosongo','Manahan'], who:'Penyelenggara kos'},
 pklbandel:{n:'PKL bandel kembali berjualan setelah ditertibkan', c:'PKB', col:'#ff7a1a', g:'tibum', ps:'Pasal 34 ayat (1) huruf c–d', L:ladder(['Teguran lisan','TT','Mengembalikan kondisi semula (angkut lapak)','Denda administratif Rp100rb–5jt']), need:10, angkut:'ringan', stk:['disdag','kelurahan'], h:[7,22], w:4, sla:180, kel:['Sriwedari','Purwosari','Kemlayan','Kampung Baru','Sudiroprajan','Manahan','Kestalan'], who:'Pedagang', hist:[3,4,5,6], tier:[2,2,5,5,1]},
 pengemis:{n:'Pengemis di persimpangan & pertokoan', c:'PGM', col:'#2fb6a3', g:'tibum', soc:1, ps:'Pasal 22 ayat (1)', L:ladder(['Teguran lisan & pendataan','TT','Pembinaan (rujuk Dinas Sosial)','Denda administratif Rp100rb–5jt']), need:4, stk:['dinsos'], h:[7,22], w:4, sla:240, kel:['Sriwedari','Sudiroprajan','Kestalan','Kampung Baru','Manahan','Purwosari'], who:'Seorang ibu', tier:[0,1]},
 gelandangan:{n:'Gelandangan tidur di emperan / bawah jembatan', c:'GLD', col:'#1f9e8f', g:'tibum', soc:1, ps:'Pasal 20 ayat (1) huruf a & Pasal 22 ayat (1)', L:ladder(['Teguran lisan & pendataan','TT','Mengembalikan keadaan semula (rujuk shelter Dinsos)']), need:4, stk:['dinsos','kelurahan'], h:[20,30], w:3, sla:300, kel:['Gilingan','Kestalan','Sudiroprajan','Jebres','Sangkrah'], who:'Seorang tunawisma', tier:[0,1]},
 sulak:{n:'Pembersih kendaraan (sulak) di lampu merah', c:'SLK', col:'#34c3b0', g:'tibum', soc:1, ps:'Pasal 22 ayat (1)', L:ladder(['Teguran lisan & pendataan','TT','Pembinaan (rujuk Dinas Sosial)','Denda administratif Rp100rb–5jt']), need:4, stk:['dinsos','dishub'], h:[8,21], w:3, sla:200, kel:['Purwosari','Manahan','Kestalan','Jebres','Kemlayan','Gilingan','Pajang'], who:'Dua remaja', tier:[0,1,1,2]},
 silver:{n:'Manusia silver / badut jalanan', c:'SLV', col:'#aab4c8', g:'tibum', soc:1, ps:'Pasal 22 ayat (1)', L:ladder(['Teguran lisan & pendataan','TT','Pembinaan (rujuk Dinas Sosial)','Denda administratif Rp100rb–5jt']), need:4, stk:['dinsos'], h:[9,21], w:2, sla:200, kel:['Manahan','Purwosari','Sriwedari','Jebres'], who:'Seorang pemuda', tier:[0,1,1]},
 atribut:{n:'Bendera / atribut ormas & parpol di fasum tanpa izin', c:'ATR', col:'#d94a8c', g:'gakda', ps:'Pasal 29 ayat (1) huruf a', L:ladder(['Teguran lisan','TT','Pencopotan & pembersihan','Penghentian kegiatan','Denda administratif Rp1–5jt']), need:6, angkut:'ringan', stk:['kesbangpol','kelurahan'], h:[7,20], w:3, sla:360, who:'Pemasang', tier:[1,2,3,3,4,4,5]},
 sampah:{n:'Buang sampah sembarangan di fasum', c:'SMP', col:'#7a9a3a', g:'gakda', ps:'Pasal 29 ayat (1) huruf b', L:ladder(['Teguran lisan','TT','Membersihkan & memulihkan kondisi semula','Penghentian kegiatan','Denda administratif Rp1–5jt']), need:3, stk:['dlh','kelurahan'], h:[5,22], w:4, sla:300, who:'Warga'},
 bakar:{n:'Membakar sampah di permukiman', c:'BKR', col:'#c46a2a', g:'gakda', ps:'UU 18/2008 Pasal 29 ayat (1) huruf g jo. Pasal 29 ayat (1) huruf b Perda 5/2025', L:ladder(['Teguran lisan','TT','Penghentian kegiatan','Mengembalikan kondisi semula']), need:3, stk:['dlh','kelurahan'], h:[6,19], w:3, sla:120, who:'Warga'},
 hewan:{n:'Hewan peliharaan berkeliaran mengganggu warga', c:'HWN', col:'#b88a5a', g:'gakda', ps:'Pasal 29 ayat (1) huruf d', L:ladder(['Teguran lisan','TT','Mengembalikan / mengganti kerusakan','Denda administratif Rp1–5jt']), need:3, stk:['dkpp','kelurahan'], h:[6,22], w:3, sla:300, who:'Pemilik hewan'},
 kandang:{n:'Kandang ternak berbau di permukiman', c:'KDG', col:'#8a6a3a', g:'gakda', ps:'Pasal 29 ayat (1) huruf e', L:ladder(['Teguran lisan','TT','Penghentian kegiatan','Pembongkaran']), need:4, angkut:'ringan', stk:['dkpp','kelurahan'], h:[8,16], w:1.5, sla:480, kel:['Mojosongo','Kadipiro','Jebres','Sangkrah','Semanggi'], who:'Pemilik kandang'},
 gazebo:{n:'Gazebo / posko / tenda di ruang milik jalan', c:'GZB', col:'#8f6aa8', g:'gakda', ps:'Pasal 26 huruf d', L:ladder(['Teguran lisan','TT','Pembinaan','Penghentian pekerjaan pembangunan','Pembongkaran bangunan']), need:8, angkut:'berat', stk:['dpupr','kecamatan'], h:[8,17], w:1.5, sla:480, who:'Pemilik', tier:[1,2,3,3]},
 drainase:{n:'Saluran drainase ditutup bangunan', c:'DRN', col:'#4a7ab0', g:'gakda', ps:'Pasal 26 huruf f, Pasal 35 ayat (1) huruf a', L:ladder(['Teguran lisan','TT','Mengembalikan kondisi semula','Pembongkaran']), need:8, angkut:'berat', stk:['dpupr','kelurahan'], h:[8,16], w:1.5, sla:480, who:'Pemilik bangunan'},
 tawuran:{n:'Tawuran / kerumunan pelajar', c:'TWR', col:'#ff4f4f', g:'tibum', ps:'Pasal 36 ayat (1) huruf c', L:ladder(['Teguran lisan','TT','Pembinaan (panggil orang tua & sekolah)']), need:12, stk:['polresta','disdik'], h:[13,18], w:1, sla:45, who:'Sekelompok pelajar', tier:[1,2,2,5]},
 konser:{n:'Pengamanan konser / festival di Manahan', c:'KSR', col:'#ffb000', g:'pam', khusus:1, ps:'Pasal 6 ayat (4) huruf d (pengamanan) jo. Pasal 32 (izin keramaian)', L:['Pengamanan & pengaturan PKL sekitar lokasi','Sterilisasi area & penutupan jalan','Pembubaran kegiatan'], rec:0, need:24, stk:['polresta','dishub','disdag'], h:[16,22], w:.4, sla:90, kel:['Manahan'], who:'Panitia'},
 vvip:{n:'Pengamanan kunjungan tamu VVIP', c:'VIP', col:'#ffd700', g:'pam', khusus:1, ps:'Pasal 6 ayat (4) huruf d–e (pengamanan & pengawalan)', L:['Pengamanan rute & sterilisasi PKL','Pengamanan ring luar bersama aparat','Penutupan total kawasan'], rec:1, need:24, stk:['polresta','kodim','dishub'], h:[8,16], w:.3, sla:90, kel:['Kampung Baru','Baluwarti','Keprabon'], who:'Protokol'},
 takjil:{n:'Penataan PKL pasar takjil / pasar malam', c:'TKJ', col:'#e0a030', g:'tibum', khusus:1, ps:'Pasal 34 ayat (1) huruf d (penataan PKL)', L:['Penataan & sosialisasi lokasi','Teguran lisan pedagang di luar zona','Pengangkutan lapak di luar zona'], rec:0, need:10, stk:['disdag','kelurahan','dishub'], h:[14,20], w:.5, sla:120, kel:['Kauman','Sriwedari','Manahan','Kampung Baru'], who:'Paguyuban pedagang'},
 ri7:{n:'PGOT berkumpul di sekitar kediaman Presiden RI ke-7', c:'RI7', col:'#ffd700', g:'tibum', soc:1, khusus:1, ps:'Pasal 22 ayat (1)', L:ladder(['Teguran lisan & pendataan','TT','Pembinaan (rujuk Dinas Sosial)','Denda administratif Rp100rb–5jt']), need:8, stk:['dinsos','kelurahan','polresta'], h:[6,20], w:.8, sla:90, kel:['Sumber'], lm:'Rumah Presiden RI ke-7', who:'Sekelompok warga dari luar kota', tier:[0,1,1,2]},
 coffee:{n:'Sarpras coffee shop memakai trotoar / citywalk', c:'CFS', col:'#a0522d', g:'gakda', khusus:1, ps:'Pasal 20 ayat (1) huruf b–c & Pasal 26 huruf c', L:ladder(['Teguran lisan','TT','Mengembalikan keadaan semula (angkut kursi & meja)','Pembongkaran']), need:8, angkut:'ringan', stk:['disdag','dpmptsp','dishub'], h:[9,23], w:1.2, sla:180, kel:['Sriwedari','Purwosari','Penumping','Kemlayan','Keprabon'], who:'Pengelola coffee shop', tier:[1,2,2,3,5]},
 ormas:{n:'Massa ormas memprotes penertiban', c:'ORM', col:'#ff2d55', g:'konflik', ps:'Pasal 6 ayat (4) huruf g (penanganan unjuk rasa & kerusuhan massa), Pasal 7 (bantuan Polri/TNI)', L:['Audiensi & dialog bersama Kesbangpol','Terima perwakilan, pengamanan bersama Polresta','Bubarkan paksa massa'], rec:1, need:24, stk:['kesbangpol','polresta'], h:[9,22], w:0, sla:60, who:'Koordinator lapangan ormas'},
 serang:{n:'Petugas diserang saat penertiban', c:'SRG', col:'#ff0033', g:'konflik', ps:'Pasal 7 (bantuan Polri/TNI) & Pasal 11; tindak pidana diproses Polresta', L:['Mundur teratur, amankan petugas & lapor Polresta','Amankan pelaku bersama Polresta, visum & laporan polisi','Balas dengan kekerasan'], rec:1, need:16, stk:['polresta','dinkes'], h:[8,23], w:0, sla:30, who:'Pelaku penyerangan'},
 ancam:{n:'Petugas diancam oknum LSM', c:'ACM', col:'#e0115f', g:'konflik', ps:'Pasal 9 (humanis, tegas, sesuai SOP); pengancaman diproses Polresta', L:['Tetap tenang, dokumentasikan & lapor atasan','Laporkan ke Polresta atas pengancaman','Konfrontasi balik di lokasi'], rec:0, need:8, stk:['polresta'], h:[8,22], w:0, sla:60, who:'Oknum LSM'},
 demomako:{n:'Unjuk rasa di depan Mako Satpol PP', c:'DMK', col:'#ff3d6e', g:'konflik', ps:'Pasal 6 ayat (4) huruf d & g (pengamanan, penanganan unjuk rasa)', L:['Terima perwakilan & dialog terbuka','Pengamanan ring bersama Polresta, dialog terbatas','Tutup gerbang & abaikan massa'], rec:0, need:20, stk:['polresta','kesbangpol'], h:[9,16], w:0, sla:60, who:'Koordinator aksi'},
 pohon:{n:'Pohon tumbang menutup jalan', c:'PHN', col:'#3e9b4f', g:'linmas', ps:'Pasal 43–47 Perda 5/2025 (penyelenggaraan Linmas)', L:['Amankan & tutup lokasi','Evakuasi warga','Bantu penanganan bersama dinas'], rec:2, need:6, angkut:'berat', stk:['dlh','bpbd','damkar'], h:[0,24], w:2, sla:60},
 banjir:{n:'Genangan / banjir permukiman', c:'BJR', col:'#2e6fd6', g:'linmas', ps:'Pasal 43–47 Perda 5/2025 (penyelenggaraan Linmas)', L:['Amankan & tutup lokasi','Evakuasi warga','Bantu penanganan bersama dinas'], rec:1, need:12, stk:['bpbd','damkar','kelurahan'], h:[0,24], w:1, sla:60, kel:['Sangkrah','Semanggi','Joyotakan','Pucang Sawit','Jebres','Kedung Lumbu'], season:1},
 kebakaran:{n:'Kebakaran (pengamanan lokasi)', c:'KBK', col:'#ff5a2a', g:'linmas', ps:'Pasal 43–47 Perda 5/2025 (penyelenggaraan Linmas)', L:['Amankan & tutup lokasi','Evakuasi warga','Bantu penanganan bersama dinas'], rec:0, need:6, stk:['damkar','polresta'], h:[0,24], w:1, sla:30},
 demo:{n:'Unjuk rasa di depan Balaikota', c:'DMO', col:'#ff3d6e', g:'pam', ps:'Pasal 6 ayat (4) huruf d & g (pengamanan, penanganan unjuk rasa)', L:['Pengamanan persuasif & dialog','Bentuk barikade (PHH)','Pembubaran paksa'], rec:0, need:30, stk:['polresta','kodim'], h:[9,16], w:.5, sla:60, kel:['Kampung Baru'], who:'Massa aksi'},
 esk:{n:'Menawarkan jasa seks komersial di tempat umum', c:'ESK', col:'#c2185b', g:'tibum', soc:1, ps:'Pasal 24 ayat (1) huruf c', L:ladder(['Teguran lisan','TT','Pembinaan (rujuk Dinas Sosial)']), need:6, stk:['dinsos','polresta'], h:[20,28], w:1.2, sla:180, kel:['Gilingan','Kestalan','Setabelan','Jebres','Sangkrah'], who:'Seorang perempuan'},
 oplosan:{n:'Membuat / menjual minuman oplosan', c:'OPL', col:'#8e0000', g:'gakda', ps:'Pasal 25 ayat (1) huruf a', L:['Teguran lisan','Peringatan tertulis','Penghentian sementara kegiatan','Penghentian tetap kegiatan','Denda administratif Rp1–10 juta', PPNS], need:8, angkut:'ringan', stk:['polresta','dinkes'], h:[16,26], w:1, sla:240, kel:['Mojosongo','Semanggi','Mojo','Kadipiro','Joglo'], who:'Pemilik warung'},
 penginapan:{n:'Penginapan membiarkan praktik terlarang', c:'PNG', col:'#7b1fa2', g:'gakda', ps:'Pasal 37 ayat (1)', L:['Teguran tertulis','Pembekuan sementara kegiatan usaha','Penghentian tetap kegiatan usaha','Pencabutan izin','Denda administratif Rp500rb–5jt'], need:6, stk:['dpmptsp','kelurahan', 'disbudpar'], h:[19,27], w:.8, sla:600, kel:['Gilingan','Kestalan','Keprabon','Kepatihan Wetan'], who:'Pengelola penginapan'},
 tukanggigi:{n:'Praktik tukang gigi / pengobatan tanpa izin', c:'TGI', col:'#00897b', g:'gakda', ps:'Pasal 41 ayat (1)', L:['Teguran lisan','Teguran tertulis','Penghentian kegiatan'], need:3, stk:['dinkes'], h:[9,17], w:.6, sla:720, who:'Pemilik praktik'},
 jualhewan:{n:'Jual beli hewan di fasilitas umum', c:'JHW', col:'#a1887f', g:'gakda', ps:'Pasal 29 ayat (1) huruf c', L:ladder(['Teguran lisan','TT','Membersihkan & memulihkan kondisi semula','Penghentian kegiatan','Denda administratif Rp1–5 juta']), need:5, angkut:'ringan', stk:['dkpp','disdag'], h:[6,12], w:.8, sla:240, kel:['Pasar Kliwon','Sangkrah','Jebres','Nusukan'], who:'Pedagang hewan'},
 rokokpelajar:{n:'Pelajar merokok dengan seragam sekolah', c:'RKP', col:'#6d4c41', g:'tibum', ps:'Pasal 36 ayat (1) huruf d', L:['Teguran lisan','Teguran tertulis (surat ke sekolah)','Pembinaan bersama sekolah & orang tua'], need:3, stk:['disdik'], h:[7,15], w:1, sla:120, who:'Beberapa pelajar'},
 rongsok:{n:'Kendaraan rusak / rongsokan dibiarkan di jalan', c:'RSK', col:'#757575', g:'tibum', ps:'Pasal 20 ayat (1) huruf d', L:ladder(['Teguran lisan','TT','Mengembalikan keadaan semula (pindahkan kendaraan)','Pembongkaran / pengangkutan']), need:5, angkut:'berat', stk:['dishub','kelurahan'], h:[7,17], w:.8, sla:600, who:'Pemilik kendaraan'},
 // ---- aduan di luar kewenangan Satpol PP (tombol "Orak Kudu Satpol PP") ----
 nw_jalan:{n:'Jalan berlubang membahayakan pengendara', c:'JLN', col:'#90a4ae', g:'nonwew', nw:'dpupr', ps:'Bukan kewenangan Satpol PP — pemeliharaan jalan oleh DPUPR', L:[], need:0, stk:['dpupr'], h:[0,24], w:1.2, sla:600, who:'Pelapor'},
 nw_sampahtps:{n:'Sampah TPS menumpuk belum diangkut', c:'TPS', col:'#90a4ae', g:'nonwew', nw:'dlh', ps:'Bukan kewenangan Satpol PP — pengangkutan sampah oleh DLH', L:[], need:0, stk:['dlh'], h:[0,24], w:1.2, sla:600, who:'Pelapor'},
 nw_air:{n:'Air PDAM mati sejak pagi', c:'AIR', col:'#90a4ae', g:'nonwew', nw:'pdam', ps:'Bukan kewenangan Satpol PP — layanan Perumda Air Minum Toya Wening', L:[], need:0, stk:['pdam'], h:[0,24], w:.9, sla:600, who:'Pelapor'},
 nw_maling:{n:'Pencurian sepeda motor di kampung', c:'CRI', col:'#90a4ae', g:'nonwew', nw:'polresta', ps:'Bukan kewenangan Satpol PP — tindak pidana ditangani Polresta', L:[], need:0, stk:['polresta'], h:[0,24], w:.9, sla:600, who:'Pelapor'},
 nw_ktp:{n:'Pengurusan KTP-el / KK lambat', c:'KTP', col:'#90a4ae', g:'nonwew', nw:'dukcapil', ps:'Bukan kewenangan Satpol PP — administrasi kependudukan oleh Dispendukcapil', L:[], need:0, stk:['dukcapil'], h:[7,20], w:.8, sla:600, who:'Pelapor'},
 nw_lalin:{n:'Lampu lalu lintas mati, persimpangan semrawut', c:'LLN', col:'#90a4ae', g:'nonwew', nw:'dishub', ps:'Bukan kewenangan Satpol PP — rekayasa & sarana lalu lintas oleh Dishub', L:[], need:0, stk:['dishub'], h:[0,24], w:.9, sla:300, who:'Pelapor'},
 nw_listrik:{n:'Listrik padam satu RW', c:'PLN', col:'#90a4ae', g:'nonwew', nw:'pln', ps:'Bukan kewenangan Satpol PP — gangguan listrik ditangani PLN', L:[], need:0, stk:['pln'], h:[0,24], w:.7, sla:300, who:'Pelapor'},
 nw_bansos:{n:'Bantuan sosial belum cair', c:'BNS', col:'#90a4ae', g:'nonwew', nw:'dinsos', ps:'Bukan kewenangan Satpol PP — penyaluran bansos oleh Dinas Sosial', L:[], need:0, stk:['dinsos'], h:[7,20], w:.7, sla:600, who:'Pelapor'},
 nw_narkoba:{n:'Dugaan peredaran narkoba di kos', c:'NRK', col:'#90a4ae', g:'nonwew', nw:'bnn', ps:'Bukan kewenangan Satpol PP — narkotika ditangani BNN Kota / Polresta', L:[], need:0, stk:['bnn','polresta'], h:[0,24], w:.6, sla:300, who:'Pelapor'},
 nw_pohonrawan:{n:'Pohon besar rawan tumbang (belum tumbang)', c:'PRW', col:'#90a4ae', g:'nonwew', nw:'dlh', ps:'Bukan kewenangan Satpol PP — perawatan & pemangkasan pohon oleh DLH', L:[], need:0, stk:['dlh'], h:[7,17], w:.7, sla:600, who:'Pelapor'},
 nw_sekolah:{n:'Keluhan PPDB / zonasi sekolah', c:'PPD', col:'#90a4ae', g:'nonwew', nw:'disdik', ps:'Bukan kewenangan Satpol PP — urusan Dinas Pendidikan', L:[], need:0, stk:['disdik'], h:[7,20], w:.5, sla:600, who:'Pelapor'},
 nw_puskesmas:{n:'Antrean layanan puskesmas terlalu lama', c:'PKM', col:'#90a4ae', g:'nonwew', nw:'dinkes', ps:'Bukan kewenangan Satpol PP — layanan kesehatan oleh Dinas Kesehatan', L:[], need:0, stk:['dinkes'], h:[7,16], w:.5, sla:600, who:'Pelapor'},
 wl_parkir:{n:'Mobil warga parkir sembarangan menutup gang', c:'GNG', col:'#26a69a', g:'nonwew', nw:'kelurahan', wil:1, ps:'Masalah tingkat lingkungan — dimediasi RT/RW, Lurah & Satlinmas (Pasal 8 ayat (2))', L:[], need:0, stk:['kelurahan'], h:[6,23], w:1.2, sla:600, who:'Pelapor'},
 wl_cekcok:{n:'Adu mulut antarwarga di gang', c:'CKC', col:'#26a69a', g:'nonwew', nw:'kelurahan', wil:1, ps:'Masalah tingkat lingkungan — dimediasi RT/RW, Lurah & Satlinmas (Pasal 8 ayat (2))', L:[], need:0, stk:['kelurahan'], h:[8,22], w:1, sla:600, who:'Pelapor'},
 wl_iri:{n:'Tetangga saling sindir & menyebar gosip', c:'GSP', col:'#26a69a', g:'nonwew', nw:'kelurahan', wil:1, ps:'Masalah tingkat lingkungan — dimediasi RT/RW, Lurah & Satlinmas (Pasal 8 ayat (2))', L:[], need:0, stk:['kelurahan'], h:[8,21], w:.8, sla:600, who:'Pelapor'},
 wl_pagar:{n:'Sengketa pagar & pohon antartetangga', c:'PGR', col:'#26a69a', g:'nonwew', nw:'kelurahan', wil:1, ps:'Masalah tingkat lingkungan — dimediasi RT/RW, Lurah & Satlinmas (Pasal 8 ayat (2))', L:[], need:0, stk:['kelurahan'], h:[8,18], w:.8, sla:720, who:'Pelapor'},
 wl_ronda:{n:'Warga enggan ikut ronda, poskamling kosong', c:'RND', col:'#26a69a', g:'nonwew', nw:'kelurahan', wil:1, ps:'Masalah tingkat lingkungan — Satlinmas & RT/RW (Pasal 8 ayat (2))', L:[], need:0, stk:['kelurahan'], h:[18,23], w:.6, sla:720, who:'Pelapor'}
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
 ['opsar','Operasi Tepat Sasaran','Laksanakan 1 opsar saat masalah benar-benar gawat', s => (s.st.opsar || 0) >= 1],
 ['pemimpin','Komandan yang Mendelegasikan','Beri 5 perintah langsung ke para Kabid', s => (s.st.ord || 0) >= 5],
 ['bijak','Atasan yang Bijak','Tanyakan keperluan & putuskan tepat 3 pengajuan pinjaman anggota', s => (s.st.loanOK || 0) >= 3],
 ['walikota','Kepercayaan Wali Kota','Capai 2 arahan Wali Kota', s => (s.st.wk || 0) >= 2],
 ['mediator','Guyub Rukun','Serahkan 5 masalah antarwarga ke Kelurahan & Satlinmas', s => (s.st.wil || 0) >= 5],
 ['diklat','Lulus Hari Pertama','Selesaikan semua misi Mode Cerita', s => s.st.diklat],
 ['sidang','Sidang di Mako','Gelar sidang tipiring bersama Pengadilan Negeri di kantor Satpol PP', s => (s.st.sidang || 0) >= 1],
 ['kompak','Satuan yang Kompak','Laksanakan 4 kegiatan refreshing bersama personil', s => (s.st.refr || 0) >= 4],
 ['sehat','Pimpinan yang Peduli Anggota','Tangani 3 personil sakit dengan memberi istirahat/berobat', s => (s.st.peduliSakit || 0) >= 3],
 ['dilema','Kepala Dingin','Ambil 5 keputusan tepat pada situasi mendesak', s => (s.st.dilOK || 0) >= 5],
 ['orak','Orak Kudu Satpol PP','Teruskan 5 aduan ke instansi yang benar-benar berwenang', s => (s.st.orak || 0) >= 5],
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
const DIFF = [{n: 'Mudah', spawn: .7, loss: .7, strikes: 3, thr: 15, budget: 1.25, drain: .8, d: 'Aduan lebih jarang, penalti ringan, 3 teguran sebelum mutasi.'}, {n: 'Normal', spawn: 1, loss: 1, strikes: 2, thr: 25, budget: 1, drain: 1, d: 'Seimbang.'}, {n: 'Sulit', spawn: 1.35, loss: 1.3, strikes: 2, thr: 35, budget: .8, drain: 1.2, d: 'Aduan lebih sering, warga cepat kecewa, anggaran ketat.'}];
let pickDiff = 1;
const DF = () => DIFF[S && S.diff != null ? S.diff : 1];
function newGame(role, name) {
 const regu = REGU.map(([id, sh, danru], i) => ({id, sh, danru, n: id === 'TRC' ? 6 : 8, st: 100, sts: 'lepas', op: null, b: {skin: pick(['#c98d5e','#b97b50','#d39a6c','#c4875a']), cap: 'baret', uni: 'pdl', pips: 1, hijab: [2, 4].includes(i) ? '#2f3a2b' : null}}));
 PAMU.forEach(([id, asset, danru]) => regu.push({id, sh: -1, pam: asset, danru, n: PAM_N, st: 100, sts: 'pos', op: null, b: {skin: '#c98d5e', cap: 'baret', uni: 'pti', pips: 0}}));
 regu.forEach(g => { if (HOMEKEC[g.id]) g.home = HOMEKEC[g.id]; });
 const arm = [];
 for (const [t, V] of Object.entries(VT)) for (let i = 1; i <= V.count; i++) arm.push({id: `${V.p}-${i}`, t, sts: 'siaga'});
 S = {v: 4, diff: pickDiff, mapK: 54, opd: Object.assign(OPD_DEF(), role === 'linmas' ? {kelurahan: 80, kecamatan: 75} : {}), autoRingan: true, autoSebar: true, role, name, day: 1, min: 7 * 60, spd: 1, tib: 62, war: 64, ang: 50000000 * ((ROLES.find(r => r.k === role).fx.budget) || 1) * DIFF[pickDiff].budget, xp: 0, regu, arm, adu: [], ops: [], hist: {}, guard: {}, nid: 1, log: [], ach: {}, hint: true,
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
  if (g.pam || g.sts === 'opsar') continue;
  if (g.sh === sh) { if (g.sts === 'lepas') { if (g.cuti && g.cd && g.cd.cuti === S.day && !init) continue; g.cuti = 0; g.sts = 'siaga'; g.st = 100; } }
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
  const cand = Object.entries(AT).filter(([k, t]) => inHours(t.h, h) && !((t.g === 'pam' || t.khusus) && busy(k)) && !t.season && !(S.supp && S.supp[k] > S.min && Math.random() < .75));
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
 const tier = T.g === 'konflik' ? pick([3, 4, 5]) : T.rec !== undefined || T.g === 'linmas' || T.nw ? -1 : pick(T.tier || [0, 0, 0, 1, 1, 1, 2, 2, 3, 4, 5, 6]);
 const org = T.g === 'konflik' ? (type === 'ancam' ? pick(LSM) : pick(ORMAS)) : type === 'atribut' ? pick(PARTAI).n : null;
 const a = {id: S.nid++, type, org, kel: K.id, node, key, tier, t: S.min, sev: T.khusus ? 2 : 1, sts: 'baru', src: T.g === 'pam' ? 'Intelijen / surat masuk' : pick(SRC), who: T.who || 'Warga', esc: 0};
 S.adu.push(a);
 S.recent = (S.recent || []).filter(r => r.t > S.min - 2880); S.recent.push({type, kec: K.k, t: S.min});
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
 a.sts = 'terlewat'; S.st.miss = (S.st.miss || 0) + 1; dirty.side = dirty.hud = 1; checkAch();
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
 const a = S.adu.filter(x => x.sts === 'baru' && !x.out && x.kel >= 0 && !op.skip.includes(x.id) && AT[x.type].g !== 'pam' && !AT[x.type].nw).map(x => [x, Math.hypot(M.gn[x.node][0] - p.x, M.gn[x.node][1] - p.y)]).filter(([, d]) => d < 110).sort((x, y) => x[1] - y[1])[0];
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
 <div class="chips"><button class="chip on" data-ar="">Seluruh kota<small>54 kelurahan</small></button>${KEC5.map(k => `<button class="chip" data-ar="${k}">Kec. ${k}${g.home === k ? '<small>wilayah regu</small>' : ''}</button>`).join('')}</div>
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
 if (S.over) return; S.over = 1; S.spd = 0; fieldQ.length = 0; lapQ.length = 0; save(); SND.play('gong');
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
 ['ishoma', 'Ishoma', 'Istirahat, sholat, makan 60 menit. Paling efektif di jam 11.30–13.00 atau 17.30–19.00.', 15000, 30, 60],
 ['liwet', 'Sego liwet', 'Sego liwet khas Solo dibungkus daun pisang, dimakan di pos. Bisa saat bertugas.', 15000, 22, 0],
 ['sate', 'Sate kambing', 'Makan sate kambing bareng di warung sate. 40 menit, tenaga pulih banyak.', 40000, 40, 40],
 ['tengkleng', 'Tengkleng', 'Tengkleng kambing hangat di Pasar Klewer. 35 menit, bikin semangat lagi.', 30000, 35, 35],
 ['cuti', 'Berikan cuti 1 hari', 'Regu libur sampai jadwal shift berikutnya, pulang ke keluarga. Stamina penuh, tapi regu tidak bisa ditugaskan hari ini.', 0, 100, 0]];
const ishomaJam = () => { const h = hour(); return (h >= 11.5 && h < 13) || (h >= 17.5 && h < 19); };
function staminaModal(gid) {
 const g = S.regu.find(x => x.id === gid); g.cd = g.cd || {};
 const busy = ['jalan', 'lokasi', 'kembali'].includes(g.sts);
 const why = k => (k === 'esteh' || k === 'liwet') && g.cd[k] > S.min ? `bisa lagi pukul ${tstr(g.cd[k])}` : k === 'cuti' && g.pam ? 'personil Pam Aset bergantian, tidak bisa cuti regu' : k === 'cuti' && g.cd.cuti && S.day - g.cd.cuti < 3 ? 'baru cuti, bisa lagi 3 hari setelahnya' : k === 'cuti' && busy ? 'regu sedang menangani tugas' : k === 'apres' && g.cd.apres === S.day ? 'sudah diberikan hari ini' : ['makan', 'ishoma', 'sate', 'tengkleng'].includes(k) && busy ? 'regu sedang menangani tugas' : g.restUntil > S.min && k !== 'apres' ? 'regu sedang istirahat' : '';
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
 if (k === 'liwet') { g.st = Math.min(100, g.st + 22); g.cd.liwet = S.min + 180; logm(`Sego liwet untuk ${g.id} (+22% stamina)`); toast('Sego liwet datang', `${g.n} bungkus sego liwet untuk ${g.id}. "Wah, mantap, Ndan!"`); }
 else if (k === 'cuti') { const o = S.ops.find(x => x.id === g.op); if (o && (o.kind === 'standby' || o.kind === 'keliling')) { o.veh.forEach(v => { const V = S.arm.find(x => x.id === v); if (V) V.sts = 'siaga'; }); S.ops.splice(S.ops.indexOf(o), 1); } g.sts = 'lepas'; g.op = null; g.cuti = 1; g.cd.cuti = S.day; g.st = 100; S.st.cuti = (S.st.cuti || 0) + 1; logm(`Regu ${g.id} diberi cuti sampai shift berikutnya`); toast('Cuti diberikan', `Regu ${g.id} pulang ke keluarga. Kembali bertugas dengan stamina penuh.`); }
 else if (k === 'esteh') { g.st = Math.min(100, g.st + 15); g.cd.esteh = S.min + 120; logm(`Es teh untuk ${g.id}: segar lagi (+15% stamina)`); toast('Es teh datang', `${g.n} gelas es teh manis untuk ${g.id}. "Matur nuwun, Ndan!"`); }
 else if (k === 'apres') { const b = (S.streak3 || 0) >= 2 ? 20 : 12; g.st = Math.min(100, g.st + b); g.cd.apres = S.day; g.morale = S.day; S.war = clamp(S.war + .5, 0, 100); logm(`Apresiasi pimpinan untuk ${g.id} (+${b}% stamina)`); toast('Apresiasi', `Anggota ${g.id} bersemangat: "Siap, terima kasih, Ndan!"`); }
 else { const mins = D[5], bonus = D[4] + (k === 'ishoma' && ishomaJam() ? 12 : 0) + ((k === 'sate' || k === 'tengkleng') && hour() >= 11 && hour() < 14 ? 5 : 0);
  g.restUntil = S.min + mins; g.restGain = bonus; g.restKind = k;
  if (g.sts === 'standby') g.rest = 1; else if (g.sts === 'siaga') g.sts = 'istirahat'; else if (g.sts === 'keliling') { const op = S.ops.find(o => o.id === g.op); if (op) recall(op, 'mako'); }
  const KN = {makan: 'makan siang bersama', ishoma: 'ishoma', sate: 'makan sate kambing', tengkleng: 'makan tengkleng'}; logm(`${g.id} ${KN[k]} ${mins} menit`); toast(D[1], `${g.id} beristirahat ${mins} menit, stamina +${bonus}% setelahnya`); }
 SND.play('success'); dirty.side = dirty.hud = 1; checkAch();
}

/* ================= PIMPINAN: perintah ke Kabid, tekanan Wali Kota, pinjaman anggota, OPSAR (v0.8) ================= */
const isPimp = () => S.role === 'kasat' || S.role === 'sekre';
const KABID = {pgtt: {n: 'Kabid PGTT', nm: 'Agung Prasetyo'}, ppud: {n: 'Kabid PPUD', nm: 'Lestari Wulandari'}, linmas: {n: 'Kabid Linmas', nm: 'Hartono Wibisono'}};
const KEC5b = ['Laweyan', 'Banjarsari', 'Jebres', 'Pasar Kliwon', 'Serengan'];
function freeRegu() { return S.regu.filter(g => !g.pam && g.id !== 'LMS' && ['siaga', 'standby', 'keliling'].includes(g.sts)); }
function vehFor(g, pers) {
 const o = S.ops.find(x => x.id === g.op); if (o && (o.kind === 'standby' || o.kind === 'keliling')) return [];
 const v = []; let cap = 0;
 for (const t of g.id === 'TRC' ? ['trail'] : ['rangga', 'apv', 'pregio', 'bak', 'bus']) for (const x of S.arm.filter(y => y.t === t && y.sts === 'siaga')) { if (cap >= pers) break; v.push(x.id); cap += VT[t].cap; }
 return v;
}
// Kabid mengerahkan regu menangani semua aduan "baru" yang cocok, tanpa adegan lapangan (diselesaikan tim Kabid)
function kabidSweep(filter, who) {
 const list = S.adu.filter(a => a.sts === 'baru' && !a.out && filter(a, AT[a.type])); let n = 0;
 for (const a of list) {
  const gs = freeRegu().sort((x, y) => Math.hypot(...(() => { const p = M.gn[a.node], q = M.gn[(S.ops.find(o => o.id === x.op) || {}).node || M.mako.node]; return [p[0] - q[0], p[1] - q[1]]; })()) - Math.hypot(...(() => { const p = M.gn[a.node], q = M.gn[(S.ops.find(o => o.id === y.op) || {}).node || M.mako.node]; return [p[0] - q[0], p[1] - q[1]]; })()));
  const g = gs[0]; if (!g) break;
  const T = AT[a.type], pers = Math.min(g.n, Math.max(2, needOf(a)));
  const veh = vehFor(g, pers); if (g.sts === 'siaga' && !veh.length) continue;
  dispatch(a, [g.id], pers, veh, T.stk.slice());
  const op = S.ops.find(o => o.adu === a.id && o.kind === 'aduan'); if (op) { op.auto = who; n++; }
 }
 return n;
}
function autoHandle(a, op) {
 const T = AT[a.type], rec = recIdx(a), k = a.tier >= 0 ? TIER[a.tier].k : 0;
 op.reply = a.tier >= 3 ? 'teg' : 'sol';
 const r = resolve(a, op, rec, BEST(k));
 logm(`${KABID[op.auto] ? KABID[op.auto].n : 'Tim'} menuntaskan aduan #${a.id} (${T.n}) di Kel. ${esc(M.kel[a.kel].n)}: ${'★'.repeat(r.stars)}`);
 recall(op); dirty.side = dirty.hud = 1;
}
const ORD = {
 pgtt: [['keliling', 'Perintahkan semua regu patroli keliling kecamatan', 'Regu yang siaga/standby berkeliling di kecamatan masing-masing dan menangani pelanggaran ringan sendiri.'],
  ['sapu', 'Tuntaskan semua aduan ketertiban yang belum ditangani', 'Kabid PGTT mengerahkan regu terdekat. Kasus ditangani timnya tanpa Anda turun ke lapangan.']],
 ppud: [['gakda', 'Tuntaskan semua aduan penegakan Perda yang menumpuk', 'Kabid PPUD menangani kasus gakda (reklame, bangunan, miras, dll.) sesuai tahapan sanksi.'],
  ['kajian', 'Minta kajian: perlukah operasi besar (opsar)?', 'Kabid PPUD memetakan tingkat kegawatan tiap jenis pelanggaran dan mengusulkan opsar bila perlu.']],
 linmas: [['satlinmas', 'Aktifkan Satlinmas seluruh kelurahan (12 jam)', 'Kejadian darurat lebih cepat ditangani dan risiko aset tak terjaga berkurang.'],
  ['bencana', 'Tuntaskan semua kejadian darurat / bencana', 'Kabid Linmas mengerahkan regu dan Satlinmas ke lokasi kejadian.']]};
function kabidOrder(b, k) { if (locked('kabid')) return lockMsg('kabid');
 S.ordDay = S.ordDay || {}; const key = b + k;
 if (S.ordDay[key] === S.day && k !== 'kajian') { toast(KABID[b].n, 'Perintah ini sudah dilaksanakan hari ini.'); return; }
 const tired = S.regu.filter(g => !g.pam && g.sts !== 'lepas').reduce((s, g) => s + g.st, 0) / Math.max(1, S.regu.filter(g => !g.pam && g.sts !== 'lepas').length) < 35;
 const run = () => {
  S.ordDay[key] = S.day; let msg = '';
  if (k === 'keliling') { const gs = S.regu.filter(g => g.sh === curShift() && !g.pam && ['siaga', 'standby'].includes(g.sts)); gs.forEach(g => sendKeliling(g.id, g.home || null)); msg = `Siap, Ndan! ${gs.length} regu berkeliling di wilayah masing-masing.`; }
  else if (k === 'sapu') { const n = kabidSweep((a, T) => T.g === 'tibum' && !T.nw, 'pgtt'); msg = n ? `Siap, Ndan! ${n} aduan ketertiban sedang kami tuntaskan.` : 'Siap, Ndan. Saat ini tidak ada aduan ketertiban yang menumpuk, atau regu sedang penuh.'; }
  else if (k === 'gakda') { const n = kabidSweep((a, T) => T.g === 'gakda' && !T.nw, 'ppud'); msg = n ? `Siap, Ndan! ${n} kasus penegakan Perda kami proses sesuai tahapan.` : 'Siap, Ndan. Tidak ada kasus gakda yang menunggu, atau regu sedang penuh.'; }
  else if (k === 'kajian') { closeModal(); setTimeout(() => opsarKajian(), 300); return; }
  else if (k === 'satlinmas') { S.satlinmas = S.min + 720; opdAdj('kelurahan', 2); msg = 'Siap, Ndan! Satlinmas di 54 kelurahan sudah kami siagakan.'; }
  else if (k === 'bencana') { const n = kabidSweep((a, T) => T.g === 'linmas', 'linmas'); msg = n ? `Siap, Ndan! ${n} kejadian kami tangani bersama Satlinmas.` : 'Siap, Ndan. Tidak ada kejadian darurat saat ini.'; }
  S.st.ord = (S.st.ord || 0) + 1;
  logm(`Perintah ${S.role === 'kasat' ? 'Kasatpol PP' : 'Sekretaris'} ke ${KABID[b].n}: ${ORD[b].find(x => x[0] === k)[1]}`);
  modal(`<div class="sm">LAPORAN ${KABID[b].n.toUpperCase()}</div><h2>${esc(KABID[b].nm)}</h2><div class="note" style="border-left:4px solid #3ec46d">"${msg}"</div><div class="tbtn"><button class="btn pri" id="ok">Lanjutkan</button></div>`, m => m.querySelector('#ok').onclick = closeModal);
  dirty.side = dirty.hud = 1; checkAch();
 };
 if (tired && ['keliling', 'sapu', 'gakda', 'bencana'].includes(k)) {
  modal(`<div class="sm">${KABID[b].n.toUpperCase()}</div><h2>${esc(KABID[b].nm)}</h2><div class="note" style="border-left:4px solid #ffcc00">"Siap, Ndan. Izin menyampaikan: rata-rata stamina regu sudah di bawah 35%. Kalau dipaksa, risiko salah langkah di lapangan naik. Tetap dilaksanakan?"</div><div class="tbtn"><button class="btn pri" id="y">Tetap laksanakan</button><button class="btn" id="n">Istirahatkan dulu personil</button></div>`, m => { m.querySelector('#y').onclick = () => { closeModal(); setTimeout(run, 300); }; m.querySelector('#n').onclick = () => { closeModal(); toast(KABID[b].n, 'Siap, personil diistirahatkan dulu. Pertimbangkan es teh atau ishoma.'); }; });
 } else run();
}
/* ---------- tekanan / target dari Wali Kota ---------- */
const WK = [
 {k: 'pkl', n: 'Koridor bebas PKL', d: kc => `Wali Kota meminta trotoar di Kec. ${kc} bebas PKL. Tuntaskan 3 aduan PKL di kecamatan itu dalam 2 hari.`, types: ['pkl', 'pklbandel', 'takjil', 'coffee'], need: 3, dur: 2880},
 {k: 'pgot', n: 'Kota ramah tanpa PGOT', d: kc => `Banyak keluhan PGOT di Kec. ${kc}. Wali Kota minta 3 kasus PGOT ditangani humanis dalam 2 hari.`, types: ['pengemis', 'gelandangan', 'sulak', 'silver', 'pengamen', 'ri7'], need: 3, dur: 2880},
 {k: 'atribut', n: 'Kota bersih dari atribut liar', d: kc => `Menjelang agenda kota, Wali Kota minta spanduk & atribut liar di Kec. ${kc} ditertibkan: 2 kasus dalam 1 hari.`, types: ['reklame', 'atribut'], need: 2, dur: 1440},
 {k: 'nomiss', n: 'Tidak ada aduan terlewat', d: () => 'Wali Kota menyoroti aduan yang terlambat ditangani. Hari ini tidak boleh ada satu pun aduan terlewat.', nomiss: 1, dur: 0},
 {k: 'lingk', n: 'Kampung bersih', d: kc => `Program kampung bersih di Kec. ${kc}: tuntaskan 2 aduan sampah / sungai / pembakaran dalam 2 hari.`, types: ['sampah', 'bakar', 'sungai'], need: 2, dur: 2880}];
function wkNew() {
 if (S.wk && !S.wk.done) return;
 const by = atasanOf();
 const W = pick(WK), kc = pick(KEC5b);
 S.wk = {by, k: W.k, n: W.n, txt: W.d(kc).replace('Wali Kota', by), kc: W.nomiss ? null : kc, need: W.need || 0, prog: 0, start: S.min, due: W.nomiss ? (Math.floor(S.min / 1440) + 1) * 1440 - 1 : S.min + W.dur, nomiss: W.nomiss || 0, miss0: S.st.miss || 0, done: 0};
 S.spd = 0; SND.play('alert');
 modal(`<div class="sm">ARAHAN ${S.wk.by.toUpperCase()} · ${tstr(S.min)}</div><h2>📌 ${esc(S.wk.n)}</h2><div class="note" style="border-left:4px solid #ffcc00">${esc(S.wk.txt)}</div><p class="sm">Batas waktu: Hari ke-${Math.floor(S.wk.due / 1440) + 1} pukul ${tstr(S.wk.due)}. Berhasil: kepercayaan warga & dukungan anggaran. Gagal: teguran ${S.wk.by}; dua kali gagal = mutasi.</p><div class="tbtn"><button class="btn pri" id="ok">Siap laksanakan</button></div>`, m => m.querySelector('#ok').onclick = closeModal);
 logm(`<b>Arahan ${S.wk.by}:</b> ${esc(S.wk.n)}`); dirty.side = 1;
}
function wkProgress(a) {
 const w = S.wk; if (!w || w.done || w.nomiss) return; const W = WK.find(x => x.k === w.k);
 if (W.types.includes(a.type) && M.kel[a.kel].k === w.kc) { w.prog++; if (w.prog >= w.need) wkFinish(true); dirty.side = 1; }
}
function wkCheck() {
 const w = S.wk; if (!w || w.done) return;
 if (w.nomiss && (S.st.miss || 0) > w.miss0) return wkFinish(false);
 if (S.min >= w.due) wkFinish(!!w.nomiss);
}
function wkFinish(ok) {
 const w = S.wk; w.done = 1; S.st.wk = (S.st.wk || 0) + (ok ? 1 : 0);
 if (ok) { S.war = clamp(S.war + 5, 0, 100); S.ang += 3000000; opdAdj('kecamatan', 2); toast(`Apresiasi ${w.by || 'Wali Kota'}`, `"${w.n}" tuntas. Tambahan anggaran operasional Rp3 juta.`); logm(`Target ${w.by || 'Wali Kota'} tercapai: ${esc(w.n)}`); SND.play('achieve'); }
 else { S.war = clamp(S.war - 6, 0, 100); addTension(5, 'target atasan gagal'); SND.play('fail'); strike(`arahan "${w.n}" tidak tercapai`); if (!S.over) checkOver(); }
 dirty.side = dirty.hud = 1; checkAch();
}
/* ---------- pengajuan pinjaman anggota (Kokarda, Bank Jateng, Bank Solo) ---------- */
const LOANSRC = ['Kokarda (koperasi pegawai)', 'Bank Jateng', 'Bank Solo'];
const LOANWHY = [
 {k: 'sekolah', t: 'Biaya masuk kuliah anak pertama, Ndan. Diterima di universitas negeri.', ok: 1},
 {k: 'rumah', t: 'Renovasi atap rumah yang bocor parah, Ndan. Kalau hujan anak-anak tidur di ruang tamu.', ok: 1},
 {k: 'sakit', t: 'Biaya operasi ibu saya, Ndan. Sebagian tidak ditanggung BPJS.', ok: 1},
 {k: 'usaha', t: 'Modal usaha katering istri, Ndan, buat tambahan penghasilan.', ok: 1},
 {k: 'nikah', t: 'Biaya pernikahan adik saya, Ndan. Saya anak sulung.', ok: 1},
 {k: 'motor', t: 'Ganti motor, Ndan. Motor lama sering mogok buat berangkat dinas.', ok: 1},
 {k: 'pinjol', t: '(menunduk) ...buat menutup utang pinjol, Ndan. Bunganya sudah berlipat.', ok: 0},
 {k: 'judol', t: '(gugup) ...ada keperluan pribadi, Ndan. (Rekan regunya diam-diam menyebut dia sering main judi online.)', ok: 0},
 {k: 'gaya', t: 'Beli HP baru dan liburan keluarga, Ndan. Biar nggak kalah sama tetangga.', ok: 2}];
const NAMA_ANG = ['Bripda... eh, maaf, Pol PP Dimas Arya', 'Pol PP Sri Lestari', 'Pol PP Bagus Santoso', 'Pol PP Wahyu Nugroho', 'Pol PP Retno Anggraini', 'Pol PP Eko Saputro', 'Pol PP Fitri Handayani', 'Pol PP Joko Purnomo', 'Pol PP Nurul Hidayah', 'Pol PP Agus Riyanto'];
function loanNew() {
 const g = pick(S.regu.filter(x => !x.pam && x.id !== 'LMS')), W = pick(LOANWHY);
 const nm = pick(NAMA_ANG.slice(1)), amt = pick([10, 15, 25, 30, 50, 75, 100]) * 1000000, src = pick(LOANSRC), cic = pick([0, 0, 1, 2]);
 S.loanQ = S.loanQ || []; S.loanQ.push({id: S.nid++, nm, reg: g.id, amt, src, why: W.k, cic, asked: 0, t: S.min});
 toast('Pengajuan pinjaman', `${nm} (Regu ${g.id}) mengajukan rekomendasi pinjaman ke ${src}.`); logm(`Pengajuan pinjaman ${nm} ke ${src} menunggu persetujuan`); dirty.side = 1;
}
function loanModal(L) {
 const W = LOANWHY.find(x => x.k === L.why); S.spd = 0;
 modal(`<div class="sm">PENGAJUAN PINJAMAN · PERSETUJUAN ATASAN LANGSUNG</div><h2>${esc(L.nm)}</h2><div class="sm">Regu ${L.reg} · ke <b>${L.src}</b> · ${rp(L.amt)} · tenor 3–5 tahun, potong gaji · cicilan berjalan: ${L.cic ? L.cic + ' pinjaman lain' : 'tidak ada'}</div>
 <p>Sebagai pimpinan, Anda berhak menanyakan keperluan pinjaman sebelum memberi rekomendasi dan persetujuan potong gaji.</p>
 ${L.asked ? `<div class="note" style="border-left:4px solid #ffcc00">"${esc(W.t)}"</div>` : ''}
 <div class="sank">${L.asked ? '' : '<button data-l="ask"><span><b>Tanyakan keperluannya</b> dulu</span></button>'}
 <button data-l="ok"><span>Setujui rekomendasi penuh ${rp(L.amt)}</span></button>
 <button data-l="half"><span>Setujui sebagian (${rp(L.amt / 2)}) supaya cicilan ringan</span></button>
 <button data-l="no"><span>Tolak dan beri pembinaan pengelolaan keuangan</span></button>
 <button data-l="konsel"><span>Tunda, rujuk ke konseling (Kasubbag Kepegawaian)</span></button></div>`, m => m.querySelectorAll('[data-l]').forEach(b => b.onclick = () => {
  const c = b.dataset.l;
  if (c === 'ask') { L.asked = 1; closeModal(); setTimeout(() => loanModal(L), 250); return; }
  S.loanQ = S.loanQ.filter(x => x !== L); const g = S.regu.find(x => x.id === L.reg); let fb = '', good = true;
  const heavy = L.cic >= 2;
  if (c === 'ok' || c === 'half') {
   if (W.ok === 0) { good = false; S.etik = S.etik || 0; fb = W.k === 'judol' ? 'Pinjaman cair, tapi habis untuk judi online. Dua bulan kemudian anggota itu terlilit utang lagi dan kinerjanya turun.' : 'Utang pinjol tertutup, tapi tanpa pembinaan pola yang sama terulang.'; if (g) g.st = Math.max(0, g.st - 15); S.war = clamp(S.war - (W.k === 'judol' ? 3 : 1), 0, 100); if (W.k === 'judol' && !L.asked) addEtik(1, `menyetujui pinjaman tanpa menanyakan keperluan (anggota terlibat judi online)`); }
   else if (heavy && c === 'ok') { good = false; fb = 'Cicilan menumpuk, gaji bersih anggota tinggal sedikit. Ia mulai sering izin karena mencari tambahan penghasilan.'; if (g) g.st = Math.max(0, g.st - 8); }
   else { fb = W.ok === 2 ? 'Disetujui. Anggota senang, walau keperluannya konsumtif.' : 'Disetujui. Anggota sangat lega dan berterima kasih. Semangat kerja regunya naik.'; if (g) g.st = Math.min(100, g.st + (W.ok === 1 ? 15 : 5)); }
  } else if (c === 'no') { if (W.ok === 1) { good = false; fb = 'Ditolak, padahal keperluannya mendesak dan wajar. Anggota kecewa, semangat regunya turun.'; if (g) g.st = Math.max(0, g.st - 12); } else fb = 'Ditolak dengan pembinaan keuangan. Anggota awalnya kecewa, tapi terhindar dari utang yang lebih dalam.'; }
  else { if (W.ok === 0) { fb = 'Tepat. Anggota mendapat pendampingan konseling dan rencana pelunasan bertahap. Ia terhindar dari jerat yang lebih dalam.'; S.st.konsel = (S.st.konsel || 0) + 1; if (g) g.st = Math.min(100, g.st + 5); } else { good = W.ok !== 1; fb = W.ok === 1 ? 'Ditunda, padahal keperluannya mendesak. Anggota harus mencari pinjaman lain dengan bunga lebih tinggi.' : 'Ditunda dan dibina. Anggota menimbang ulang kebutuhannya.'; } }
  if (!L.asked) fb += ' (Catatan: Anda tidak menanyakan keperluannya lebih dulu.)';
  S.st.loan = (S.st.loan || 0) + 1; if (good && L.asked) S.st.loanOK = (S.st.loanOK || 0) + 1;
  closeModal(); setTimeout(() => modal(`<div class="sm">HASIL KEPUTUSAN</div><h2>${good ? 'Keputusan bijak' : 'Perlu dievaluasi'}</h2><div class="note" style="border-left:4px solid ${good ? '#3ec46d' : '#ff6b6b'}">${esc(fb)}</div><div class="tbtn"><button class="btn pri" id="ok">Tutup</button></div>`, mm => mm.querySelector('#ok').onclick = closeModal), 250);
  logm(`Pinjaman ${esc(L.nm)}: ${c === 'ok' ? 'disetujui' : c === 'half' ? 'disetujui sebagian' : c === 'no' ? 'ditolak' : 'dirujuk konseling'}`); dirty.side = 1; checkAch();
 }));
}
/* ---------- OPSAR: operasi besar ---------- */
const OPSAR = {
 pgot: {n: 'Operasi Penjaringan PGOT', ps: 'Pasal 20 ayat (1) huruf a & Pasal 22 ayat (1) Perda 5/2025', types: ['pengemis', 'gelandangan', 'sulak', 'silver', 'pengamen', 'ri7'], thr: 4, stk: ['dinsos', 'polresta'], malam: 0, hasil: n => `${n} PGOT dijaring dan diserahkan ke rumah singgah Dinas Sosial untuk asesmen dan pembinaan.`},
 minol: {n: 'Operasi Pekat Miras & Oplosan', ps: 'Pasal 25 ayat (1) huruf a–c Perda 5/2025', types: ['mirasjual', 'oplosan', 'mabuk'], thr: 3, stk: ['polresta', 'dinkes', 'disbudpar'], malam: 1, hasil: n => `${n * 12} botol miras/oplosan disita dari ${n} warung tanpa izin. Pemilik membuat surat pernyataan, berkas diteruskan ke PPNS.`},
 esk: {n: 'Operasi Penertiban ESK & Pemondokan', ps: 'Pasal 24 ayat (1) huruf c, Pasal 37–40 Perda 5/2025', types: ['esk', 'penginapan', 'kos'], thr: 2, stk: ['dinsos', 'polresta', 'kelurahan', 'disbudpar'], malam: 1, hasil: n => `${n} orang terjaring dan dibina Dinas Sosial; ${Math.max(1, Math.round(n / 3))} penginapan/kos diberi teguran tertulis.`},
 dbhcht: {n: 'Operasi Gempur Rokok Ilegal (DBHCHT)', ps: 'UU 39/2007 tentang Cukai; kegiatan penegakan hukum didanai DBHCHT bersama Bea Cukai', types: ['_rokok'], thr: 3, stk: ['polresta', 'disdag'], malam: 0, hasil: n => `${n * 140} batang rokok tanpa pita cukai ditemukan di ${n} toko. Barang & pemilik diserahkan ke Bea Cukai Surakarta untuk proses lebih lanjut.`},
 pkl: {n: 'Operasi Penertiban PKL Serentak', ps: 'Pasal 34 ayat (1) Perda 5/2025', types: ['pkl', 'pklbandel', 'takjil', 'coffee'], thr: 5, stk: ['disdag', 'dishub', 'kecamatan'], malam: 0, hasil: n => `${n} lapak di fasilitas umum ditata; ${Math.round(n / 2)} PKL didaftarkan ke lokasi resmi Dinas Perdagangan.`},
 reklame: {n: 'Operasi Sapu Bersih Reklame & Atribut', ps: 'Pasal 29 ayat (1) huruf a & Pasal 18 ayat (1) huruf b Perda 5/2025', types: ['reklame', 'atribut', 'vandal'], thr: 4, stk: ['dpmptsp', 'kesbangpol'], malam: 0, hasil: n => `${n * 6} spanduk, baliho, dan atribut liar diturunkan dan diangkut ke gudang Mako.`},
 pelajar: {n: 'Operasi Penertiban Pelajar Jam Sekolah', ps: 'Pasal 36 ayat (1) Perda 5/2025', types: ['pelajar', 'tawuran', 'rokokpelajar'], thr: 3, stk: ['disdik', 'polresta'], malam: 0, hasil: n => `${n * 4} pelajar berseragam di luar sekolah didata dan diantar kembali; sekolah & orang tua dipanggil untuk pembinaan.`}};
function opsarHeat(k, kc) {
 const O = OPSAR[k]; if (k === 'dbhcht') return (S.intelRokok || 0);
 const since = S.min - 2880;
 return (S.recent || []).filter(r => O.types.includes(r.type) && r.t >= since && (!kc || r.kec === kc)).length + S.adu.filter(a => a.sts === 'baru' && O.types.includes(a.type) && (!kc || M.kel[a.kel].k === kc)).length * .5;
}
function opsarKajian() {
 const rows = Object.entries(OPSAR).map(([k, O]) => { const h = opsarHeat(k), lv = h >= O.thr ? 'GAWAT' : h >= O.thr * .6 ? 'WASPADA' : 'AMAN'; return {k, O, h, lv}; }).sort((a, b) => b.h / b.O.thr - a.h / a.O.thr);
 const usul = rows.find(r => r.lv === 'GAWAT');
 modal(`<div class="sm">KAJIAN KABID PPUD · ${tstr(S.min)}</div><h2>Peta kegawatan pelanggaran (48 jam)</h2>
 <div style="display:grid;gap:6px">${rows.map(r => `<div><div class="sm" style="display:flex;justify-content:space-between"><span>${r.O.n}</span><b style="color:${r.lv === 'GAWAT' ? '#ff6b6b' : r.lv === 'WASPADA' ? '#ffcc00' : '#3ec46d'}">${r.lv}</b></div><div class="bar2"><i style="width:${Math.min(100, r.h / r.O.thr * 100)}%;background:${r.lv === 'GAWAT' ? '#e8403a' : r.lv === 'WASPADA' ? '#ffcc00' : '#3ec46d'}"></i></div></div>`).join('')}</div>
 <div class="note" style="margin-top:8px">${usul ? `"Izin, Ndan. Untuk <b>${usul.O.n}</b> sudah masuk kategori gawat. Kami usulkan operasi besar."` : '"Izin, Ndan. Belum ada yang gawat. Cukup ditangani lewat patroli dan disposisi biasa."'}</div>
 <div class="tbtn">${usul && isPimp() ? `<button class="btn pri" id="go">Rencanakan ${usul.O.n}</button>` : ''}${usul && S.role === 'ppud' ? '<button class="btn pri" id="usul">Ajukan usulan opsar ke Kasatpol PP</button>' : ''}<button class="btn" id="no">Tutup</button></div>`, m => {
  m.querySelector('#no').onclick = closeModal;
  const g = m.querySelector('#go'); if (g) g.onclick = () => { closeModal(); setTimeout(() => opsarPlan(usul.k), 300); };
  const u = m.querySelector('#usul'); if (u) u.onclick = () => { closeModal(); setTimeout(() => opsarPlan(usul.k, 1), 300); };
 });
}
function opsarPlan(k, asUsul) { if (locked('opsar')) return lockMsg('opsar');
 const P = {k: k || 'pgot', kc: null, nreg: 3, stk: [], malam: 0}; S.spd = 0;
 const render = () => { const O = OPSAR[P.k], h = opsarHeat(P.k, P.kc), cost = 2500000 + P.nreg * 600000;
  return `<div class="sm">${asUsul ? 'USULAN OPSAR KABID PPUD' : 'RENCANA OPERASI BESAR (OPSAR)'}</div><h2>${O.n}</h2><div class="sm">Dasar: ${O.ps}</div>
  <h4>JENIS OPERASI</h4><div class="chips">${Object.entries(OPSAR).map(([kk, OO]) => `<button class="chip ${P.k === kk ? 'on' : ''}" data-k="${kk}">${OO.n.replace('Operasi ', '')}</button>`).join('')}</div>
  <h4>SASARAN WILAYAH</h4><div class="chips"><button class="chip ${!P.kc ? 'on' : ''}" data-c="">Seluruh kota</button>${KEC5b.map(c => `<button class="chip ${P.kc === c ? 'on' : ''}" data-c="${c}">${c}</button>`).join('')}</div>
  <h4>KEKUATAN</h4><div class="step"><button data-n="-1">−</button><b>${P.nreg} regu</b><button data-n="1">+</button><span class="sm">± ${P.nreg * 8} personil, ditarik dari tugas rutin 4 jam</span></div>
  <h4>WAKTU</h4><div class="chips"><button class="chip ${!P.malam ? 'on' : ''}" data-m="0">Siang</button><button class="chip ${P.malam ? 'on' : ''}" data-m="1">Malam</button></div>
  <h4>INSTANSI PENDUKUNG</h4><div class="chips">${Object.entries(STK).map(([kk, n]) => `<button class="chip ${P.stk.includes(kk) ? 'on' : ''}" data-s="${kk}">${n}</button>`).join('')}</div>
  <div class="note">Tingkat kegawatan saat ini: <b style="color:${h >= O.thr ? '#ff6b6b' : '#ffcc00'}">${h.toFixed(1)} / ambang ${O.thr}</b>${h < O.thr ? ' · <b>belum gawat</b>: opsar berisiko dinilai pemborosan.' : ' · <b>gawat</b>, layak operasi besar.'}<br>Biaya ± ${rp(cost)}</div>
  <div class="tbtn"><button class="btn pri" id="go">${asUsul ? 'Kirim usulan ke Kasatpol PP' : 'Laksanakan opsar'}</button><button class="btn" id="no">Batal</button></div>`; };
 const bind = m => {
  m.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { P.k = b.dataset.k; P.stk = []; up(); });
  m.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { P.kc = b.dataset.c || null; up(); });
  m.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { P.nreg = clamp(P.nreg + +b.dataset.n, 2, 6); up(); });
  m.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { P.malam = +b.dataset.m; up(); });
  m.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { const s2 = b.dataset.s; P.stk = P.stk.includes(s2) ? P.stk.filter(x => x !== s2) : [...P.stk, s2]; up(); });
  m.querySelector('#no').onclick = closeModal;
  m.querySelector('#go').onclick = () => { closeModal(); setTimeout(() => asUsul ? opsarUsulKasat(P) : opsarStart(P), 300); };
 };
 const up = () => { const m = $('#mod'), sc = m.scrollTop; m.innerHTML = render(); bind(m); m.scrollTop = sc; };
 modal(render(), bind);
}
// pemain = Kabid PPUD: Kasatpol PP (NPC) menilai usulan
function opsarUsulKasat(P) {
 const O = OPSAR[P.k], h = opsarHeat(P.k, P.kc), stkOK = O.stk.every(x => P.stk.includes(x)), cost = 2500000 + P.nreg * 600000;
 const ok = h >= O.thr && stkOK && cost <= S.ang;
 const why = h < O.thr ? 'Kondisinya belum gawat. Opsar itu untuk masalah besar, sementara ini cukup patroli dan disposisi rutin.' : !stkOK ? `Koordinasinya belum lengkap. Libatkan ${O.stk.filter(x => !P.stk.includes(x)).map(x => STK[x]).join(', ')} dulu.` : cost > S.ang ? 'Anggaran tidak cukup bulan ini.' : '';
 S.st.usul = (S.st.usul || 0) + 1;
 modal(`<div class="sm">DISPOSISI KASATPOL PP</div><h2>${ok ? '✅ Usulan disetujui' : '❌ Usulan ditolak'}</h2><div class="note" style="border-left:4px solid ${ok ? '#3ec46d' : '#ff6b6b'}">"${ok ? `Saya ACC. Laksanakan ${O.n} dengan ${P.nreg} regu. Jaga humanis, dokumentasikan, laporkan hasilnya.` : why}"</div><div class="tbtn"><button class="btn pri" id="ok">${ok ? 'Laksanakan' : 'Siap, Ndan'}</button></div>`, m => m.querySelector('#ok').onclick = () => { closeModal(); if (ok) { S.st.usulOK = (S.st.usulOK || 0) + 1; setTimeout(() => opsarStart(P), 300); } });
}
// pemain = Kasat/Sekretaris: menerima usulan PPUD (NPC)
function opsarUsulNPC() {
 const cand = Object.entries(OPSAR).map(([k, O]) => [k, opsarHeat(k) / O.thr]).sort((a, b) => b[1] - a[1]);
 const [k, ratio] = Math.random() < .35 ? pick(cand) : cand[0]; const O = OPSAR[k];
 if (S.usulAt && S.min - S.usulAt < 1440) return; S.usulAt = S.min;
 S.spd = 0; SND.play('alert');
 modal(`<div class="sm">NOTA DINAS KABID PPUD · ${tstr(S.min)}</div><h2>Usulan ${O.n}</h2><div class="note">"Izin, Ndan. Berdasarkan pemetaan 48 jam terakhir, kami usulkan ${O.n.toLowerCase()} dengan 3 regu, melibatkan ${O.stk.map(x => STK[x]).join(', ')}. Dasar: ${O.ps}."</div>
 <p class="sm">Tingkat kegawatan menurut data: <b style="color:${ratio >= 1 ? '#ff6b6b' : '#ffcc00'}">${(ratio * 100).toFixed(0)}% dari ambang</b>. Opsar hanya dilakukan untuk masalah gawat yang perlu penanganan besar-besaran.</p>
 <div class="tbtn"><button class="btn pri" id="acc">ACC usulan</button><button class="btn" id="tolak">Tolak usulan</button><button class="btn" id="kaji">Minta kajian lengkap</button></div>`, m => {
  m.querySelector('#acc').onclick = () => { closeModal(); if (ratio >= 1) { S.st.accOK = (S.st.accOK || 0) + 1; setTimeout(() => opsarStart({k, kc: null, nreg: 3, stk: O.stk.slice(), malam: O.malam}), 300); } else { S.war = clamp(S.war - 2, 0, 100); S.ang -= 3000000; toast('Opsar kurang tepat', 'Operasi dijalankan saat kondisi belum gawat. Hasil minim, anggaran terbuang, dan publik menilai berlebihan.'); logm(`Opsar ${O.n} dilaksanakan tanpa urgensi: hasil minim`); dirty.hud = 1; } };
  m.querySelector('#tolak').onclick = () => { closeModal(); if (ratio >= 1) { S.war = clamp(S.war - 4, 0, 100); addTension(6, 'masalah gawat dibiarkan'); toast('Usulan ditolak', 'Masalah yang sudah gawat dibiarkan. Keluhan warga terus bertambah.'); } else { S.war = clamp(S.war + 1, 0, 100); S.st.tolakTepat = (S.st.tolakTepat || 0) + 1; toast('Keputusan tepat', 'Kondisi belum gawat. Anggaran dihemat, penanganan lewat patroli rutin.'); } dirty.hud = 1; checkAch(); };
  m.querySelector('#kaji').onclick = () => { closeModal(); setTimeout(opsarKajian, 300); };
 });
}
function opsarStart(P) {
 const O = OPSAR[P.k], cost = 2500000 + P.nreg * 600000;
 const gs = S.regu.filter(g => !g.pam && g.id !== 'LMS' && ['siaga', 'standby', 'keliling'].includes(g.sts)).slice(0, P.nreg);
 if (gs.length < 2) { toast('Opsar tertunda', 'Minimal 2 regu harus siaga. Tarik regu ke Mako dulu.'); return; }
 gs.forEach(g => { const o = S.ops.find(x => x.id === g.op); if (o) { if (o.tgt) { const t2 = S.adu.find(x => x.id === o.tgt); if (t2 && t2.sts !== 'selesai') { t2.sts = 'baru'; t2.op = null; } } o.veh.forEach(v => { const V = S.arm.find(x => x.id === v); if (V) V.sts = 'siaga'; }); S.ops.splice(S.ops.indexOf(o), 1); } g.sts = 'opsar'; g.op = null; });
 S.ang -= cost; S.td.cost += cost;
 S.opsar = {k: P.k, kc: P.kc, regu: gs.map(g => g.id), stk: P.stk, malam: P.malam, start: S.min, end: S.min + 240, heat: opsarHeat(P.k, P.kc)};
 logm(`<b>OPSAR dimulai:</b> ${O.n} ${P.kc ? 'Kec. ' + P.kc : 'seluruh kota'} (${gs.map(g => g.id).join(', ')})`);
 toast('Opsar dimulai', `${O.n} · ${gs.length} regu · selesai ±4 jam`); SND.play('alert'); dirty.side = dirty.hud = 1;
}
function opsarEnd() {
 const X = S.opsar, O = OPSAR[X.k]; S.opsar = null;
 const stkOK = O.stk.filter(x => X.stk.includes(x)).length / O.stk.length, gawat = X.heat >= O.thr, waktuOK = !O.malam || X.malam;
 const n = Math.max(gawat ? 3 : 1, Math.round(X.heat * 1.6 * (.6 + stkOK * .4) * (waktuOK ? 1 : .5) * (X.regu.length / 3)));
 let war = gawat ? 4 + stkOK * 3 : -2, tib = gawat ? 6 : 1; if (!waktuOK) war -= 1;
 const cleared = S.adu.filter(a => a.sts === 'baru' && O.types.includes(a.type) && (!X.kc || M.kel[a.kel].k === X.kc));
 cleared.forEach(a => { a.sts = 'selesai'; S.st.cases++; S.td.cases++; S.st.types[a.type] = 1; });
 S.supp = S.supp || {}; if (gawat) O.types.forEach(t => S.supp[t] = S.min + 4320);
 if (X.k === 'dbhcht') S.intelRokok = 0;
 X.stk.forEach(k2 => opdAdj(k2, O.stk.includes(k2) ? 2 : -1));
 S.war = clamp(S.war + war, 0, 100); S.tib = clamp(S.tib + tib, 0, 100); S.st.opsar = (S.st.opsar || 0) + (gawat ? 1 : 0); S.xp += gawat ? 120 : 20;
 X.regu.forEach(id => { const g = S.regu.find(x => x.id === id); if (g) { g.sts = g.sh === curShift() || g.tmp ? 'siaga' : 'lepas'; g.st = Math.max(0, g.st - 25); } });
 const notes = [gawat ? ['ok', 'Operasi tepat sasaran: masalah memang gawat'] : ['bad', 'Kondisi belum gawat, operasi dinilai pemborosan'], stkOK >= 1 ? ['ok', 'Instansi pendukung lengkap'] : ['warn', `Instansi kurang: ${O.stk.filter(x => !X.stk.includes(x)).map(x => STK[x]).join(', ')}`], waktuOK ? ['ok', 'Waktu operasi tepat'] : ['warn', 'Sasaran banyak beroperasi malam hari, operasi siang kurang efektif']];
 S.spd = 0; SND.play(gawat ? 'achieve' : 'fail');
 modal(`<div class="sm">LAPORAN HASIL OPSAR · ${tstr(S.min)}</div><h2>${O.n}</h2><div class="sm">${X.kc ? 'Kec. ' + X.kc : 'Seluruh kota'} · ${X.regu.join(', ')} · ${O.ps}</div>
 <div class="note" style="border-left:4px solid ${gawat ? '#3ec46d' : '#ffcc00'};font-size:16px">${O.hasil(n)}</div>
 ${cleared.length ? `<p class="sm">${cleared.length} aduan terkait ikut tuntas. Pelanggaran sejenis berkurang 3 hari ke depan.</p>` : ''}
 <div>${notes.map(([t, x]) => `<div class="sm">${t === 'ok' ? '✔' : t === 'bad' ? '✖' : '!'} ${x}</div>`).join('')}</div>
 <div class="sm" style="margin-top:6px">Kepercayaan warga ${war >= 0 ? '+' : ''}${war.toFixed(1)} · Ketertiban +${tib}</div>
 <div class="tbtn"><button class="btn pri" id="ok">Tutup laporan</button></div>`, m => m.querySelector('#ok').onclick = closeModal);
 logm(`<b>OPSAR selesai:</b> ${O.n}`); dirty.side = dirty.hud = 1; checkAch(); checkOver();
}
/* ---------- panel Pimpinan / Opsar ---------- */
function pimpPanel() {
 let h = '';
 if (S.opsar) { const O = OPSAR[S.opsar.k]; h += `<div class="card" style="border-color:#ff6b6b"><div class="row"><b>🚨 OPSAR BERLANGSUNG</b><span class="sm">sampai ${tstr(S.opsar.end)}</span></div><div class="sm">${O.n} · ${S.opsar.kc ? 'Kec. ' + S.opsar.kc : 'seluruh kota'} · ${S.opsar.regu.join(', ')}</div></div>`; }
 h += `<div class="card"><div class="row"><b>Penilaian kinerja</b><span class="sm">${S.strike || 0}/${DF().strikes} teguran · level ${DF().n}</span></div><div class="sm">${DF().strikes} teguran kinerja dari ${atasanOf()} (target gagal atau kepercayaan warga di bawah ${DF().thr}% saat akhir hari) = <b>mutasi acak</b> ke unit lain dan permainan berakhir.</div></div>`;
 if ((S.perkara || []).length || (S.binaan || []).length) h += `<div class="card"><div class="row"><b>Urusan di kantor</b></div>${(S.perkara || []).length ? `<div class="sm">⚖️ ${S.perkara.length} perkara tipiring menunggu sidang. Temui Pak Harjo di Ruang PPNS (Kantor Mako) untuk mengundang Pengadilan Negeri, jam 08.00–15.00.</div>` : ''}${(S.binaan || []).length ? `<div class="sm">🧑‍🏫 ${S.binaan.length} warga binaan menunggu di Ruang Pembinaan (Bu Sinta).</div>` : ''}<div class="row"><button class="btn" id="bToOff">Ke Kantor Mako</button></div></div>`;
 if (S.wk && !S.wk.done) h += `<div class="card" style="border-color:#ffcc00"><div class="row"><b>📌 Arahan ${S.wk.by || 'Wali Kota'}</b><span class="sm">batas H${Math.floor(S.wk.due / 1440) + 1} ${tstr(S.wk.due)}</span></div><div class="sm">${esc(S.wk.txt)}</div>${S.wk.nomiss ? '' : `<div class="bar2"><i style="width:${S.wk.prog / S.wk.need * 100}%;background:#ffcc00"></i></div><div class="sm">${S.wk.prog}/${S.wk.need}</div>`}</div>`;
 if (isPimp()) {
  (S.loanQ || []).forEach(L => { h += `<div class="card"><div class="row"><b>💳 Pengajuan pinjaman</b><span class="sm">${L.src}</span></div><div class="sm">${esc(L.nm)} · Regu ${L.reg} · ${rp(L.amt)}</div><div class="row"><button class="btn pri" data-loan="${L.id}">Tinjau pengajuan</button></div></div>`; });
  for (const [b, K] of Object.entries(KABID)) h += `<div class="card"><div class="row"><b>Perintah ke ${K.n}</b><span class="sm">${esc(K.nm)}</span></div>${ORD[b].map(([k, n, d]) => `<div class="sm" style="margin-top:4px">${d}</div><div class="row"><button class="btn" data-ord="${b}:${k}">${n}</button></div>`).join('')}</div>`;
  h += `<div class="card"><div class="row"><b>Kegiatan refreshing</b><span class="sm">${HARI[dow()]} ${tstr(S.min)}</span></div><div class="sm">Tambah energi seluruh personil lewat kegiatan kebersamaan.</div>${REFR.map(F => `<div class="row" style="margin-top:4px"><button class="btn" data-refr="${F.k}" ${F.ok() && (S.refDay || {})[F.k] !== S.day ? '' : 'style="opacity:.55"'}>${F.n}</button><span class="sm">+${F.st}% · ${F.when}</span></div>`).join('')}</div>`;
  h += `<div class="card"><div class="row"><b>Operasi besar (opsar)</b></div><div class="sm">Opsar dilakukan saat masalah sudah gawat dan perlu penanganan besar-besaran. Gunakan kajian Kabid PPUD sebelum memutuskan.</div><div class="row"><button class="btn" data-ord="ppud:kajian">Minta kajian Kabid PPUD</button><button class="btn pri" id="bOpsar" ${S.opsar ? 'disabled' : ''}>Rencanakan opsar</button></div></div>`;
 } else if (S.role === 'ppud') {
  h += `<div class="card"><div class="row"><b>Usulan operasi besar (opsar)</b></div><div class="sm">Sebagai Kabid PPUD, Anda berwenang mengusulkan opsar kepada Kasatpol PP. Kasatpol PP bisa menyetujui atau menolak. Opsar hanya untuk masalah gawat.</div><div class="row"><button class="btn" id="bKaji">Petakan kegawatan</button><button class="btn pri" id="bUsul" ${S.opsar ? 'disabled' : ''}>Susun usulan opsar</button></div></div>`;
 }
 return h;
}
function bindPimp(pl) {
 pl.querySelectorAll('[data-ord]').forEach(b => b.onclick = () => { const [x, y] = b.dataset.ord.split(':'); kabidOrder(x, y); });
 pl.querySelectorAll('[data-refr]').forEach(b => b.onclick = () => refreshing(b.dataset.refr));
 pl.querySelectorAll('[data-loan]').forEach(b => b.onclick = () => loanModal((S.loanQ || []).find(L => L.id === +b.dataset.loan)));
 const tf = pl.querySelector('#bToOff'); if (tf) tf.onclick = () => $('#bOff').click();
 const o = pl.querySelector('#bOpsar'); if (o) o.onclick = () => opsarPlan();
 const k = pl.querySelector('#bKaji'); if (k) k.onclick = opsarKajian;
 const u = pl.querySelector('#bUsul'); if (u) u.onclick = () => opsarPlan(null, 1);
}

/* ---------- masalah tingkat wilayah: serahkan ke Kelurahan & Satlinmas ---------- */
function wilModal(a) {
 const T = AT[a.type], K = M.kel[a.kel]; S.spd = 0;
 modal(`<div class="sm">ADUAN #${a.id} · Kel. ${esc(K.n)}</div><h2>🏘️ Serahkan ke Kelurahan & Satlinmas</h2><p><b>${T.n}</b></p><p class="sm">Masalah antarwarga di tingkat RT/RW sebaiknya dimediasi Lurah, Ketua RT/RW, dan Satlinmas kelurahan (Pasal 8 ayat (2) Perda 5/2025: Lurah membantu trantibum melalui Satlinmas). Satpol PP tidak perlu turun untuk urusan yang bisa diselesaikan secara musyawarah.</p><div class="tbtn"><button class="btn pri" id="go">Minta Lurah & Satlinmas memediasi</button><button class="btn" id="no">Batal</button></div>`, m => { m.querySelector('#no').onclick = closeModal; m.querySelector('#go').onclick = () => { closeModal(); wilResolve(a); }; });
}
function wilResolve(a) {
 const T = AT[a.type], K = M.kel[a.kel];
 if (T.wil) {
  const kl = S.role === 'linmas'; a.sts = 'selesai'; S.war = clamp(S.war + (kl ? 2.5 : 1.5), 0, 100); opdAdj('kelurahan', kl ? 3.5 : 2); opdAdj('kecamatan', kl ? 1.5 : .5); S.st.wil = (S.st.wil || 0) + 1; S.xp += kl ? 18 : 10;
  const hasil = pick(['Lurah mengundang kedua pihak ke balai RW. Setelah musyawarah, mereka bersalaman dan sepakat menjaga kerukunan.', 'Satlinmas dan Ketua RT memediasi. Kedua warga sepakat dengan aturan bersama yang ditandatangani di atas meterai.', 'Masalah diselesaikan secara kekeluargaan di rumah Ketua RW dengan disaksikan Bhabinkamtibmas.']);
  modal(`<div class="sm">LAPORAN KELURAHAN ${esc(K.n).toUpperCase()}</div><h2>Selesai di tingkat wilayah</h2><div class="note" style="border-left:4px solid #3ec46d">${hasil}</div><p class="sm">Personil Satpol PP tetap fokus pada pelanggaran Perda. Kepercayaan Kelurahan naik.</p><div class="tbtn"><button class="btn pri" id="ok">Siap</button></div>`, m => m.querySelector('#ok').onclick = closeModal);
  logm(`Aduan #${a.id} (${T.n}) dimediasi Kelurahan ${esc(K.n)} & Satlinmas`); SND.play('success');
 } else {
  opdAdj('kelurahan', -2); S.war = clamp(S.war - 2, 0, 100);
  modal(`<div class="sm">KELURAHAN ${esc(K.n).toUpperCase()}</div><h2>Kelurahan tidak bisa menangani</h2><div class="note" style="border-left:4px solid #ff6b6b">"Mohon maaf, ${esc(T.n.toLowerCase())} ${T.nw ? `kewenangan ${STK[T.nw]}` : `adalah pelanggaran Perda (${T.ps}) yang penegakannya oleh Satpol PP`}. Kami tidak punya kewenangan menindak."</div><div class="tbtn"><button class="btn pri" id="ok">Pahami</button></div>`, m => m.querySelector('#ok').onclick = closeModal);
  SND.play('fail');
 }
 dirty.side = dirty.hud = 1; checkAch(); checkOver();
}

/* ================= MUTASI (semua jabatan) & KONFLIK DILEMA (v0.9) ================= */
const MUTASI = ['UPTD Putri Cempo (pengelolaan TPA)', 'Dinas Kearsipan dan Perpustakaan (Dispersip)', 'DLH bidang kebersihan & pertamanan', 'UPT Pemakaman Dinas Perumahan', 'Staf pelayanan di kantor kecamatan', 'UPTD Parkir Dishub', 'Pos jaga gudang aset Pemkot'];
const atasanOf = () => isPimp() ? 'Wali Kota' : ['pgtt', 'ppud', 'linmas', 'adum', 'pep', 'kepeg'].includes(S.role) ? 'Kasatpol PP' : 'Kabid';
// strike kinerja: 2 strike = mutasi acak → game over (berlaku untuk semua jabatan)
function strike(why) { if (calmMode()) { logm(`Catatan pembinaan (masa orientasi): ${why}`); toast('Catatan pembinaan', 'Selama Mode Cerita belum ada teguran kinerja'); return; }
 S.strike = (S.strike || 0) + 1; S.strikeLog = S.strikeLog || []; S.strikeLog.push(`Hari ke-${S.day}: ${why}`);
 logm(`<b style="color:#ff6b6b">Catatan kinerja dari ${atasanOf()}:</b> ${why}`);
 if (S.strike >= DF().strikes) return mutasi();
 toast(`Teguran ${atasanOf()}`, `${why}. Teguran pertama: kegagalan berikutnya berujung mutasi.`); SND.play('fail');
}
function mutasi() {
 const tujuan = pick(MUTASI), jab = (ROLES.find(r => r.k === S.role) || {}).n || 'jabatan Anda';
 gameOver('Dimutasi', `Kinerja Anda dinilai tidak memenuhi target. Melalui SK mutasi, Anda dipindahtugaskan dari ${jab} ke <b>${tujuan}</b>.<div class="note" style="margin-top:8px">${(S.strikeLog || []).map(x => `• ${esc(x)}`).join('<br>')}</div>`, 'target atasan adalah prioritas: pantau tab Tugas, delegasikan, gunakan patroli wilayah, dan jangan biarkan aduan terlewat.');
}
/* ---------- konflik dilema: situasi nyata yang menuntut keputusan & strategi ---------- */
const DILEMA = [
 {k: 'pklancam', n: 'Paguyuban PKL mengancam demo besar', d: 'Ketua paguyuban PKL Koridor Gatsu datang ke Mako membawa 30 pedagang. Mereka menolak rencana penataan dan mengancam demo besar ke Balaikota besok pagi kalau penertiban tetap jalan.',
  o: [['Buka dialog: undang Dinas Perdagangan & paguyuban, tawarkan lokasi relokasi', {war: 4, ten: -8, opd: {disdag: 3}, st: -5}, 'Musyawarah alot 3 jam, tapi paguyuban sepakat uji coba relokasi. Demo batal.'],
   ['Tegas: penertiban tetap jalan sesuai jadwal, siagakan personil', {tib: 3, war: -3, ten: 10, spawn: 'demo'}, 'Penertiban berjalan, tapi besok pagi massa PKL berdemo di Balaikota.'],
   ['Tunda penertiban tanpa batas waktu', {war: -2, tib: -4, later: 'pklancam'}, 'Situasi tenang sementara. Trotoar tetap dikuasai lapak, keluhan pejalan kaki menumpuk.'],
   ['Minta paguyuban bayar "kompensasi" agar lapak aman', {etik: 3, war: -6}, 'Kabar permintaan uang bocor ke wartawan. Ini pungli.']]},
 {k: 'viral', n: 'Video petugas "kasar" viral', d: 'Video 15 detik petugas menarik gerobak PKL viral di media sosial dengan judul "Satpol PP arogan". Video aslinya 4 menit dan menunjukkan pedagang sudah ditegur tiga kali.',
  o: [['Humas rilis klarifikasi + video utuh + permintaan maaf bila ada sikap yang kurang', {war: 5, ten: -6}, 'Netizen berbalik mengapresiasi keterbukaan. Beberapa media meluruskan berita.'],
   ['Diam saja, nanti juga reda', {war: -5, ten: 6}, 'Isu dipakai pihak lain untuk menyerang Satpol PP. Komentar negatif bertambah.'],
   ['Minta platform menghapus video & laporkan pengunggah', {war: -7, ten: 8}, 'Dianggap anti kritik. Muncul tagar baru yang lebih ramai.'],
   ['Hukum petugas di video tanpa pemeriksaan', {war: 1, st: -15}, 'Publik tenang, tapi anggota regu kecewa karena tidak dibela. Semangat turun.']]},
 {k: 'dewan', n: 'Titipan anggota dewan', d: 'Seorang oknum anggota DPRD menelepon: lapak milik kerabatnya di trotoar Pasar Legi "jangan disentuh dulu". Ia mengingatkan soal pembahasan anggaran Satpol PP bulan depan.',
  o: [['Tolak dengan sopan: aturan berlaku sama untuk semua', {war: 3, tib: 2, ang: -2000000}, 'Penertiban tetap jalan. Anggaran bulan depan sedikit dipersulit, tapi warga melihat Satpol PP adil.'],
   ['Turuti, lewati lapak itu', {etik: 2, war: -6, tib: -2}, 'PKL lain protes karena tebang pilih. Video perbandingan beredar.'],
   ['Laporkan ke Kasatpol PP / Inspektorat dan catat permintaan itu', {war: 2, tib: 1}, 'Permintaan tercatat resmi. Oknum itu tidak menelepon lagi.']]},
 {k: 'bentrok', n: 'Dua kejadian sekaligus', d: 'Hujan deras: genangan setinggi lutut di Sangkrah, sementara pada jam yang sama Wali Kota meminta pengamanan kunjungan tamu negara di Balaikota. Personil siaga hanya cukup untuk satu.',
  o: [['Prioritaskan evakuasi banjir, minta Polresta tangani pengamanan tamu', {war: 5, opd: {polresta: 2, bpbd: 2}, spawn: 'banjir'}, 'Warga terevakuasi aman. Pengamanan tamu berjalan dengan dukungan Polresta.'],
   ['Prioritaskan tamu negara, banjir ditangani belakangan', {war: -6, tib: 2, spawn: 'banjir'}, 'Kunjungan lancar, tapi warga Sangkrah kecewa: "Satpol PP cuma mau jaga pejabat."'],
   ['Bagi dua personil seadanya', {war: 1, tib: 1, st: -10, spawn: 'banjir'}, 'Dua-duanya tertangani, tapi personil kelelahan.']]},
 {k: 'gaji', n: 'Anggota mengeluh honor lembur belum cair', d: 'Belasan anggota PTT/outsourcing mengeluh honor lembur bulan lalu belum cair. Ada ajakan "mogok halus": datang apel tapi enggan turun ke lapangan.',
  o: [['Temui langsung, jelaskan proses, desak Sekretariat mempercepat pencairan', {st: 10, ang: -3000000}, 'Honor dibayar dua hari kemudian. Anggota kembali bersemangat.'],
   ['Ancam sanksi disiplin bagi yang mogok', {st: -15, war: -1}, 'Anggota patuh di luar, tapi kerja asal-asalan. Respons aduan melambat.'],
   ['Abaikan, itu urusan Sekretariat', {st: -10, later: 'gaji'}, 'Keluhan membesar dan dibicarakan di grup WhatsApp anggota.']]},
 {k: 'wartawan', n: 'Wartawan minta data penertiban', d: 'Wartawan media lokal meminta data jumlah barang sitaan dan ke mana barang itu disimpan. Ada isu barang sitaan "hilang".',
  o: [['Buka data & ajak meliput gudang sitaan', {war: 4, ten: -4}, 'Berita menyebut pengelolaan barang sitaan Satpol PP transparan.'],
   ['Tolak: bukan informasi publik', {war: -4, ten: 5}, 'Berita terbit dengan judul "Satpol PP tertutup soal barang sitaan".'],
   ['Arahkan lewat PPID dengan prosedur resmi', {war: 1}, 'Data diserahkan seminggu kemudian sesuai UU Keterbukaan Informasi Publik.']]},
 {k: 'ormasbantu', n: 'Ormas menawarkan "bantuan keamanan"', d: 'Sebuah ormas fiktif menawarkan anggotanya ikut "menertibkan" PKL dengan imbalan uang harian dan seragam. Katanya biar Satpol PP tidak kekurangan personil.',
  o: [['Tolak: penertiban hanya oleh aparat berwenang', {war: 2, ten: 3}, 'Ormas kecewa, tapi warga lega karena tidak ada "polisi swasta".'],
   ['Terima sementara karena personil kurang', {war: -8, ten: 10, etik: 1}, 'Anggota ormas bertindak kasar ke pedagang. Satpol PP ikut disalahkan.'],
   ['Arahkan ormas ikut sosialisasi Perda, bukan penertiban', {war: 3, opd: {kesbangpol: 2}}, 'Ormas dilibatkan sebagai mitra sosialisasi lewat Kesbangpol.']]},
 {k: 'hoaks', n: 'Hoaks penggusuran pasar', d: 'Pesan berantai di grup WhatsApp: "Besok Satpol PP gusur Pasar Klewer, bawa barang kalian!" Pedagang mulai panik dan berkumpul.',
  o: [['Humas segera rilis bantahan resmi + Kabid turun menenangkan pedagang', {war: 4, ten: -6}, 'Kepanikan mereda dalam dua jam.'],
   ['Biarkan, nanti juga ketahuan hoaks', {war: -4, ten: 9}, 'Pedagang menutup lapak dan ada yang menghadang petugas patroli.'],
   ['Laporkan penyebar ke Polresta, tanpa klarifikasi ke pedagang', {war: -1, ten: 2, opd: {polresta: 1}}, 'Penyebar diproses, tapi pedagang masih bingung karena tidak ada penjelasan.']]},
 {k: 'mogok', n: 'Kendaraan patroli rusak', d: 'Dua mobil Rangga masuk bengkel bersamaan. Kasubbag Adum menawarkan sewa mobil sementara, atau patroli jalan kaki dan motor.',
  o: [['Sewa 2 mobil sementara (Rp4 juta)', {ang: -4000000}, 'Patroli tetap berjalan normal.'],
   ['Kurangi patroli, fokus aduan prioritas', {tib: -3}, 'Hemat anggaran, tapi pencegahan di wilayah melemah.'],
   ['Pinjam kendaraan kecamatan dengan surat resmi', {opd: {kecamatan: -1}, tib: -1}, 'Kecamatan membantu, meski agak terpaksa.']]},
 {k: 'luka', n: 'Petugas terluka saat penertiban', d: 'Seorang anggota terluka terkena lemparan batu saat penertiban bangunan liar. Keluarganya bertanya soal tanggung jawab dinas, rekan-rekannya emosi ingin "membalas".',
  o: [['Rawat di RS, laporkan ke Polresta, evaluasi SOP & APD', {st: 5, war: 3, opd: {polresta: 2}}, 'Pelaku diproses hukum. Anggota merasa dilindungi institusi.'],
   ['Biarkan rekan-rekannya "mengurus" pelaku', {war: -10, ten: 12, etik: 2}, 'Terjadi pemukulan balik. Kasus berbalik menjadi dugaan kekerasan aparat.'],
   ['Rawat di RS tanpa laporan polisi agar tidak ramai', {st: -8}, 'Anggota merasa tidak dibela. Pelaku bebas.']]}];
function dilema(k) {
 const D = k ? DILEMA.find(x => x.k === k) : pick(DILEMA.filter(x => x.k !== S.lastDil)); if (!D || S.over) return;
 S.lastDil = D.k; S.spd = 0; SND.play('alert');
 modal(`<div class="sm">⚡ SITUASI MENDESAK · ${tstr(S.min)}</div><h2>${D.n}</h2><div class="note" style="border-left:4px solid #ff8a3c;font-size:16px">${D.d}</div><h4>KEPUTUSAN ANDA</h4><div class="sank">${D.o.map((o, i) => `<button data-i="${i}"><span>${o[0]}</span></button>`).join('')}</div>`, m => m.querySelectorAll('[data-i]').forEach(b => b.onclick = () => {
  const [t, fx, res] = D.o[+b.dataset.i]; closeModal();
  if (fx.war) S.war = clamp(S.war + fx.war, 0, 100); if (fx.tib) S.tib = clamp(S.tib + fx.tib, 0, 100); if (fx.ten) { if (fx.ten > 0) addTension(fx.ten, D.n.toLowerCase()); else S.tension = clamp((S.tension || 10) + fx.ten, 0, 100); }
  if (fx.ang) { S.ang += fx.ang; S.td.cost -= Math.min(0, fx.ang); }
  if (fx.st) S.regu.filter(g => !g.pam).forEach(g => g.st = clamp(g.st + fx.st, 0, 100));
  if (fx.opd) for (const [k2, v] of Object.entries(fx.opd)) opdAdj(k2, v);
  if (fx.etik) addEtik(fx.etik, `keputusan "${t}" pada situasi ${D.n.toLowerCase()}`);
  if (fx.spawn) setTimeout(() => S && spawn(fx.spawn), 400);
  if (fx.later) { S.laterDil = {k: fx.later, t: S.min + 600}; }
  S.st.dil = (S.st.dil || 0) + 1; const good = (fx.war || 0) + (fx.tib || 0) - (fx.etik || 0) * 3 > 0; if (good) S.st.dilOK = (S.st.dilOK || 0) + 1;
  logm(`Keputusan "${esc(D.n)}": ${esc(t)}`);
  setTimeout(() => modal(`<div class="sm">DAMPAK KEPUTUSAN</div><h2>${good ? 'Langkah tepat' : 'Ada harga yang harus dibayar'}</h2><div class="note" style="border-left:4px solid ${good ? '#3ec46d' : '#ff6b6b'}">${res}</div><div class="sm">${[fx.war ? `Kepercayaan warga ${fx.war > 0 ? '+' : ''}${fx.war}` : '', fx.tib ? `Ketertiban ${fx.tib > 0 ? '+' : ''}${fx.tib}` : '', fx.st ? `Stamina personil ${fx.st > 0 ? '+' : ''}${fx.st}` : '', fx.ang ? `Anggaran ${rp(fx.ang)}` : ''].filter(Boolean).join(' · ')}</div><div class="tbtn"><button class="btn pri" id="ok">Lanjutkan</button></div>`, mm => mm.querySelector('#ok').onclick = closeModal), 300);
  dirty.side = dirty.hud = 1; checkAch(); checkOver();
 }));
}

/* ---------- personil sakit ---------- */
const SAKIT = ['demam tinggi dan menggigil saat apel', 'diare sejak semalam', 'kakinya terkilir saat penertiban kemarin', 'sesak napas setelah patroli siang terik', 'tekanan darahnya naik, wajahnya pucat', 'flu berat dan batuk terus-menerus'];
function sakitEvent() {
 const gs = S.regu.filter(g => !g.pam && g.id !== 'LMS' && g.n > 3 && g.sts !== 'lepas' && !g.cuti); if (!gs.length) return;
 const g = pick(gs), nm = pick(NAMA_ANG.slice(1)), why = pick(SAKIT), lelah = g.st < 40;
 S.spd = 0; SND.play('alert');
 modal(`<div class="sm">LAPORAN DANRU ${g.id} · ${tstr(S.min)}</div><h2>🤒 Personil sakit</h2><div class="note" style="border-left:4px solid #ffcc00">"Izin, Ndan. ${esc(nm)} ${why}.${lelah ? ' Regu kami memang sudah kelelahan beberapa hari ini.' : ''} Mohon petunjuk."</div>
 <div class="sank"><button data-s="obat"><span><b>Antar berobat ke puskesmas/RS & beri istirahat</b> · regu berkurang 1 orang selama 1–2 hari</span></button>
 <button data-s="pulang"><span><b>Izinkan pulang istirahat</b> · regu berkurang 1 orang hari ini</span></button>
 <button data-s="paksa"><span><b>Tetap bertugas</b>, personil sedang kurang</span></button></div>`, m => m.querySelectorAll('[data-s]').forEach(b => b.onclick = () => {
  const c = b.dataset.s; closeModal(); S.sick = S.sick || [];
  if (c === 'paksa') { g.st = Math.max(0, g.st - 12); S.st.paksa = (S.st.paksa || 0) + 1; if (Math.random() < .5) { g.n -= 1; S.sick.push({g: g.id, until: S.min + 4320}); S.war = clamp(S.war - 2, 0, 100); setTimeout(() => toast('Kondisi memburuk', `${nm} pingsan di lapangan dan harus dirawat 3 hari. Regu ${g.id} kekurangan personil.`), 400); logm(`${esc(nm)} (Regu ${g.id}) dirawat 3 hari setelah dipaksa bertugas`); } else toast('Tetap bertugas', `${nm} bertahan, tapi semangat regu ${g.id} turun.`); }
  else { const d = c === 'obat' ? 1440 + Math.random() * 1440 : 720; g.n -= 1; S.sick.push({g: g.id, until: S.min + d}); g.st = Math.min(100, g.st + (c === 'obat' ? 6 : 3)); S.st.peduliSakit = (S.st.peduliSakit || 0) + 1; if (c === 'obat') { S.ang -= 250000; } toast(c === 'obat' ? 'Dirawat' : 'Pulang istirahat', `${nm} ${c === 'obat' ? 'diperiksa dan diberi obat' : 'pulang beristirahat'}. Rekan-rekannya merasa diperhatikan.`); logm(`${esc(nm)} (Regu ${g.id}) ${c === 'obat' ? 'berobat' : 'izin sakit'}`); }
  dirty.side = dirty.hud = 1; checkAch();
 }));
}
function sakitTick() { if (!S.sick || !S.sick.length) return; const back = S.sick.filter(x => x.until <= S.min); S.sick = S.sick.filter(x => x.until > S.min); back.forEach(x => { const g = S.regu.find(y => y.id === x.g); if (g) { g.n += 1; logm(`Satu anggota Regu ${g.id} sudah sehat dan kembali bertugas`); } }); if (back.length) dirty.side = 1; }
/* ---------- kegiatan refreshing (keputusan pimpinan) ---------- */
const dow = () => (S.day - 1) % 7; // 0 = Senin ... 4 = Jumat
const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
const REFR = [
 {k: 'kurve', n: 'Kurve (kerja bakti) bersama', d: 'Bersih-bersih Mako dan lingkungan sekitar bersama seluruh personil. Kebersamaan naik, kantor jadi nyaman.', st: 12, war: 1, cost: 500000, ok: () => hour() >= 6 && hour() < 10, when: 'pagi 06.00–10.00'},
 {k: 'senam', n: 'Senam Jumat pagi', d: 'Senam bersama di halaman Mako setiap Jumat pagi. Badan bugar, kekompakan terjaga.', st: 18, war: 0, cost: 300000, ok: () => dow() === 4 && hour() >= 6 && hour() < 9, when: 'Jumat 06.00–09.00'},
 {k: 'sepeda', n: 'Bersepeda bersama', d: 'Gowes bersama keliling Kota Solo, sekalian menyapa warga. Personil segar, warga melihat Satpol PP yang dekat dengan masyarakat.', st: 15, war: 2, cost: 400000, ok: () => (dow() >= 5 || hour() < 7) && hour() >= 5 && hour() < 10, when: 'Sabtu/Minggu pagi, atau hari biasa sebelum 07.00'},
 {k: 'sarapan', n: 'Sarapan bersama', d: 'Sarapan nasi liwet, soto, dan wedang jahe bersama sebelum apel. Murah, cepat, dan mendekatkan pimpinan dengan anggota.', st: 14, war: 0, cost: 800000, ok: () => hour() >= 5.5 && hour() < 8.5, when: 'pagi 05.30–08.30'}];
function refreshing(k) { if (locked('refr')) return lockMsg('refr');
 const F = REFR.find(x => x.k === k); S.refDay = S.refDay || {};
 if (S.refDay[k] === S.day) return toast(F.n, 'Kegiatan ini sudah dilaksanakan hari ini.');
 if (!F.ok()) return toast(F.n, `Hanya bisa dilaksanakan ${F.when}. Sekarang ${HARI[dow()]} ${tstr(S.min)}.`);
 const cost = F.cost * costMul(); S.refDay[k] = S.day; S.ang -= cost; S.td.cost += cost; S.war = clamp(S.war + F.war, 0, 100);
 S.regu.filter(g => g.sts !== 'lepas').forEach(g => g.st = Math.min(100, g.st + F.st));
 S.st.refr = (S.st.refr || 0) + 1; SND.play('achieve');
 logm(`Kegiatan ${F.n}: stamina seluruh personil bertugas +${F.st}%`);
 modal(`<div class="sm">KEGIATAN KEBERSAMAAN · ${HARI[dow()]} ${tstr(S.min)}</div><h2>${F.n}</h2><div class="note" style="border-left:4px solid #3ec46d">${F.d}</div><div class="sm">Stamina personil bertugas +${F.st}%${F.war ? ` · kepercayaan warga +${F.war}` : ''} · biaya ${rp(cost)}</div><div class="tbtn"><button class="btn pri" id="ok">Kembali bertugas</button></div>`, m => m.querySelector('#ok').onclick = closeModal);
 dirty.side = dirty.hud = 1; checkAch();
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
 if (isPPNS) { S.berkas = (S.berkas || 0) + 1; S.perkara = S.perkara || []; S.perkara.push({id: S.nid++, who: a.who, type: a.type, ps: T.ps, day: S.day, kel: M.kel[a.kel].n, tier: a.tier}); notes.push(['info', 'Berkas masuk antrean perkara. Sidang tipiring bisa digelar di Mako bersama Pengadilan Negeri (Ruang PPNS)']); }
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
 if (a.tier === 6) { if (ap === 2 && op.stk.includes('polresta')) { war += 2; notes.push(['ok', 'Oknum yang membawa nama pejabat/aparat dihadapkan ke Polresta & dilaporkan ke atasannya. Hukum berlaku sama']); } else notes.push(['warn', 'Oknum mengaku kenal pejabat/aparat: libatkan Polresta (pendekatan ketiga) agar penindakan tidak bisa diintervensi']); }
 if (op.reply) {
  const hi = a.tier >= 3, R = op.reply;
  if (R === 'kas') { war -= 3; addTension(4, 'petugas berkata kasar'); notes.push(['bad', 'Petugas berkata kasar kepada warga. Bertentangan dengan prinsip humanis Pasal 9 ayat (1) Perda 5/2025']); }
  else if (R === 'sol') { war += hi ? .5 : 2; tib += hi ? 0 : 1; notes.push([hi ? 'info' : 'ok', hi ? 'Solusi ditawarkan, tapi pelanggar alot butuh ketegasan' : 'Menawarkan solusi nyata, pelanggar lebih mudah diajak tertib']); }
  else if (R === 'emp') { war += hi ? 0 : 1.2; notes.push([hi ? 'info' : 'ok', hi ? 'Empati baik, tapi pelanggar alot memanfaatkan kelonggaran' : 'Pendekatan empatik membuat warga merasa dihargai']); }
  else if (R === 'teg') { if (hi) { tib += 1.5; war += 1; notes.push(['ok', 'Tegas dan berwibawa menghadapi pelanggar alot']); } else notes.push(['info', 'Tegas, meski warga kooperatif sebenarnya cukup dengan solusi']); }
 }
 if (op.suap === 'terima') { war -= 5; S.pungli = (S.pungli || 0) + 1; addEtik(2, `menerima suap ${rp(op.suapAmt)} saat penertiban`); notes.push(['bad', `Menerima amplop ${rp(op.suapAmt)} dari pelanggar. Ini gratifikasi/pungli: melanggar kode etik Pol PP dan bisa berujung sidang Majelis Kode Etik`]); if (Math.random() < .6) { S.pend2 = S.pend2 || []; S.pend2.push({t: S.min + rnd(60, 300), kel: a.kel, amt: op.suapAmt, reg: op.regu[0]}); } }
 else if (op.suap) { war += op.suap === 'lapor' ? 3 : 2; S.st.tolak = (S.st.tolak || 0) + 1; if (op.suap === 'lapor') opdAdj('polresta', 1); notes.push(['ok', op.suap === 'lapor' ? 'Menolak suap dan mencatatnya di berita acara. Integritas terjaga, warga mengapresiasi' : 'Menolak suap dengan tegas. Integritas petugas terjaga']); }
 const anyBad = notes.some(n => n[0] === 'bad'), anyWarn = notes.some(n => n[0] === 'warn');
 const stars = (!ok || anyBad || wrongStk.length || stuck) ? 1 : anyWarn ? 2 : 3;
 if (S.asst === 2 && AT[a.type]) tipOnce('ps_' + a.type, `Catatan sosialisasi: <b>${AT[a.type].n}</b> diatur ${AT[a.type].ps} Perda Kota Surakarta No. 5 Tahun 2025. Tahapan sanksinya: ${AT[a.type].L.slice(0, 4).join(' → ')}, dan seterusnya.`);
 S.stars = (S.stars || 0) + stars; S.st.sd = S.st.sd || [0, 0, 0]; S.st.sd[stars - 1]++; S.td.stars = (S.td.stars || 0) + stars;
 if (stars === 3) { S.streak3 = (S.streak3 || 0) + 1; S.st.best3 = Math.max(S.st.best3 || 0, S.streak3); war += 1; tib += 1; inv.forEach(k => opdAdj(k, 1)); opdAdj('kelurahan', 1); opdAdj('kecamatan', .5); notes.unshift(['ok', `<b>Penanganan sempurna ★★★</b> · ${S.streak3} kasus sempurna berturut-turut. Bonus ketertiban & kepercayaan`]); }
 else { S.streak3 = 0; if (stars === 1) { war -= 1; notes.unshift(['bad', '<b>Salah langkah ★</b> · tahapan sanksi, pendekatan, atau koordinasi belum tepat. Pelajari catatan di bawah']); } else notes.unshift(['info', '<b>Cukup baik ★★</b> · masih ada yang bisa diperbaiki']); }
 if (war < 0) war *= DF().loss;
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
 if (/Pembinaan|rujuk/i.test(L[ch]) && a.tier >= 0) {
  if (op.binaKantor || /rujuk/i.test(L[ch])) { if (op.binaKantor) { S.binaan.push({id: S.nid++, who: a.who, type: a.type, day: S.day, tier: a.tier}); notes.push(['info', 'Pelanggar dibawa ke Ruang Pembinaan di Mako. Selesaikan pembinaannya di kantor (Bu Sinta)']); if (a.tier >= 2) { war += .5; notes.push(['ok', 'Pelanggar alot dibina di kantor: efek jera lebih kuat']); } } }
  else { notes.push(['info', 'Pembinaan dilakukan di tempat']); if (a.tier >= 2) notes.push(['warn', 'Pelanggar alot cukup dibina di tempat, kemungkinan mengulang lebih besar']); }
 }
 if (/pernyataan/.test(L[ch])) { const g2 = (S.gudang || []).find(x => x.owner === a.who && !x.sp); if (g2) g2.sp = true; }
 S.td.sk[L[ch]] = (S.td.sk[L[ch]] || 0) + 1;
 logm(`Kasus #${a.id} selesai: ${esc(L[ch])} (${'★'.repeat(stars)})`);
 dirty.side = dirty.hud = 1; checkAch();
 if (typeof wkProgress === 'function') wkProgress(a);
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
 const rate = (h >= 6 && h < 22 ? 1 / 30 : 1 / 65) * (1 + (70 - S.tib) / 90) * DF().spawn * (calmMode() ? .55 : 1);
 if (Math.random() < rate * dm) spawn();
 for (const a of S.adu) {
  if (a.sts !== 'baru') continue;
  const T = AT[a.type];
  if (!a.esc && S.min - a.t > T.sla) { a.esc = 1; a.sev++; S.war = clamp(S.war - 3, 0, 100); S.tib = clamp(S.tib - 2, 0, 100); S.war = clamp(S.war - 3 * (DF().loss - 1), 0, 100); logm(`Aduan #${a.id} viral di media sosial`); SND.play('viral'); toast('Aduan viral', `${T.n} di ${esc(aduLoc(a))} belum ditindaklanjuti`); dirty.side = 1; }
  else if (S.min - a.t > T.sla * 2) { a.sts = 'terlewat'; S.st.miss = (S.st.miss || 0) + 1; opdAdj('kelurahan', -1); opdAdj('kecamatan', -.5); S.war = clamp(S.war - 5, 0, 100); S.td.miss++; logm(`Aduan #${a.id} terlewat`); dirty.side = 1; }
 }
 S.adu = S.adu.filter(a => a.sts !== 'terlewat' && a.sts !== 'selesai');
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
    if (op.kind === 'aduan') { const a = S.adu.find(x => x.id === op.adu); if (a) { a.sts = 'ditangani'; logm(`${op.regu.join('+')} tiba di Kel. ${esc(M.kel[a.kel].n)}`); SND.play('arrive'); if (op.auto) { autoHandle(a, op); continue; } queueField(a, op); } else { logm(`${op.regu.join('+')} tiba, aduan sudah tertangani. Regu kembali`); recall(op); } }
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
 for (const g of S.regu) if (g.restUntil && S.min >= g.restUntil) { g.st = Math.min(100, g.st + (g.restGain || 20)); logm(`${g.id} selesai ${((STM.find(x => x[0] === g.restKind) || ['', 'istirahat'])[1]).toLowerCase()}, siap bertugas (+${g.restGain}% stamina)`); if (g.sts === 'istirahat') g.sts = g.sh === curShift() || g.tmp ? 'siaga' : 'lepas'; if (g.sts === 'standby') g.rest = 0; g.restUntil = 0; dirty.side = 1; }
 sakitTick();
 if (S.opsar && S.min >= S.opsar.end && !modalOpen) opsarEnd();
 // pengaman: tugas yang menunggu keputusan (mis. setelah memuat simpanan) dimasukkan kembali ke antrean
 if (!modalOpen) { for (const o of S.ops) { if (o.kind === 'aduan' && o.ph === 'tiba' && !o.auto && !fieldQ.some(q => q[1] === o.id)) { const a = S.adu.find(x => x.id === o.adu); if (a) fieldQ.push([a.id, o.id]); else recall(o); } if (o.kind === 'keliling' && o.ph === 'singgah' && o.tgt && !lapQ.some(q => q[1] === o.id)) { if (S.adu.find(x => x.id === o.tgt)) lapQ.push([o.tgt, o.id]); else { o.tgt = null; o.ph = 'jalan'; startOp(o, o.node, kelNext(o), o.sp); } } } if (fieldQ.length) nextField(); else if (lapQ.length) nextLapor(); }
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
 lmsAuto(); checkOver(); asstHourly(); const calm = calmMode(); if (!calm && !S.wk && h >= 9 && !modalOpen) setTimeout(() => S && !S.over && !modalOpen && wkNew(), 500);
 wkCheck(); if (!calm && (!S.wk || S.wk.done) && h >= 8 && h <= 16 && Math.random() < .08) setTimeout(() => S && !S.over && !modalOpen && wkNew(), 400);
 if (!calm && h >= 7 && h <= 21 && !modalOpen && Math.random() < .06 && (!S.dilAt || S.min - S.dilAt > 240)) { S.dilAt = S.min; setTimeout(() => S && !S.over && !modalOpen && dilema(), 700); }
 if (S.laterDil && S.min >= S.laterDil.t && !modalOpen) { const k = S.laterDil.k; S.laterDil = null; setTimeout(() => S && !S.over && !modalOpen && dilema(k), 900); }
 if (isPimp() && !calm) { if (h >= 8 && h <= 15 && Math.random() < .045) loanNew(); if (!S.opsar && h >= 9 && h <= 14 && !locked('opsar') && Object.entries(OPSAR).some(([k, O]) => opsarHeat(k) >= O.thr * .8) && Math.random() < .2) setTimeout(() => S && !S.over && !modalOpen && opsarUsulNPC(), 600); }
 if (Math.random() < .04) { S.intelRokok = (S.intelRokok || 0) + 1; logm(`Info intelijen: dugaan peredaran rokok tanpa pita cukai di Kec. ${pick(KEC5b)}`); }
 if (S.pend2 && S.pend2.length) { const due = S.pend2.filter(p => p.t <= S.min); S.pend2 = S.pend2.filter(p => p.t > S.min); for (const p of due) { S.war = clamp(S.war - 8, 0, 100); addTension(8, 'video petugas menerima amplop viral'); addEtik(1, `video Regu ${p.reg} menerima amplop ${rp(p.amt)} di Kel. ${M.kel[p.kel].n} viral`); toast('Viral!', `Video petugas ${p.reg} menerima amplop di Kel. ${esc(M.kel[p.kel].n)} beredar di media sosial`); SND.play('viral'); checkOver(); } }
 if (!calm && h >= 8 && h < 21 && !modalOpen && Math.random() < .025) setTimeout(() => S && !S.over && !modalOpen && punglIEvent(), 200);
 if (!calm && h >= 6 && h < 22 && !modalOpen && Math.random() < .03) setTimeout(() => S && !S.over && !modalOpen && sakitEvent(), 800);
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
 if (S.war < DF().thr && S.day > 1) setTimeout(() => S && !S.over && strike(`kepercayaan warga di bawah ${DF().thr}% pada akhir hari`), 1200);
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
 if (touching) return;
 const R = ROLES.find(r => r.k === S.role), av = S.arm.filter(v => v.sts === 'siaga').length, lvl = 1 + Math.floor(S.xp / 200);
 $('#hud').innerHTML = `<button class="me" id="bRole" title="Ganti jabatan / karakter" style="background:none;border:0;padding:0;text-align:left">${bust(R.b)}<div><div class="nm">${esc(S.name)} <span style="font-size:11px;color:#a8afd8">✎ ganti</span></div><div class="rl">${R.n} · Level ${lvl}</div></div></button>
 ${meter('Ketertiban kota', S.tib, '#4f9dff')}${meter('Kepercayaan warga', S.war, '#3ec46d')}${meter('Ketegangan', S.tension || 10, '#ff5a5a')}<button id="bOpdH" title="Kepercayaan OPD" style="background:none;border:0;padding:0;text-align:left;color:inherit">${meter('Kepercayaan OPD', opdAvg(), '#ffb000')}</button>
 <div class="kv">Bintang<b style="color:#ffcc00">★ ${S.stars || 0}</b></div><div class="kv">Anggaran<b style="color:${S.ang < 5e6 ? '#ff6b6b' : '#fff'}">${rp(S.ang)}</b></div>
 <div class="kv">Personil dinas<b>${persOnDuty()} <span style="font-size:13px;color:#a8afd8">/ 200</span></b></div>
 <div class="kv">Armada siaga<b>${av} / ${S.arm.length}</b></div>
 <div class="clock"><div class="t"><span class="sm">Hari ke-${S.day} · ${weekday()} · ${SHIFT[curShift()].n}</span><b>${tstr(S.min)}</b></div>
 ${SKILL[S.role] ? `<button class="spd" id="bSkill" style="width:auto;padding:0 10px;font-size:13px;background:${locked('skill') ? '#4a4f70' : '#3ec46d'};color:${locked('skill') ? '#c9cdf0' : '#062012'}">${locked('skill') ? '🔒' : '★'} ${SKILL[S.role].n}${locked('skill') ? ' (Lv ' + LOCKS.skill[0] + ')' : ''}</button>` : ''}<button class="spd" id="bOff" style="width:auto;padding:0 10px;font-size:13px;background:#ffcc00;color:#14123a">Kantor Mako${(S.tamuQ || []).length ? ` (${S.tamuQ.length})` : ''}</button><button class="spd" id="bSnd" aria-label="Suara" style="width:auto;padding:0 10px;font-size:13px">${SND.on ? 'Suara ✓' : 'Suara ✕'}</button>${[0, 1, 2, 4].map(v => `<button class="spd ${S.spd === v ? 'on' : ''}" data-spd="${v}" aria-label="Kecepatan ${v}">${v === 0 ? '❚❚' : v + '×'}</button>`).join('')}</div>`;
 $('#bRole').onclick = roleModal; $('#bOpdH').onclick = opdModal; $('#bSnd').onclick = () => { SND.toggle(); dirty.hud = 1; }; $('#bOff').onclick = openOffice; if ($('#bSkill')) $('#bSkill').onclick = skillModal;
 $('#hud').querySelectorAll('[data-spd]').forEach(b => b.onclick = () => { S.spd = +b.dataset.spd; dirty.hud = 1; });
 document.body.classList.toggle('night', isNight());
}
const drawFeed = () => { $('#feed').innerHTML = S.log.slice(-5).map(l => `<div>${l}</div>`).join(''); };
const STS = {opsar:['Operasi besar (opsar)','#ff6b6b'], keliling:['Patroli keliling','#4fb0ff'], standby:['Standby wilayah','#2ec4b6'], pos:['Di pos Pam Aset','#b06ee6'], siaga:['Siaga di Mako','#3ec46d'], jalan:['Menuju lokasi','#ffcc00'], lokasi:['Di lokasi','#f0922f'], kembali:['Kembali ke Mako','#8fd3ff'], pam:['Pam Aset','#b06ee6'], istirahat:['Istirahat','#8a90b8'], lepas:['Lepas dinas','#4a4f78']};
let lastTabsH = '', lastPlH = '', touching = 0;
let touchT = 0;
// jangan gambar ulang panel/HUD selagi jari/mouse menekan tombol, supaya klik tidak "hilang"
addEventListener('pointerdown', e => { if (e.target.closest && e.target.closest('#plist, #tabs, .hud')) { touching = 1; clearTimeout(touchT); touchT = setTimeout(() => { touching = 0; }, 1500); } }, {passive: true, capture: true});
addEventListener('pointerup', () => { clearTimeout(touchT); touchT = setTimeout(() => { touching = 0; dirty.side = dirty.hud = 1; }, 350); }, {passive: true, capture: true});
addEventListener('scroll', e => { if (e.target && e.target.id === 'plist') { touching = 1; clearTimeout(touchT); touchT = setTimeout(() => { touching = 0; }, 500); } }, {passive: true, capture: true});
function drawSide() {
 if (touching) return;
 const open = S.adu.filter(a => a.sts === 'baru').length + (S.rapat ? 1 : 0);
 const tabsH = [['aduan','Aduan',open],['regu','Regu'],['armada','Armada'],['pam','Pam'],['capaian','Capaian'], ['pimp', isPimp() ? 'Pimpinan' : 'Tugas', ((S.loanQ || []).length + (S.wk && !S.wk.done ? 1 : 0)) || 0]].map(([k, n, c]) => `<button data-tab="${k}" class="${tab === k ? 'on' : ''}">${n}${c ? `<span class="cnt">${c}</span>` : ''}</button>`).join(''); if (tabsH !== lastTabsH) { $('#tabs').innerHTML = tabsH; lastTabsH = tabsH; }
 $('#tabs').querySelectorAll('button').forEach(b => b.onclick = () => { tab = b.dataset.tab; dirty.side = 1; });
 let h = '';
 if (tab === 'aduan') {
  const list = S.adu.filter(a => a.sts !== 'selesai' && a.sts !== 'terlewat').sort((a, b) => (a.sts === 'baru' ? 0 : 1) - (b.sts === 'baru' ? 0 : 1) || b.esc - a.esc || a.t - b.t);
  if (S.rapat) h += `<div class="card click" id="cRapat" style="border-color:#8fd3ff"><div class="row"><div class="cat" style="background:#2a5aa8">RPT</div><div style="flex:1"><b>Undangan: ${S.rapat.n}</b><div class="sm">${S.rapat.from} · pukul ${tstr(S.rapat.at)}</div></div></div><span class="tag" style="background:#8fd3ff;color:#111;justify-self:start">PERLU TINDAK LANJUT</span></div>`;
  if (!list.length && !S.rapat) h = '<div class="empty">Belum ada aduan. Kota sedang tenang.</div>';
  for (const a of list) {
   const T = AT[a.type], left = T.sla * (a.esc ? 2 : 1) - (S.min - a.t);
   const st = {baru: a.esc ? ['VIRAL', '#ff3b3b'] : ['BARU', '#ffcc00'], didisposisi: ['MENUJU LOKASI', '#3ec46d'], ditangani: ['PERLU KEPUTUSAN', '#f0922f']}[a.sts] || [String(a.sts || '').toUpperCase(), '#8d93c4'];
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
    ${g.restUntil > S.min ? `<div class="sm" style="color:#8fd3ff">${(STM.find(x => x[0] === g.restKind) || ['', 'Istirahat'])[1]} sampai ${tstr(g.restUntil)}</div>` : ''}<div class="row" style="justify-content:flex-start;flex-wrap:wrap">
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
 } else if (tab === 'pimp') {
  h = pimpPanel();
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
 const pl = $('#plist'); if (h === lastPlH && pl.childElementCount) return; lastPlH = h; const sc = pl.scrollTop; pl.innerHTML = h; pl.scrollTop = sc; if (tab === 'pimp') bindPimp(pl);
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
function modal(html, bind) { if (S && S.over && !/GAME OVER/.test(html)) return; if (!modalOpen) prevSpd = S ? S.spd : 1; modalOpen = true; $('#mod').innerHTML = html; $('#ov').classList.add('on'); bind && bind($('#mod')); dirty.hud = 1; }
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
  return `<div style="display:flex;justify-content:space-between;gap:10px;align-items:start"><div><div class="sm">DISPOSISI ADUAN #${a.id} · ${a.src} · masuk ${tstr(a.t)}</div><h2>${T.n}</h2><div>Kel. ${esc(K.n)}, Kec. ${K.k}</div><div class="sm">${T.nw ? 'Periksa dulu: apakah aduan ini kewenangan Satpol PP?' : `Dasar: ${T.ps} Perda Kota Surakarta 5/2025`}</div><div class="sm" style="color:#ffb36b">${histTxt(a)}</div>${a.tier >= 0 ? `<div class="sm" style="color:${TIER[a.tier].col}">Profil pelanggar: ${TIER[a.tier].n}${TIER[a.tier].k >= 3 ? ' · pertimbangkan personil lebih & libatkan aparat wilayah' : ''}</div>` : ''}</div><div class="cat" style="background:${T.col};width:54px;height:54px;font-size:16px">${T.c}</div></div>
  <h4>TUGASKAN KE REGU / PERSONIL TERDEKAT</h4>${(() => { const trc = free.find(g => g.id === 'TRC'), pat = free.find(g => g.id !== 'TRC' && !g.pam); return trc ? `<div class="chips" style="margin-bottom:6px"><button class="btn" data-q="pat" ${pat ? '' : 'disabled'}>Regu patroli saja</button><button class="btn" data-q="trc">TRC saja</button><button class="btn" data-q="both" ${pat ? '' : 'disabled'}>Patroli + TRC</button></div>` : ''; })()}<div class="chips">${S.regu.filter(g => g.sts !== 'lepas').sort((x, y) => dKm(x) - dKm(y)).map(g => `<button class="chip ${D.reg.includes(g.id) ? 'on' : ''}" data-r="${g.id}" ${OKS.includes(g.sts) ? '' : 'disabled'}>${g.pam ? g.id + ' (Pam Aset)' : g.id === 'TRC' ? 'TRC' : 'Regu ' + g.id}<small>${STS[g.sts][0]}${g.sts === 'standby' ? ' · ' + esc(M.kel[(S.ops.find(o => o.id === g.op) || {}).kel]?.n || '') : ''} · ${dKm(g).toFixed(1)} km · ${g.n} org · stamina ${Math.round(g.st)}%</small></button>`).join('') || '<span class="sm">Tidak ada regu bertugas</span>'}</div>
  ${D.reg.includes('TRC') && D.reg.length > 1 ? '<div class="note">TRC Sapujagat melaju terpisah dengan motor trail dan biasanya tiba lebih dulu untuk mengamankan lokasi, lalu regu patroli menyusul.</div>' : ''}${!allMako() && D.reg.length ? `<div class="note">Regu standby berangkat dari posnya dengan kendaraannya sendiri. Personil Pam Aset bergerak dari pos aset${ownVeh().length ? '' : ' (jalan kaki bila tanpa kendaraan)'}. Armada di bawah adalah tambahan dari Mako.</div>` : ''}
  <h4>JUMLAH PERSONIL <span style="font-weight:400">(kebutuhan ±${need})</span></h4><div class="step"><button data-p="-1" aria-label="Kurangi">−</button><b>${D.pers}</b><button data-p="1" aria-label="Tambah">+</button><span class="sm">maks ${maxP()} dari regu terpilih</span></div>
  <h4>ARMADA</h4><div class="chips">${Object.entries(VT).map(([t, V]) => `<div class="chip" style="${avail(t) ? '' : 'opacity:.45'}"><div class="step"><button data-v="${t}" data-d="-1" aria-label="Kurangi">−</button><b>${D.veh[t]}</b><button data-v="${t}" data-d="1" aria-label="Tambah">+</button><span>${V.n}<small>${avail(t)} siaga · muat ${V.cap}${V.angkut ? ' · angkut ' + V.angkut : ''}</small></span></div></div>`).join('')}</div>
  <h4>KOORDINASI DINAS / INSTANSI</h4><div class="chips">${Object.entries(STK).map(([k, n]) => `<button class="chip ${D.stk.includes(k) ? 'on' : ''}" data-s="${k}">${n}</button>`).join('')}</div>
  ${(() => { const wrong = D.stk.filter(k => !T.stk.includes(k) && !(['polresta','kodim','kecamatan','kelurahan'].includes(k) && a.tier >= 3)); return wrong.length ? `<div class="note" style="border:1px solid #ffcc00">⚠ <b>Pikirkan kembali:</b> masalah "${T.n.toLowerCase()}" bukan ranah ${wrong.map(k => STK[k]).join(', ')}. Melibatkan dinas yang tidak terkait membuang waktu mereka dan menurunkan kepercayaan antarinstansi.</div>` : ''; })()}
  <div class="note">Estimasi biaya <b>${rp(cost)}</b> · kapasitas ${cap} orang${T.angkut ? ` · kasus ini mungkin butuh kendaraan angkut ${T.angkut}` : ''}${err ? `<br><span style="color:#ff8080">${err}</span>` : ''}</div>
  <div class="tbtn"><button class="btn grn" id="send" ${err ? 'disabled' : ''}>Kirim disposisi</button><button class="btn" id="later">Nanti dulu</button><button class="btn" id="orak" style="border-color:#ff6b6b;color:#ffb3b3">✋ Orak Kudu Satpol PP</button><button class="btn" id="wil" style="border-color:#3ec46d">🏘️ Serahkan ke Kelurahan/Satlinmas</button></div>`;
 };
 const bind = m => {
  m.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { const q = b.dataset.q, pat = free.find(g => g.id !== 'TRC' && !g.pam); D.reg = q === 'trc' ? ['TRC'] : q === 'pat' ? [pat.id] : [pat.id, 'TRC']; D.pers = Math.min(Math.max(D.pers, need), maxP()); autoVeh(); upd(); });
  m.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { const r = b.dataset.r; D.reg = D.reg.includes(r) ? D.reg.filter(x => x !== r) : [...D.reg, r]; D.pers = Math.min(Math.max(D.pers, need), maxP()); autoVeh(); upd(); });
  m.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { D.pers += +b.dataset.p; upd(); });
  m.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { const t = b.dataset.v; D.veh[t] = clamp(D.veh[t] + +b.dataset.d, 0, avail(t)); upd(); });
  m.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { const k = b.dataset.s; D.stk = D.stk.includes(k) ? D.stk.filter(x => x !== k) : [...D.stk, k]; upd(); });
  m.querySelector('#later').onclick = closeModal;
  m.querySelector('#orak').onclick = () => { closeModal(); setTimeout(() => orakModal(a), 300); };
  m.querySelector('#wil').onclick = () => { closeModal(); setTimeout(() => wilModal(a), 300); };
  const sb = m.querySelector('#send'); if (sb) sb.onclick = () => {
   const veh = []; for (const [t, n] of Object.entries(D.veh)) S.arm.filter(v => v.t === t && v.sts === 'siaga').slice(0, n).forEach(v => veh.push(v.id));
   dispatch(a, D.reg, D.pers, veh, D.stk); closeModal(); if (S.tut <= 2) guide(3);
  };
 };
 const upd = () => { const m = $('#mod'), sc = m.scrollTop; m.innerHTML = render(); bind(m); m.scrollTop = sc; };
 S.spd = 0; modal(render(), bind); if (S.tut === 1) guide(2);
}
/* ---------- "Orak Kudu Satpol PP": menolak & meneruskan aduan ke instansi berwenang ---------- */
function orakModal(a) {
 const T = AT[a.type], K = M.kel[a.kel]; let pickK = null;
 S.spd = 0;
 const render = () => `<div class="sm">ADUAN #${a.id} · Kel. ${esc(K.n)}</div><h2>✋ Orak Kudu Satpol PP</h2><p><b>${T.n}</b></p>
 <p class="sm">Tidak semua masalah kota urusan Satpol PP. Kalau aduan ini memang kewenangan instansi lain, teruskan ke instansi yang tepat dan beri tahu pelapor. Tapi hati-hati: menolak aduan yang sebenarnya tugas Satpol PP membuat warga kecewa.</p>
 <h4>TERUSKAN KE</h4><div class="chips">${Object.entries(STK).filter(([k]) => k !== 'kodim').map(([k, n]) => `<button class="chip ${pickK === k ? 'on' : ''}" data-k="${k}">${n}</button>`).join('')}</div>
 <div class="tbtn"><button class="btn pri" id="go" ${pickK ? '' : 'disabled'}>Teruskan aduan & balas pelapor</button><button class="btn" id="no">Batal</button></div>`;
 const bind = m => { m.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { pickK = b.dataset.k; m.innerHTML = render(); bind(m); }); m.querySelector('#no').onclick = closeModal; const g = m.querySelector('#go'); if (g) g.onclick = () => { closeModal(); orakResolve(a, pickK); }; };
 modal(render(), bind);
}
function orakResolve(a, k) {
 const T = AT[a.type], K = M.kel[a.kel];
 if (T.wil && (k === 'kelurahan' || k === 'kecamatan')) return wilResolve(a);
 if (T.nw && (k === T.nw || T.stk.includes(k))) {
  a.sts = 'selesai'; S.war = clamp(S.war + 2, 0, 100); opdAdj(k, 3); S.st.orak = (S.st.orak || 0) + 1; S.xp += 15;
  logm(`Aduan #${a.id} (${T.n}) diteruskan ke ${STK[k]}`);
  modal(`<div class="sm">ADUAN DITERUSKAN</div><h2>Tepat! Ini kewenangan ${STK[k]}</h2><p>${esc(T.ps)}.</p><div class="note">Balasan ke pelapor: "Terima kasih atas laporannya. Aduan Bapak/Ibu sudah kami teruskan ke ${STK[k]} yang berwenang menangani. Untuk tindak lanjut silakan hubungi kanal pengaduan instansi tersebut."</div><p class="sm">Personil Satpol PP tetap siaga untuk urusan ketertiban umum. Kepercayaan ${STK[k]} naik.</p><div class="tbtn"><button class="btn pri" id="ok">Siap</button></div>`, m => m.querySelector('#ok').onclick = closeModal);
  SND.play('success');
 } else if (T.nw) {
  opdAdj(k, -2); S.war = clamp(S.war - 1, 0, 100);
  modal(`<div class="sm">ADUAN DIKEMBALIKAN</div><h2>${STK[k]} mengembalikan aduan</h2><div class="note">"Mohon maaf, aduan ini bukan kewenangan kami." Benar ini bukan urusan Satpol PP, tapi instansinya salah. Coba pikirkan lagi siapa yang berwenang.</div><div class="tbtn"><button class="btn pri" id="ok">Coba lagi</button></div>`, m => m.querySelector('#ok').onclick = () => { closeModal(); setTimeout(() => orakModal(a), 300); });
  SND.play('fail');
 } else {
  opdAdj(k, -2); S.war = clamp(S.war - 4, 0, 100); a.esc = (a.esc || 0) + 1; addTension(3, 'aduan ditolak Satpol PP');
  logm(`Aduan #${a.id} keliru ditolak. ${T.n} adalah kewenangan Satpol PP`);
  modal(`<div class="sm">PENOLAKAN KELIRU</div><h2>Ini justru tugas Satpol PP!</h2><p><b>${T.n}</b> diatur dalam <b>${T.ps} Perda 5/2025</b> dan penegakannya kewenangan Satpol PP.</p><div class="note">${STK[k]} mengembalikan aduan, pelapor kecewa karena dilempar ke sana kemari. Kepercayaan warga turun.</div><div class="tbtn"><button class="btn pri" id="ok">Disposisi sekarang</button><button class="btn" id="no">Nanti</button></div>`, m => { m.querySelector('#ok').onclick = () => { closeModal(); setTimeout(() => dispoModal(a), 300); }; m.querySelector('#no').onclick = closeModal; });
  SND.play('fail');
 }
 dirty.side = dirty.hud = 1; checkAch(); checkOver();
}
function nonwewArrive(a, op) {
 const T = AT[a.type], tgt = T.nw;
 if (T.wil) { S.spd = 0; modal(`<div class="sm">LAPORAN DARI LOKASI · Kel. ${esc(M.kel[a.kel].n)}</div><h2>Masalah antarwarga</h2><div class="note">"Lapor, Ndan. Ini ${esc(T.n.toLowerCase())}. Bukan pelanggaran Perda, lebih tepat dimediasi Pak RT, Lurah, dan Satlinmas. Kami bantu redakan dulu."</div><p class="sm">Satpol PP boleh membantu menenangkan, tapi penyelesaiannya di tingkat wilayah. Lain kali gunakan tombol <b>🏘️ Serahkan ke Kelurahan/Satlinmas</b>.</p><div class="tbtn"><button class="btn pri" id="ok">Serahkan ke Lurah & tarik regu</button></div>`, m => m.querySelector('#ok').onclick = () => { closeModal(); recall(op); a.sts = 'baru'; a.op = null; setTimeout(() => wilResolve(a), 300); }); S.war = clamp(S.war - .5, 0, 100); return; }
 S.spd = 0; S.war = clamp(S.war - 2, 0, 100); opdAdj(tgt, -1);
 modal(`<div class="sm">LAPORAN DARI LOKASI · Kel. ${esc(M.kel[a.kel].n)}</div><h2>Regu tiba, tapi...</h2><div class="note">"Lapor, Ndan. Kami sudah di lokasi. ${esc(T.n)} ini ternyata bukan ranah kita. ${esc(T.ps)}. Kami tidak bisa berbuat banyak di sini."</div><p class="sm">Personil, BBM, dan waktu terpakai untuk urusan yang seharusnya diteruskan. Lain kali gunakan tombol <b>✋ Orak Kudu Satpol PP</b>.</p><div class="tbtn"><button class="btn pri" id="ok">Teruskan ke ${STK[tgt]} dari lokasi & tarik regu</button></div>`, m => m.querySelector('#ok').onclick = () => { a.sts = 'selesai'; S.war = clamp(S.war + .5, 0, 100); recall(op); closeModal(); logm(`Regu ditarik dari aduan #${a.id}; diteruskan ke ${STK[tgt]}`); dirty.side = 1; });
}
const fieldQ = [];
function queueField(a, op) { fieldQ.push([a.id, op.id]); if (!modalOpen) nextField(); }
function nextField() { if (modalOpen) return; while (fieldQ.length) { const [aid, oid] = fieldQ.shift(); const a = S.adu.find(x => x.id === aid), op = S.ops.find(o => o.id === oid); if (a && op && op.ph === 'tiba') return fieldModal(a, op); if (op && op.ph === 'tiba') recall(op); } }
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
  esk: `Warga melaporkan ada yang menawarkan jasa terlarang di sekitar ${k} pada malam hari.`,
  oplosan: `Sebuah warung di ${k} diduga meracik dan menjual minuman oplosan. Ada warga yang sempat dirawat.`,
  penginapan: `Penginapan di ${k} dilaporkan membiarkan tamu berbuat terlarang di kamar.`,
  tukanggigi: `Praktik tukang gigi tanpa izin di ${k} dikeluhkan pasien yang gusinya bengkak.`,
  jualhewan: `Pedagang hewan menggelar dagangan di trotoar dan taman ${k}, kotoran berserakan.`,
  rokokpelajar: `${w} berseragam sekolah merokok di warung dekat ${k}.`,
  rongsok: `Mobil rongsokan dibiarkan berbulan-bulan di pinggir jalan ${k}, jalan jadi sempit.`,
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
 if (t === 'ri7') return 'kediaman';
 if (['pelajar', 'tawuran', 'rokokpelajar'].includes(t)) return 'sekolah';
 if (['mirasjual', 'oplosan', 'mabuk', 'hiburan', 'bising', 'esk', 'penginapan', 'kos'].includes(t)) return 'warung';
 if (['pengamen', 'sulak', 'silver', 'pengemis', 'sumbangan', 'pohon', 'kebakaran', 'rongsok', 'vvip'].includes(t)) return 'simpang';
 if (['jualhewan', 'pangan', 'takjil'].includes(t) || (['Pasar Kliwon', 'Setabelan', 'Kestalan', 'Gilingan', 'Nusukan', 'Kemlayan'].includes(k) && /pkl|pangan/.test(t))) return 'pasar';
 return 'citywalk'; };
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
 if (['citywalk', 'manahan', 'kediaman', 'simpang'].includes(V)) { for (let i = 0; i < 8; i++) bg += ruko(i * 124 - 20, i + a.id); }
 if (V === 'manahan') bg = `<g filter="url(#ds)"><path d="M-10 40Q480 -30 970 40V168H-10Z" fill="#c0503a" ${OL}/><path d="M-10 70Q480 0 970 70" stroke="#e8e2d0" stroke-width="10" fill="none"/>${Array.from({length: 12}, (_, i) => `<rect x="${i * 82}" y="96" width="40" height="72" fill="#8a3a2a"/>`).join('')}<text x="480" y="150" font-size="26" font-weight="800" text-anchor="middle" fill="#fff" font-family="Barlow Condensed,sans-serif">STADION MANAHAN</text></g>`;
 if (V === 'pasar') bg = `<g filter="url(#ds)"><path d="M120 70L220 10H740L840 70Z" fill="url(#gt)" ${OL}/><rect x="130" y="70" width="700" height="98" fill="#f5f1e6" ${OL}/><rect x="380" y="40" width="200" height="40" fill="#f5f1e6" ${OL}/><text x="480" y="68" font-size="22" font-weight="800" text-anchor="middle" fill="#8a2a1a" font-family="Barlow Condensed,sans-serif">PASAR GEDE</text>${Array.from({length: 7}, (_, i) => `<path d="M${160 + i * 96} 168V110Q${190 + i * 96} 86 ${220 + i * 96} 110V168" fill="#5a3a24" ${OL}/>`).join('')}</g><image href="assets/tugu.png" x="880" y="40" width="70" height="80"/>`;
 if (V === 'balaikota' || V === 'mako') bg = V === 'balaikota' ? `<g filter="url(#ds)"><path d="M220 80L330 20L380 0H580L630 20L740 80Z" fill="#7a3b2a" ${OL}/><path d="M380 0H580L560 20H400Z" fill="#9a4a2a"/><rect x="250" y="80" width="460" height="88" fill="#f3ead2" ${OL}/>${Array.from({length: 8}, (_, i) => `<rect x="${270 + i * 58}" y="84" width="10" height="84" fill="#8a5a32"/>`).join('')}<text x="480" y="128" font-size="20" font-weight="800" text-anchor="middle" fill="#7a3b2a" font-family="Barlow Condensed,sans-serif">BALAIKOTA SURAKARTA</text></g>` : `<g filter="url(#ds)"><rect x="200" y="30" width="560" height="138" fill="#8bc34a" ${OL}/><rect x="200" y="30" width="560" height="22" fill="#689f38"/><rect x="380" y="60" width="200" height="30" fill="#fff"/><text x="480" y="82" font-size="20" font-weight="800" text-anchor="middle" fill="#1b5e20" font-family="Barlow Condensed,sans-serif">SATPOL PP</text>${Array.from({length: 6}, (_, i) => `<rect x="${230 + i * 90}" y="100" width="50" height="56" fill="#33691e"/>`).join('')}<image href="assets/logo.png" x="330" y="56" width="34" height="42"/></g>`;
 if (V === 'sekolah') { bg = `<g filter="url(#ds)"><rect x="120" y="54" width="720" height="114" fill="#f4f0e2" ${OL}/><path d="M100 56L480 4L860 56Z" fill="url(#gt)" ${OL}/>${Array.from({length: 9}, (_, i) => `<rect x="${150 + i * 76}" y="76" width="44" height="40" fill="${night ? '#ffd56a' : '#7fa7c9'}" ${OL}/>`).join('')}<rect x="300" y="124" width="360" height="22" rx="4" fill="#1565c0" ${OL}/><text x="480" y="140" font-size="14" font-weight="800" text-anchor="middle" fill="#fff" font-family="Barlow,sans-serif">SMP NEGERI · KOTA SURAKARTA</text><rect x="452" y="146" width="56" height="22" fill="#6b4423"/></g><rect x="60" y="20" width="4" height="148" fill="#999"/><rect x="64" y="22" width="40" height="13" fill="#e53935"/><rect x="64" y="35" width="40" height="13" fill="#fff"/>${Array.from({length: 48}, (_, i) => `<rect x="${i * 20}" y="150" width="4" height="20" fill="#455a64"/>`).join('')}<rect x="0" y="150" width="960" height="4" fill="#455a64"/>`; }
 if (V === 'warung') { bg = ''; for (let i = 0; i < 6; i++) { const x = i * 165 - 10, nm = ['WARUNG HIK', 'KARAOKE', 'LOSMEN', 'WARUNG KOPI', 'KOS PUTRA', 'BILIAR'][i]; bg += `<g filter="url(#ds)"><path d="M${x} 70L${x + 82} 30L${x + 160} 70Z" fill="#6d4c41" ${OL}/><rect x="${x + 6}" y="70" width="148" height="98" fill="${['#5d4037', '#3e2723', '#4e342e'][i % 3]}" ${OL}/><rect x="${x + 18}" y="80" width="124" height="22" rx="4" fill="#111"/><text x="${x + 80}" y="96" font-size="13" font-weight="900" text-anchor="middle" fill="${['#ff4081', '#00e5ff', '#ffea00'][i % 3]}" font-family="Barlow,sans-serif" class="${i % 2 ? 'blinkA' : ''}">${nm}</text><rect x="${x + 30}" y="112" width="40" height="56" fill="#ffd56a" opacity=".7"/><rect x="${x + 90}" y="112" width="40" height="30" fill="#ffd56a" opacity=".5"/></g>`; } }
 if (V === 'kediaman') bg += `<g filter="url(#ds)"><rect x="500" y="60" width="260" height="108" fill="#f6f1e6" ${OL}/><path d="M480 60L630 6L780 60Z" fill="url(#gt)" ${OL}/><rect x="600" y="104" width="60" height="64" fill="#5a3a20"/><rect x="470" y="150" width="320" height="18" fill="#6b6b6b"/>${Array.from({length: 16}, (_, i) => `<rect x="${474 + i * 20}" y="140" width="4" height="28" fill="#333"/>`).join('')}</g>`;
 if (V === 'kampung') { bg = ''; for (let i = 0; i < 6; i++) { const x = i * 170 - 20; bg += `<g filter="url(#ds)"><path d="M${x} 80L${x + 80} 30L${x + 160} 80Z" fill="url(#gt)" ${OL}/><rect x="${x + 10}" y="80" width="140" height="88" fill="${['#e8dcc0', '#d9e6d0', '#f0d6b8'][i % 3]}" ${OL}/><rect x="${x + 30}" y="100" width="30" height="24" fill="#5e7f9c" ${OL}/><rect x="${x + 90}" y="110" width="34" height="58" fill="#6b4423" ${OL}/></g>`; }
  bg += Array.from({length: 48}, (_, i) => `<rect x="${i * 20}" y="160" width="3" height="14" fill="#c9a86a"/>`).join('') + R(0, 166, 960, 3, '#c9a86a'); }
 s += bg;
 if (V === 'kampung') { s += R(0, 174, 960, 120, 'url(#gang)') + R(0, 294, 960, 26, '#7a8a5a') + R(0, 320, 960, 220, 'url(#riv)') + `<path d="M0 340Q60 332 120 340T240 340T360 340T480 340T600 340T720 340T840 340T960 340" stroke="#a8c8ef" stroke-width="2" fill="none" opacity=".7" class="wave"/><path d="M0 400Q80 392 160 400T320 400T480 400T640 400T800 400T960 400" stroke="#a8c8ef" stroke-width="2" fill="none" opacity=".5"/><text x="900" y="520" font-size="14" fill="#cfe6ff" text-anchor="end" font-family="Barlow,sans-serif" font-weight="700">Kali Pepe / Bengawan Solo</text>`;
  s += `<g filter="url(#ds)"><rect x="40" y="300" width="160" height="18" fill="#8a8a8a" ${OL}/><rect x="40" y="296" width="160" height="5" fill="#b0b0b0"/></g>`; }
 else {
  s += R(0, 168, 960, 140, 'url(#pv)') + R(0, 226, 960, 7, '#e3c24a') + R(0, 300, 960, 12, '#e8e8e2') + R(0, 312, 960, 4, '#8a8a8a') + R(0, 316, 960, 190, 'url(#asp)');
  const rail = V === 'citywalk';
  if (V === 'simpang') { for (let x = 380; x < 580; x += 28) s += R(x, 316, 16, 190, '#f2f2f2', 'opacity=".85"'); s += `<g filter="url(#ds)"><rect x="598" y="200" width="8" height="110" fill="#37474f"/><rect x="588" y="168" width="28" height="66" rx="5" fill="#212121"/><circle cx="602" cy="182" r="7" fill="#e53935" class="blinkA"/><circle cx="602" cy="201" r="7" fill="#5d4037"/><circle cx="602" cy="220" r="7" fill="#2e7d32" class="blinkB"/></g>`; }
  if (rail) { s += R(0, 352, 960, 4, '#a7adb5') + R(0, 380, 960, 4, '#a7adb5'); for (let x = 0; x < 960; x += 22) s += R(x, 348, 8, 40, '#6b5a47'); }
  for (let x = 0; x < 960; x += 80) s += R(x, 440, 44, 5, '#eee');
  s += R(0, 506, 960, 34, 'url(#pv)');
  for (const x of [70, 330, 900]) s += `<ellipse cx="${x + 8}" cy="262" rx="46" ry="15" fill="#000" opacity=".18"/><circle cx="${x}" cy="210" r="42" fill="#276b32" stroke="#1a4a22" stroke-width="2"/><circle cx="${x - 16}" cy="198" r="24" fill="#3d9147"/><circle cx="${x + 18}" cy="220" r="20" fill="#2f7d3a"/><circle cx="${x - 6}" cy="192" r="8" fill="#5cb85c" opacity=".7"/>`;
  for (const x of [210, 470, 760]) s += `<g filter="url(#ds)"><rect x="${x - 3}" y="198" width="6" height="98" fill="#1f4d2e"/><path d="M${x - 14} 198H${x + 14}" stroke="#1f4d2e" stroke-width="3"/><rect x="${x - 19}" y="184" width="12" height="16" rx="3" fill="${night ? '#fff3b0' : '#f3efd9'}" stroke="#1f4d2e" stroke-width="2.5"/><rect x="${x + 7}" y="184" width="12" height="16" rx="3" fill="${night ? '#fff3b0' : '#f3efd9'}" stroke="#1f4d2e" stroke-width="2.5"/>${night ? `<circle cx="${x}" cy="192" r="36" fill="#fff3b0" opacity=".2"/>` : ''}</g>`;
  if (rail) s += `<g class="traf3"><rect x="0" y="334" width="230" height="42" rx="10" fill="#7a1f2a" ${OL}/><rect x="0" y="334" width="230" height="10" rx="5" fill="#e8d5a8"/>${Array.from({length: 6}, (_, i) => `<rect x="${16 + i * 36}" y="348" width="24" height="16" rx="3" fill="#bfe0ff"/>`).join('')}<text x="115" y="373" font-size="9" font-weight="800" text-anchor="middle" fill="#ffe7a8" font-family="Barlow,sans-serif">RAILBUS BATARA KRESNA</text></g>`;
  s += `<g class="traf1"><rect x="0" y="392" width="150" height="42" rx="8" fill="#e8771a" ${OL}/><rect x="8" y="398" width="134" height="14" rx="3" fill="#bfe0ff"/><rect x="0" y="418" width="150" height="6" fill="#fff"/><text x="75" y="432" font-size="9" font-weight="800" text-anchor="middle" fill="#fff" font-family="Barlow,sans-serif">BATIK SOLO TRANS</text><circle cx="28" cy="436" r="7" fill="#111"/><circle cx="122" cy="436" r="7" fill="#111"/></g>`;
  s += `<g class="traf2"><path d="M0 470h28l8 -14h14v22h-50z" fill="#2c7a4a" ${OL}/><circle cx="8" cy="480" r="6" fill="#111"/><circle cx="44" cy="480" r="6" fill="#111"/><rect x="2" y="452" width="22" height="16" rx="6" fill="#e8d5a8" ${OL}/><text x="26" y="466" font-size="7" fill="#fff" font-family="Barlow,sans-serif">becak</text></g>`;
  s += `<g id="pcar0" transform="translate(60 360)" filter="url(#ds)"><rect width="150" height="64" rx="12" fill="#f2f2f2" ${OL}/><rect y="28" width="150" height="10" fill="#0d0d8c"/><rect x="100" y="8" width="40" height="48" rx="6" fill="#9fc3e6" ${OL}/><rect x="56" y="-6" width="12" height="8" fill="#ff3b3b" class="blinkA"/><rect x="72" y="-6" width="12" height="8" fill="#3b6bff" class="blinkB"/><text x="50" y="52" font-size="13" font-weight="800" text-anchor="middle" fill="#0d0d8c" font-family="Barlow,sans-serif">SATPOL PP</text></g>`;
 }
 if (V === 'kampung') s += `<g id="pcar0" transform="translate(40 240)" filter="url(#ds)"><rect width="120" height="52" rx="10" fill="#f2f2f2" ${OL}/><rect y="22" width="120" height="8" fill="#0d0d8c"/><rect x="58" y="-6" width="10" height="7" fill="#ff3b3b" class="blinkA"/><rect x="70" y="-6" width="10" height="7" fill="#3b6bff" class="blinkB"/></g>`;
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
/* ================= BANK DIALOG KONTEKSTUAL (v0.8) =================
   Respons pelanggar, petugas, dan warga disesuaikan dengan jenis pelanggaran.
   Semua nama fiktif. Bahasa campuran Indonesia–Jawa sehari-hari Solo. */
const DGRP = {pkl: 'pkl', pklbandel: 'pkl', takjil: 'pkl', coffee: 'usaha', pengemis: 'jalanan', gelandangan: 'jalanan', sulak: 'jalanan', silver: 'jalanan', pengamen: 'jalanan', ri7: 'jalanan', sumbangan: 'sumbangan',
 reklame: 'reklame', atribut: 'atribut', vandal: 'vandal', bangunan: 'bangunan', gazebo: 'bangunan', drainase: 'bangunan', rumija: 'rumija', rongsok: 'rumija', sampah: 'lingkungan', bakar: 'lingkungan', sungai: 'lingkungan',
 hewan: 'hewan', kandang: 'hewan', ternak: 'hewan', jualhewan: 'hewan', hiburan: 'hiburan', bising: 'bising', mirasjual: 'miras', oplosan: 'miras', mabuk: 'mabuk', pelajar: 'pelajar', tawuran: 'pelajar', rokokpelajar: 'pelajar',
 pangan: 'pangan', kos: 'kos', penginapan: 'kos', odgj: 'odgj', esk: 'esk', tukanggigi: 'kesehatan', parkir: 'parkir'};
// penjelasan petugas yang spesifik per jenis pelanggaran
const DEX = {
 pkl: 'Trotoar ini hak pejalan kaki, Pak/Bu. Berjualan di fasilitas umum dilarang Pasal 34 ayat (1) huruf d Perda 5/2025.',
 pklbandel: 'Bapak/Ibu sudah pernah kami tertibkan di titik ini. Kembali berjualan di trotoar melanggar Pasal 34 ayat (1) Perda 5/2025, dan sanksinya sekarang naik tahap.',
 takjil: 'Kami tidak melarang berjualan takjil, tapi lapak tidak boleh sampai makan badan jalan. Penataannya mengikuti Pasal 34 Perda 5/2025.',
 coffee: 'Meja, kursi, dan payung di trotoar/citywalk mengganggu pejalan kaki. Menaruh barang di ruang milik jalan dilarang Pasal 20 ayat (1) huruf b–c Perda 5/2025.',
 pengemis: 'Mengemis di jalan dan fasilitas umum dilarang Pasal 22 ayat (1) Perda 5/2025. Kami ingin membantu lewat Dinas Sosial.',
 gelandangan: 'Tidur dan tinggal di emperan atau bawah jembatan dilarang Pasal 20 ayat (1) huruf a. Kami ajak ke rumah singgah Dinas Sosial, nggih.',
 sulak: 'Membersihkan kaca kendaraan di lampu merah lalu meminta uang termasuk yang dilarang Pasal 22 ayat (1). Itu juga membahayakan Mas sendiri.',
 silver: 'Cat perak di badan berbahaya bagi kulit, dan meminta uang di persimpangan dilarang Pasal 22 ayat (1) Perda 5/2025.',
 pengamen: 'Mengamen dan menjadi "pak ogah" di persimpangan dilarang Pasal 22 ayat (1). Lalu lintas jadi terganggu dan berbahaya.',
 ri7: 'Kawasan ini bukan tempat meminta-minta. Pasal 22 ayat (1) melarang mengemis di jalan dan fasilitas umum. Kami data dulu, nggih.',
 sumbangan: 'Meminta sumbangan di jalan tanpa izin dilarang Pasal 21 ayat (1). Izinnya dari Wali Kota atau pejabat berwenang. Ada surat izinnya?',
 reklame: 'Spanduk/baliho di pohon dan fasilitas umum tanpa izin melanggar Pasal 29 ayat (1) huruf a. Izin reklame diurus lewat DPMPTSP.',
 atribut: 'Atribut organisasi/partai di tiang PJU dan pohon tanpa izin melanggar Pasal 29 ayat (1) huruf a dan Pasal 18 ayat (1) huruf b. Siapa pun partainya, perlakuannya sama.',
 vandal: 'Mencoret dan merusak fasilitas umum dilarang Pasal 18 ayat (1) huruf a–b. Fasilitas ini dibangun dari uang rakyat, Mas.',
 bangunan: 'Mendirikan bangunan di trotoar atau sempadan sungai dilarang Pasal 26 huruf b. Sanksinya bertahap sampai pembongkaran (Pasal 28).',
 gazebo: 'Gazebo/tenda permanen di ruang milik jalan perlu izin Wali Kota sesuai Pasal 26 huruf d. Tanpa izin harus dibongkar.',
 drainase: 'Menutup saluran drainase dilarang Pasal 26 huruf f dan Pasal 35 ayat (1) huruf a. Akibatnya air meluap ke rumah tetangga.',
 rumija: 'Menumpuk material dan barang di ruang milik jalan tanpa izin dilarang Pasal 20 ayat (1) huruf b.',
 rongsok: 'Membiarkan kendaraan rusak/rongsokan di ruang milik jalan dilarang Pasal 20 ayat (1) huruf d. Jalan jadi sempit dan kumuh.',
 sampah: 'Meletakkan sampah yang berbau di fasilitas umum dilarang Pasal 29 ayat (1) huruf b. Ada TPS dan jadwal angkut dari DLH.',
 bakar: 'Asap pembakaran sampah mengganggu kesehatan warga. UU 18/2008 Pasal 29 ayat (1) huruf g melarang membakar sampah tidak sesuai persyaratan teknis.',
 sungai: 'Membuang sampah ke sungai dilarang Pasal 35 ayat (1) huruf c. Kalau banjir, warga sendiri yang rugi.',
 hewan: 'Melepas hewan peliharaan tanpa pengawasan dilarang Pasal 29 ayat (1) huruf d. Warga sudah beberapa kali mengeluh.',
 kandang: 'Kandang ternak yang menimbulkan bau dan suara di permukiman dilarang Pasal 29 ayat (1) huruf e.',
 ternak: 'Menggembalakan dan melepas ternak di jalur hijau atau taman dilarang Pasal 18 ayat (1) huruf e.',
 jualhewan: 'Jual beli hewan di fasilitas umum yang mengganggu fungsinya dilarang Pasal 29 ayat (1) huruf c.',
 hiburan: 'Menyelenggarakan hiburan/keramaian tanpa izin di tempat umum dilarang Pasal 32 ayat (2). Izin keramaian wajib ada.',
 bising: 'Suara musik dan petasan yang melewati ambang batas dilarang Pasal 30 ayat (1). Tetangga juga butuh istirahat.',
 mirasjual: 'Menjual minuman beralkohol di luar tempat berizin dilarang Pasal 25 ayat (1) huruf b. Dendanya Rp1–10 juta.',
 oplosan: 'Membuat dan menjual minuman oplosan dilarang Pasal 25 ayat (1) huruf a. Oplosan sudah banyak memakan korban jiwa.',
 mabuk: 'Mabuk dan mengganggu ketertiban umum dilarang Pasal 25 ayat (1) huruf c. Sanksinya pembinaan sampai pembubaran.',
 pelajar: 'Pelajar berada di luar sekolah saat jam pelajaran tanpa izin dilarang Pasal 36 ayat (1) huruf h. Kami hubungi sekolahnya, nggih.',
 tawuran: 'Tawuran dilarang Pasal 36 ayat (1) huruf c. Kalian bisa celaka dan masa depan kalian taruhannya.',
 rokokpelajar: 'Merokok dengan seragam sekolah dilarang Pasal 36 ayat (1) huruf d. Rokoknya kami amankan, orang tua dan sekolah kami kabari.',
 pangan: 'Menjual pangan tidak layak konsumsi dilarang Pasal 31 ayat (1) huruf a. Kami minta DKPP memeriksa sampelnya.',
 kos: 'Penyelenggara kos wajib menjaga ketertiban penghuninya sesuai Pasal 39 ayat (1). Sanksinya dari teguran tertulis sampai pencabutan izin.',
 penginapan: 'Penyelenggara penginapan dilarang membiarkan praktik yang melanggar Pasal 37 ayat (1). Sanksinya bisa sampai pencabutan izin.',
 odgj: 'Kami dari Satpol PP. Bapak ini perlu pertolongan. Kami koordinasikan dengan Dinas Sosial dan Dinas Kesehatan, nggih.',
 esk: 'Menawarkan jasa seks komersial di tempat umum dilarang Pasal 24 ayat (1) huruf c. Kami lakukan pembinaan bersama Dinas Sosial.',
 tukanggigi: 'Praktik tukang gigi tanpa izin dilarang Pasal 41 ayat (1) huruf b. Ini menyangkut keselamatan pasien.'};
// kalimat pelanggar per kelompok: [kooperatif, memelas, ngeyel, keras/membawa backing]
const DV = {
 pkl: [[['bingung', 'Oh, nggih Pak? Ngapunten, saya kira kalau pagi boleh.'], ['bingung', 'Lho, di sini nggak boleh to, Bu? Kemarin ramai yang jualan.']],
  [['sedih', 'Lha saya cuma cari makan, Pak... anak saya tiga masih sekolah.'], ['sedih', 'Tolong, Pak, dagangan saya belum laku dari pagi. Modal saya utang.'], ['sedih', 'Kalau di dalam pasar sepi, Pak. Pembelinya lewat sini semua.']],
  [['kesal', 'Yang di seberang juga jualan kok, Pak. Kenapa cuma saya?'], ['kesal', 'Lapak saya kan cuma makan sedikit trotoar, orang masih bisa lewat!'], ['kesal', 'Saya sudah bayar ke "keamanan", Pak. Kok masih ditertibkan?']],
  [['marah', 'Saya anggota paguyuban, Pak. Sekali telepon teman-teman datang semua!'], ['marah', 'Silakan angkut saja, besok saya balik lagi! Wong cilik dikejar terus.']]],
 usaha: [[['bingung', 'Oh, kami kira citywalk boleh dipakai asal rapi, Pak.'], ['bingung', 'Nggih, Bu, kami belum tahu aturannya. Owner-nya lagi di luar kota.']],
  [['sedih', 'Pelanggan kami suka duduk di luar, Pak. Kalau masuk semua, sumpek.'], ['sedih', 'Usaha baru buka, Pak, cicilan masih banyak. Kasih kelonggaran, nggih.']],
  [['kesal', 'Kafe sebelah juga taruh kursi di luar, kenapa kami saja yang ditegur?'], ['kesal', 'Kami bayar pajak restoran, Pak. Masa trotoar depan sendiri nggak boleh dipakai?']],
  [['marah', 'Pemilik kafe ini kenal pejabat, Pak. Bapak yakin mau lanjut?'], ['marah', 'Saya viralkan saja, Satpol PP mempersulit UMKM!']]],
 jalanan: [[['bingung', 'Nggih, Pak... saya nggak tahu harus ke mana lagi.'], ['takut', 'Jangan ditangkap, Pak. Saya ikut kata Bapak saja.']],
  [['sedih', 'Saya belum makan dari kemarin, Pak...'], ['sedih', 'Anak saya sakit di rumah, saya cuma cari buat beli obat.'], ['sedih', 'Saya diusir dari kontrakan, Pak. Nggak punya siapa-siapa di Solo.']],
  [['kesal', 'Saya nggak maksa orang ngasih kok, Pak. Kenapa diusir?'], ['kesal', 'Kemarin sudah dibawa ke Dinsos, terus dilepas lagi. Percuma, Pak.']],
  [['marah', 'Ada yang ngatur kami di sini, Pak. Bapak berani sama dia?'], ['marah', 'Jangan sentuh saya! Ini jalan umum, semua boleh di sini!']]],
 sumbangan: [[['bingung', 'Oh, harus ada izin to, Pak? Ini buat pembangunan musala kampung.'], ['bingung', 'Panitia nggak bilang perlu izin, Pak.']],
  [['sedih', 'Pembangunannya mangkrak, Pak, dana kurang banyak.'], ['sedih', 'Kami cuma mau bantu korban kebakaran di kampung, Pak.']],
  [['kesal', 'Di jalan lain juga ada yang minta sumbangan, Pak. Kok kami yang ditegur?'], ['kesal', 'Masa niat baik dilarang, Pak?']],
  [['marah', 'Ini untuk umat, Pak! Bapak mau menghalangi?'], ['marah', 'Saya laporkan ke tokoh di sini, Bapak menghalangi amal!']]],
 reklame: [[['bingung', 'Waduh, izinnya masih diproses di DPMPTSP, Pak. Saya cuma tukang pasang.'], ['bingung', 'Nggih, Pak. Saya kira di tiang ini boleh.']],
  [['sedih', 'Saya cuma disuruh pasang, Pak. Kalau dicopot, saya nggak dibayar.'], ['sedih', 'Acaranya besok, Pak. Kalau spanduk dicopot, nggak ada yang datang.']],
  [['kesal', 'Spanduk lain juga dipasang di sini kok, Pak. Kenapa punya kami saja?'], ['kesal', 'Baru dipasang tadi pagi, sudah mau dicopot. Rugi cetaknya, Pak!']],
  [['marah', 'Bos saya orang penting, Pak. Silakan saja copot kalau berani.'], ['marah', 'Saya nggak tanggung jawab kalau bos saya marah ke kantor Bapak!']]],
 atribut: [[['bingung', 'Saya cuma relawan, Pak. Disuruh pasang di sepanjang jalan ini.'], ['bingung', 'Oh, harus izin juga to, Pak? Kami kira masa sosialisasi bebas.']],
  [['sedih', 'Bendera ini dibeli pakai iuran anggota, Pak. Tolong jangan dibuang.'], ['sedih', 'Nanti saya dimarahi koordinator, Pak...']],
  [['kesal', 'Partai lain juga pasang, Pak! Kenapa punya kami duluan?'], ['kesal', 'Bapak ini netral nggak sih?']],
  [['marah', 'Ini perintah DPC, Pak. Bapak berurusan dengan partai kami!'], ['marah', 'Saya catat nama Bapak. Nanti kita lihat siapa yang menang.']]],
 vandal: [[['takut', 'Ampun, Pak... cuma iseng, nanti saya hapus.'], ['bingung', 'Ini mural, Pak, bukan coretan. Kan bikin kota lebih berwarna?']],
  [['sedih', 'Kami nggak punya tempat buat berkarya, Pak.'], ['sedih', 'Jangan bilang orang tua saya, nggih, Pak.']],
  [['kesal', 'Tembok ini sudah kusam, Pak. Malah bagus kan kami warnai?'], ['kesal', 'Itu bukan kami yang ngerusak, Pak. Kami cuma nulis nama.']],
  [['marah', 'Ini wilayah geng kami, Pak. Bapak jangan ikut campur.'], ['marah', 'Mau ditangkap? Silakan, besok tembok sebelahnya kami coret lagi!']]],
 bangunan: [[['bingung', 'Saya kira kalau tanahnya kosong boleh dipakai, Pak.'], ['bingung', 'Nggih, Pak. Saya nggak tahu ini sempadan sungai.']],
  [['sedih', 'Ini satu-satunya tempat tinggal kami, Pak. Mau pindah ke mana?'], ['sedih', 'Sudah dua puluh tahun keluarga saya di sini, Pak.']],
  [['kesal', 'Saya sudah bayar ke orang yang ngaku pemilik, Pak!'], ['kesal', 'Kok baru sekarang ditertibkan? Dulu dibiarkan saja.']],
  [['marah', 'Silakan bongkar, saya tidur di depan alat berat!'], ['marah', 'Bangunan ini dijaga orang kampung sini, Pak. Hati-hati.']]],
 rumija: [[['bingung', 'Materialnya cuma sementara, Pak. Lusa sudah dipakai buat cor.'], ['bingung', 'Oh, nggih, nanti saya geser ke halaman.']],
  [['sedih', 'Halaman saya sempit, Pak. Mau taruh di mana lagi?'], ['sedih', 'Tukangnya belum datang, Pak. Saya sendirian nggak kuat mindah.']],
  [['kesal', 'Rumah sebelah juga taruh barang di jalan, Pak!'], ['kesal', 'Ini depan rumah saya sendiri, Pak, masa nggak boleh?']],
  [['marah', 'Silakan angkut kalau berani, saya tuntut ganti rugi!'], ['marah', 'Saya ini orang lama di sini, Pak. Semua kenal saya.']]],
 lingkungan: [[['bingung', 'Nggih, Pak. TPS-nya jauh, jadi saya taruh sini dulu.'], ['bingung', 'Saya nggak tahu kalau dilarang, Pak. Dari dulu begini.']],
  [['sedih', 'Truk sampahnya jarang lewat, Pak. Sampah numpuk di rumah bau.'], ['sedih', 'Saya nggak mampu bayar iuran sampah, Pak.']],
  [['kesal', 'Semua orang di sini juga begitu, Pak. Kok saya saja?'], ['kesal', 'Kalau dibakar kan cepat habis, Pak. Apa salahnya?']],
  [['marah', 'Urusin dulu truk sampahnya, baru tegur warga!'], ['marah', 'Halah, Satpol PP kurang kerjaan ngurusin sampah!']]],
 hewan: [[['bingung', 'Ngapunten, Pak, kambing saya lepas dari kandang.'], ['bingung', 'Nggih, Pak, nanti saya ikat. Saya nggak tahu dia keluar.']],
  [['sedih', 'Ternak ini tabungan keluarga, Pak. Kalau disita, habis kami.'], ['sedih', 'Saya sudah tua, Pak, nggak kuat jaga terus.']],
  [['kesal', 'Kucing liar itu bukan punya saya, Pak! Saya cuma kasih makan.'], ['kesal', 'Dari zaman bapak saya sudah ada kandang di sini!']],
  [['marah', 'Yang lapor itu tetangga yang iri, Pak. Nggak usah diurus!'], ['marah', 'Silakan ambil kalau berani, saya laporkan pencurian!']]],
 hiburan: [[['bingung', 'Izinnya sudah diurus, Pak, tapi suratnya belum jadi.'], ['bingung', 'Cuma acara komunitas kecil, Pak. Perlu izin juga to?']],
  [['sedih', 'Band-nya sudah dibayar, Pak. Kalau dibubarkan kami rugi besar.'], ['sedih', 'Ini buat penggalangan dana, Pak.']],
  [['kesal', 'Acara di gedung sebelah juga ramai, kok nggak ditegur?'], ['kesal', 'Masa anak muda dilarang berkreasi, Pak?']],
  [['marah', 'Yang punya tempat ini dekat dengan aparat, Pak. Hati-hati.'], ['marah', 'Bubarin saja kalau berani, massa saya banyak!']]],
 bising: [[['bingung', 'Waduh, nggih Pak, saya kecilkan. Lagi hajatan nikahan anak.'], ['bingung', 'Petasannya cuma sedikit, Pak, buat tradisi.']],
  [['sedih', 'Hajatan sekali seumur hidup, Pak. Masa nggak boleh meriah?'], ['sedih', 'Soundsystem-nya sewaan, Pak, sudah dibayar sampai malam.']],
  [['kesal', 'Tetangga yang lapor itu memang nggak suka sama saya, Pak!'], ['kesal', 'Tahun lalu juga begini, nggak ada yang protes.']],
  [['marah', 'Ini kampung kami, Pak. Orang luar nggak usah ngatur!'], ['marah', 'Silakan matikan sendiri kalau berani!']]],
 miras: [[['bingung', 'Saya cuma jual titipan orang, Pak. Nggak tahu kalau perlu izin.'], ['bingung', 'Nggih, Pak, saya tutup sekarang.']],
  [['sedih', 'Warung saya sepi, Pak. Kalau nggak jual ini nggak ada pemasukan.'], ['sedih', 'Saya janda, Pak. Anak-anak butuh makan.']],
  [['kesal', 'Di kafe besar dijual bebas, kok warung kecil yang dirazia?'], ['kesal', 'Pembelinya orang dewasa semua, Pak!']],
  [['marah', 'Ada yang "jaga" warung ini, Pak. Bapak yakin?'], ['marah', 'Razia terus! Saya sudah setor ke oknum, Pak!']]],
 mabuk: [[['bingung', 'Hehe... maaf Pak... cuma ulang tahun teman...'], ['bingung', 'Iya Pak... kami pulang, kami pulang...']],
  [['sedih', 'Saya lagi stres, Pak... baru di-PHK...'], ['sedih', 'Jangan bilang ibu saya, Pak...']],
  [['kesal', 'Kami nggak ganggu siapa-siapa kok, Pak!'], ['kesal', 'Ini tempat umum, Pak, bebas dong!']],
  [['marah', 'Mau apa, Pak?! Berani sama kami?!'], ['marah', 'Saya kenal orang Polresta, Pak!']]],
 pelajar: [[['takut', 'Ampun, Pak... gurunya rapat, jadi jam kosong.'], ['bingung', 'Kami sudah izin pulang, Pak. Suratnya ketinggalan.']],
  [['sedih', 'Jangan dilaporkan ke orang tua, Pak... nanti saya dimarahi.'], ['sedih', 'Saya di sekolah di-bully, Pak, makanya keluar.']],
  [['kesal', 'Teman-teman juga keluar kok, Pak!'], ['kesal', 'Cuma sebentar, Pak, nggak ganggu siapa-siapa.']],
  [['marah', 'Kakak saya anggota geng, Pak. Lepasin kami!'], ['marah', 'Sekolah sebelah yang mulai, Pak! Kami cuma membela diri!']]],
 pangan: [[['bingung', 'Daging ini baru datang tadi subuh, Pak. Saya kira masih bagus.'], ['bingung', 'Saya cuma kulakan dari pemasok, Pak, nggak tahu asalnya.']],
  [['sedih', 'Kalau dagangan disita, modal saya habis, Pak.'], ['sedih', 'Harganya murah, Pak, buat orang kecil juga.']],
  [['kesal', 'Pedagang lain juga jual begini, Pak!'], ['kesal', 'Belum ada yang sakit kok, Pak.']],
  [['marah', 'Pemasok saya orang kuat, Pak. Urusannya panjang nanti.'], ['marah', 'Silakan sita, saya jual lagi di tempat lain!']]],
 kos: [[['bingung', 'Penghuni kos saya sudah dewasa semua, Pak. Saya nggak tahu tiap kamar.'], ['bingung', 'Nggih, Pak, nanti aturan kos saya perketat.']],
  [['sedih', 'Kalau kos ditutup, cicilan bangunan saya gimana, Pak?'], ['sedih', 'Penghuni kos saya kebanyakan mahasiswa baik-baik, Pak.']],
  [['kesal', 'Itu urusan pribadi penghuni, Pak, bukan urusan saya!'], ['kesal', 'Kos lain lebih parah, Pak, kenapa kos saya?']],
  [['marah', 'Saya punya kenalan di DPRD, Pak. Kos saya jangan diganggu.'], ['marah', 'Silakan segel, saya gugat ke pengadilan!']]],
 esk: [[['takut', 'Saya cuma duduk-duduk, Pak...'], ['bingung', 'Saya ikut Bapak saja, jangan difoto, nggih.']],
  [['sedih', 'Saya terpaksa, Pak... utang saya banyak.'], ['sedih', 'Anak saya di kampung butuh biaya sekolah, Pak...']],
  [['kesal', 'Kenapa cuma kami yang dirazia, Pak? Yang cari juga banyak!'], ['kesal', 'Saya nggak ganggu siapa-siapa, Pak.']],
  [['marah', 'Ada yang ngurus kami di sini, Pak. Bapak bakal berurusan sama dia!'], ['marah', 'Lepasin! Saya punya hak!']]],
 kesehatan: [[['bingung', 'Saya sudah praktik dua puluh tahun, Pak. Izin apa lagi?'], ['bingung', 'Nggih, Pak, saya mau urus izinnya.']],
  [['sedih', 'Pasien saya orang nggak mampu semua, Pak. Mereka nggak kuat ke dokter.'], ['sedih', 'Ini satu-satunya keahlian saya, Pak.']],
  [['kesal', 'Belum pernah ada pasien yang komplain kok, Pak!'], ['kesal', 'Dokter gigi mahal, Pak. Saya bantu orang kecil.']],
  [['marah', 'Silakan tutup, pasien saya yang akan protes ke Balaikota!'], ['marah', 'Saya kenal orang dinas, Pak.']]],
 parkir: [[['bingung', 'Saya cuma bantu nyeberangin motor, Pak.'], ['bingung', 'Nggih, Pak, saya kira di sini boleh parkir.']],
  [['sedih', 'Saya cuma jukir, Pak, setoran saya belum cukup.'], ['sedih', 'Ini satu-satunya kerjaan saya, Pak.']],
  [['kesal', 'Saya punya karcis, Pak! Resmi!'], ['kesal', 'Yang lain juga parkir di sini!']],
  [['marah', 'Lahan parkir ini ada yang pegang, Pak!'], ['marah', 'Bapak bukan Dishub, nggak usah ngatur parkir!']]],
 odgj: [[['bingung', '(Bapak itu menatap kosong, bergumam tidak jelas)...'], ['bingung', '(bergumam) ...pulang... mau pulang...']],
  [['sedih', '(menangis pelan) ...ibu... ibu di mana...'], ['sedih', '(duduk memeluk lutut, tidak menjawab)...']],
  [['kesal', '(berteriak tidak jelas, lalu diam lagi)...'], ['kesal', 'Pergi! Pergi! Jangan dekat-dekat!']],
  [['marah', '(melempar botol plastik ke arah petugas)...'], ['marah', '(berteriak-teriak dan menolak didekati)...']]]};
// tanggapan petugas: empati, solusi, tegas, kasar (per kelompok, kalimat solusi spesifik)
const DSOL = {
 pkl: 'Kami bantu daftarkan Bapak/Ibu ke lokasi berjualan resmi Dinas Perdagangan, misalnya shelter PKL atau pasar terdekat.',
 usaha: 'Silakan ajukan izin pemanfaatan ruang ke DPMPTSP. Sementara, meja dan kursi ditata di dalam batas bangunan.',
 jalanan: 'Kami antar ke rumah singgah Dinas Sosial. Di sana ada makan, pemeriksaan kesehatan, dan pelatihan kerja.',
 sumbangan: 'Ajukan izin pengumpulan sumbangan lewat kelurahan dan Pemkot. Kami bantu arahkan prosedurnya.',
 reklame: 'Izin reklame bisa diurus di DPMPTSP. Setelah izinnya terbit, silakan pasang di titik reklame resmi.',
 atribut: 'Silakan koordinasi dengan Kesbangpol dan pasang atribut di titik yang diizinkan.',
 vandal: 'Kalau mau berkarya, Pemkot punya tembok mural resmi lewat komunitas seni. Kami bisa hubungkan.',
 bangunan: 'Kami fasilitasi pertemuan dengan kelurahan dan DPUPR untuk mencari solusi lokasi yang sah.',
 rumija: 'Material bisa ditaruh sementara dengan izin RT dan diberi tanda aman, maksimal sampai besok.',
 lingkungan: 'Kami minta DLH dan kelurahan mengatur jadwal angkut sampah di wilayah ini, dan kita aktifkan bank sampah.',
 hewan: 'Mohon kandang dipindah ke lokasi yang tidak mengganggu, atau titip ke kelompok ternak. DKPP bisa membantu.',
 hiburan: 'Urus izin keramaian dulu, nggih. Acara bisa dilanjutkan setelah izinnya terbit.',
 bising: 'Silakan dilanjutkan dengan volume wajar sampai pukul 22.00, dan petasan tidak dinyalakan.',
 miras: 'Kalau mau berdagang, kami bantu arahkan ke usaha lain lewat Dinas Perdagangan dan pelatihan UMKM.',
 mabuk: 'Kami antar pulang dan hubungi keluarga. Kalau butuh bantuan soal kecanduan, ada layanan konseling.',
 pelajar: 'Kami antar kembali ke sekolah dan bicara baik-baik dengan guru BK.',
 pangan: 'Kami minta DKPP membina Bapak/Ibu supaya dapat pemasok yang aman dan berizin.',
 kos: 'Mohon pasang aturan tertulis untuk penghuni dan lapor RT tiap ada penghuni baru.',
 esk: 'Kami bawa ke Dinas Sosial untuk pembinaan dan pelatihan keterampilan. Ada jalan lain, Mbak.',
 kesehatan: 'Silakan daftar izin ke Dinas Kesehatan. Sementara praktik dihentikan dulu demi keselamatan pasien.',
 parkir: 'Urusan parkir kewenangan Dishub. Kami koordinasikan supaya juru parkir resmi yang mengelola.',
 odgj: 'Kami hubungi Dinas Sosial dan puskesmas supaya Bapak ini dirawat dan keluarganya dicari.'};
const DEMP = {
 def: 'Kami paham kesulitan Bapak/Ibu. Kami tidak datang untuk menyusahkan, tapi aturan ini melindungi semua warga.',
 jalanan: 'Kami paham hidup sedang berat. Kami datang justru mau membantu, bukan menghukum.',
 pelajar: 'Kami juga pernah sekolah, Dik. Kami cuma ingin kalian aman dan nggak rugi sendiri.',
 odgj: 'Tenang, Pak... kami teman. Kami cuma mau bantu Bapak, nggih.',
 esk: 'Kami tidak akan mempermalukan Mbak. Kami ingin Mbak aman dan punya pilihan lain.'};
const DTEG = 'Aturannya jelas di Perda 5/2025 dan berlaku untuk semua. Mohon dipatuhi sekarang, nggih.';
const DKAS = ['Nggak usah banyak alasan! Mau diangkut paksa?', 'Sudah, diam! Ikut aturan atau kami bawa!'];
// tanggapan pelanggar setelah pendekatan berhasil (per kelompok)
const DOK = {
 pkl: [['terima', 'Nggih, Pak. Saya kemasi sekarang. Tolong didaftarkan ke shelter, nggih.'], ['menurut', 'Ya sudah, saya pindah ke dalam pasar. Tapi tolong yang lain juga ditertibkan.']],
 usaha: [['menurut', 'Baik, Pak. Meja kursi kami masukkan, besok kami urus izinnya.'], ['terima', 'Terima kasih sudah dijelaskan baik-baik, Bu. Kami tata ulang.']],
 jalanan: [['terima', 'Matur nuwun, Pak... saya mau ikut ke Dinsos.'], ['menurut', 'Nggih, Pak... asal saya nggak dipenjara.']],
 sumbangan: [['menurut', 'Nggih, Pak, kami hentikan dulu dan urus izinnya.'], ['terima', 'Terima kasih diarahkan, Pak. Kami kira cukup izin RT.']],
 reklame: [['menurut', 'Ya sudah, Pak, saya copot sendiri saja biar nggak rusak.'], ['terima', 'Nggih, saya sampaikan ke bos supaya urus izin dulu.']],
 atribut: [['menurut', 'Baik, Pak. Kami turunkan sendiri, nanti dipasang di titik yang boleh.'], ['menurut', 'Asal partai lain juga diperlakukan sama, Pak.']],
 vandal: [['takut', 'Nggih, Pak, kami cat ulang temboknya. Jangan bilang orang tua.'], ['terima', 'Wah, ada tembok mural resmi? Mau, Pak!']],
 bangunan: [['menurut', 'Ya sudah, Pak. Kami bongkar sendiri pelan-pelan, minta waktu seminggu.'], ['sedih', 'Nggih, Pak... tolong dibantu cari tempat pengganti.']],
 rumija: [['menurut', 'Nggih, Pak, hari ini juga saya pindah ke halaman.'], ['terima', 'Terima kasih diingatkan, Pak. Saya kasih tanda biar aman.']],
 lingkungan: [['menurut', 'Nggih, Pak, saya bersihkan dan buang ke TPS.'], ['terima', 'Kalau ada jadwal truk yang jelas, saya ikut aturan, Pak.']],
 hewan: [['menurut', 'Nggih, Pak, ternak saya kandangkan sekarang.'], ['terima', 'Terima kasih, Pak. Nanti saya pindah kandangnya ke belakang.']],
 hiburan: [['menurut', 'Baik, Pak, kami hentikan dan urus izinnya.'], ['menurut', 'Ya sudah, kami bubar. Bulan depan kami ajukan izin dulu.']],
 bising: [['menurut', 'Nggih, Pak, volumenya saya kecilkan dan petasan disimpan.'], ['terima', 'Ngapunten, Pak, kebablasan. Saya minta maaf ke tetangga.']],
 miras: [['menurut', 'Nggih, Pak... saya serahkan semua botolnya.'], ['sedih', 'Ya sudah, Pak. Tolong bantu saya cari usaha lain.']],
 mabuk: [['menurut', 'Iya Pak... kami pulang sekarang... maaf...'], ['terima', 'Makasih, Pak, sudah nggak dibentak...']],
 pelajar: [['takut', 'Nggih, Pak, kami balik ke sekolah.'], ['terima', 'Makasih, Pak, nggak dimarahi di depan orang banyak.']],
 pangan: [['menurut', 'Nggih, Pak, saya tarik dagangannya. Silakan dicek.'], ['terima', 'Terima kasih, Pak. Saya cari pemasok lain yang resmi.']],
 kos: [['menurut', 'Baik, Pak, aturan kos saya tulis dan saya tempel.'], ['terima', 'Terima kasih diingatkan, Pak. Saya lapor RT tiap ada penghuni baru.']],
 esk: [['terima', 'Matur nuwun, Pak... saya mau ikut pembinaan.'], ['menurut', 'Nggih, Pak... asal nggak difoto.']],
 kesehatan: [['menurut', 'Nggih, Pak, saya urus izinnya ke Dinkes.'], ['terima', 'Terima kasih, Pak. Saya tutup dulu sementara.']],
 parkir: [['menurut', 'Nggih, Pak, saya ikut aturan Dishub.'], ['menurut', 'Ya sudah, saya pindah.']],
 odgj: [['menurut', '(Bapak itu mulai tenang dan mau digandeng)...'], ['terima', '(mengangguk pelan, lalu mengikuti petugas)...']]};
// komentar warga sekitar setelah penanganan baik
const DWRG = {
 pkl: ['Matur nuwun, Pak! Trotoarnya bisa dipakai jalan lagi.', 'Akhirnya ditertibkan. Tapi tolong dibantu tempat jualannya juga, Pak.'],
 usaha: ['Nah, citywalk jadi enak buat jalan kaki lagi.', 'Kafenya tetap ramai kok walau kursinya di dalam.'],
 jalanan: ['Syukurlah ditangani baik-baik. Semoga dibantu Dinsos.', 'Kasihan juga ya. Semoga ada jalan keluarnya.'],
 sumbangan: ['Bagus, Pak, biar jelas uangnya ke mana.', 'Saya sering lewat sini, memang bikin macet.'],
 reklame: ['Kotanya jadi lebih rapi, Pak. Pohon kasihan dipaku-paku.', 'Mantap, nggak pandang bulu.'],
 atribut: ['Bagus, Pak, semua partai diperlakukan sama.', 'Tiang listrik jadi bersih lagi.'],
 vandal: ['Semoga temboknya cepat bersih lagi, Pak.', 'Anak-anak itu sebenarnya berbakat, asal di tempat yang benar.'],
 bangunan: ['Semoga ada solusi buat warganya juga, Pak.', 'Sungai jadi nggak menyempit lagi.'],
 rumija: ['Jalan kampung jadi lega lagi, Pak.', 'Tadi motor saya hampir jatuh kena pasir.'],
 lingkungan: ['Alhamdulillah, nggak bau lagi, Pak.', 'Tolong truk sampahnya juga diatur, Pak.'],
 hewan: ['Akhirnya, tanaman saya nggak dimakan kambing lagi.', 'Terima kasih, Pak. Bau kandangnya sudah nggak tahan.'],
 hiburan: ['Lega, Pak, anak saya bisa tidur.', 'Acaranya boleh, asal ada izin dan tertib.'],
 bising: ['Matur nuwun, Pak, simbah saya lagi sakit.', 'Hajatan boleh, tapi jangan sampai subuh, Pak.'],
 miras: ['Syukurlah, anak-anak muda sini sering mabuk gara-gara warung itu.', 'Terima kasih, Pak, kampung jadi lebih aman.'],
 mabuk: ['Terima kasih, Pak. Tadi saya takut lewat sini.', 'Untung cepat datang, Pak.'],
 pelajar: ['Bagus, Pak, diantar ke sekolah, jangan dimarahi.', 'Anak-anak sekarang memang perlu diawasi.'],
 pangan: ['Wah, bahaya kalau sampai dimakan anak-anak.', 'Terima kasih, Pak, saya jadi lebih hati-hati belanja.'],
 kos: ['Kampung jadi lebih tenang, Pak.', 'Bagus, Pak, pemilik kos harus tanggung jawab.'],
 esk: ['Semoga mbaknya dapat kerja yang lebih baik.', 'Terima kasih, Pak, ditangani dengan sopan.'],
 kesehatan: ['Bahaya kalau sampai infeksi, Pak.', 'Semoga beliau cepat urus izinnya.'],
 parkir: ['Jalannya lancar lagi, Pak.', 'Parkir liar memang bikin macet.'],
 odgj: ['Kasihan, semoga keluarganya ketemu.', 'Terima kasih, Pak, sudah ditangani dengan sabar.']};
const dg = a => DGRP[a.type] || 'pkl';
const DOKN = [['marah', 'Saya ini anggota aparat, Pak. Sesama penegak hukum jangan saling repot, lah.'], ['marah', 'Saya kenal Kepala Dinas, Pak. Sekali telepon, Bapak bisa dimutasi.'], ['kesal', 'Kakak ipar saya pejabat di Balaikota. Mau saya telepon sekarang?'], ['marah', 'Saya akrab sama Kapolsek sini. Bapak yakin mau lanjut?'], ['kesal', 'Ini lahan dijaga oknum, Pak. Saya sudah setor tiap bulan.'], ['marah', 'Anggota dewan itu teman ngopi saya. Hati-hati, Pak.']];
const dvLine = a => { if (a.tier === 6) return pick(DOKN); const b = a.tier <= 0 ? 0 : a.tier === 1 ? (Math.random() < .5 ? 0 : 1) : a.tier === 2 ? 2 : 3; const L = (DV[dg(a)] || DV.pkl)[b]; return pick(L); };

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
 if (AT[a.type].nw) return nonwewArrive(a, op);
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
  // kedatangan: kendaraan masuk dengan sirine, petugas turun satu per satu
  { const pc = svgEl.querySelector('#pcar0'); const m0 = pc ? /translate\(([-\d.]+)[ ,]+([-\d.]+)\)/.exec(pc.getAttribute('transform')) : null; const cx = m0 ? +m0[1] : 60, cy = m0 ? +m0[2] : 360;
   const isMotor = op.veh.length && op.veh.every(v => (S.arm.find(x => x.id === v) || {}).t === 'trail');
   if (pc) pc.style.opacity = 0;
   offEls.forEach(el => { el.style.opacity = 0; el.setAttribute('transform', el.getAttribute('transform').replace(/translate\([^)]*\)/, `translate(${cx + 70} ${cy - 10})`)); });
   fx(isMotor ? `<g id="arr" transform="translate(-200 ${cy})">${[0, 1, 2].map(i => `<g transform="translate(${-i * 46} ${i % 2 ? 22 : 0})"><rect x="0" y="0" width="40" height="10" rx="5" fill="#f26a1b" stroke="#fff"/><circle cx="6" cy="12" r="6" fill="#111"/><circle cx="34" cy="12" r="6" fill="#111"/><circle cx="20" cy="-6" r="7" fill="#0b6b3a"/><circle cx="21" cy="-9" r="5" fill="#ffcc00"/></g>`).join('')}</g>` : `<g id="arr" transform="translate(-220 ${cy})" filter="url(#ds)"><rect width="150" height="64" rx="12" fill="#f2f2f2" stroke="#3a2614" stroke-width="1.5"/><rect y="28" width="150" height="10" fill="#0d0d8c"/><rect x="100" y="8" width="40" height="48" rx="6" fill="#9fc3e6"/><text x="48" y="22" font-size="11" font-weight="800" fill="#0d0d8c" font-family="Barlow,sans-serif">SATPOL PP</text><rect x="56" y="-7" width="14" height="8" fill="#ff2a2a" class="blinkA"/><rect x="72" y="-7" width="14" height="8" fill="#2a5bff" class="blinkB"/><circle cx="30" cy="66" r="10" fill="#111"/><circle cx="120" cy="66" r="10" fill="#111"/></g>`);
   SND.play('siren'); await moveTo(svgEl.querySelector('#arr'), cx, cy, 1400);
   for (const el of offEls) { el.style.transition = 'opacity .25s'; el.style.opacity = 1; SND.play('blip'); await wait(220); }
  }
  // petugas berjalan menuju lokasi
  await Promise.all(offEls.map((el, i) => moveTo(el, (hasVio ? SPOT.x - 110 : 560) - i * 34, 236 + (i % 2) * 34 + (i > 1 ? 20 : 0), 1700 + i * 120)));
  let ap, approachOK = true, harshAp = false;
  if (hasVio) {
   const k = TIER[a.tier].k;
   await say('danru', danru, `${pick(['Nuwun sewu', 'Selamat ' + (hour() < 11 ? 'pagi' : hour() < 15 ? 'siang' : hour() < 18 ? 'sore' : 'malam'), 'Permisi'])}, Bapak/Ibu. Kami dari Satpol PP Kota Surakarta. ${DEX[a.type] || `Kegiatan ini melanggar ${T.ps} Perda 5/2025.`}`);
   { const [em, ln] = dvLine(a); emo('vio', em); await say('vio', vName, ln); }
   ap = await choose('danru', danru, `Profil pelanggar: <b style="color:${TIER[a.tier].col}">${TIER[a.tier].n}</b>. Pilih pendekatan:`, APPR, BEST(k));
   const best = BEST(k), e = ap === 2 && !op.stk.some(x => x === 'polresta' || x === 'kodim') ? 3 : ap;
   approachOK = e === best; harshAp = e > best;
   if (e === best) { const [em2, l2] = k >= 3 ? ['menurut', pick(['Hmm... ya sudah, kalau Pak Lurah juga bilang begitu, saya ikut aturan.', 'Baiklah, Pak. Saya hormati aturannya, asal semua diperlakukan sama.', 'Ya sudah, karena ada Pak Polisi juga, saya nurut.'])] : pick(DOK[dg(a)] || DOK.pkl); emo('vio', em2); await say('vio', vName, l2); }
   else if (e < best) { emo('vio', 'kesal'); await say('vio', vName, pick(['Halah, cuma ngomong saja to? Saya nggak mau pindah!', 'Sudah, Pak, nanti saja. Saya sibuk.'])); }
   else { emo('vio', 'marah'); emo('wrg', 'takut'); await say('vio', vName, pick(['Lho, kok kasar begitu, Pak?! Saya rekam ini, biar viral!', 'Jangan dorong-dorong, Pak! Saya juga manusia!', 'Wani piro, Pak?! Main kasar sama rakyat kecil!'])); }
   // keputusan tambahan: cara menanggapi keluhan pelanggar
   {
    const G = dg(a), emp = DEMP[G] || DEMP.def, sol = DSOL[G] || DSOL.pkl;
    const opts = [['emp', `Empati: "${emp}"`], ['sol', `Tawarkan solusi: "${sol}"`], ['teg', `Tegas: "${DTEG}"`], ['kas', `Kasar: "${pick(DKAS)}"`]];
    const bestR = a.tier >= 3 ? 2 : 1;
    const ri = await choose('danru', danru, 'Bagaimana Anda menanggapi pelanggar?', opts.map(o => o[1]), bestR);
    op.reply = opts[ri][0];
    if (op.reply === 'kas') { emo('vio', 'marah'); emo('wrg', 'kesal'); await say('vio', vName, pick(['Kok dibentak, Pak?! Saya juga punya harga diri!', 'Lho, ngomongnya biasa saja, Pak! Saya rekam ini!'])); await say('wrg', 'Warga yang melihat', pick(['Pak, jangan kasar begitu, malu dilihat orang...', '(berbisik) Wah, galak banget petugasnya...'])); }
    else if (op.reply === 'sol') { emo('vio', a.tier >= 3 ? 'bingung' : 'terima'); await say('vio', vName, a.tier >= 3 ? pick(['Solusi apa... ya sudah, nanti saya pikir-pikir.', 'Hmm, janji ya, Pak. Jangan cuma omongan.']) : pick(['Beneran bisa dibantu, Pak? Kalau begitu saya ikut.', 'Matur nuwun, Pak, kalau ada jalan keluarnya saya mau.', 'Oh, ada tempatnya to? Saya kira nggak ada.'])); }
    else if (op.reply === 'emp') { emo('vio', a.tier >= 3 ? 'kesal' : 'sedih'); await say('vio', vName, a.tier >= 3 ? 'Halah, omongan manis. Intinya tetap ditertibkan to?' : pick(['Nggih, Pak... saya juga ngerti, cuma lagi susah saja.', 'Makasih sudah mau dengar, Pak.'])); }
    else { emo('vio', a.tier >= 3 ? 'menurut' : 'kesal'); await say('vio', vName, a.tier >= 3 ? pick(['...Ya sudah, Pak. Saya nggak mau ribut.', 'Oke, oke, saya ikut aturan.']) : pick(['Iya, Pak... nggak usah galak gitu.', 'Nggih, Pak... (menunduk)'])); }
   }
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
  if (hasVio && /^Pembinaan/i.test(L[ci]) && !/rujuk/i.test(L[ci])) {
   const bk = await choose('danru', danru, 'Pembinaan dilakukan di mana?', ['Bawa ke kantor (Mako): pembinaan di Ruang Pembinaan, didata & tanda tangan surat pernyataan', 'Pembinaan di tempat: nasihat & edukasi Perda langsung di lokasi'], a.tier >= 2 ? 0 : 1);
   op.binaKantor = bk === 0;
   if (op.binaKantor) { emo('vio', a.tier >= 3 ? 'kesal' : 'menurut'); await say('vio', vName, a.tier >= 3 ? pick(['Kok sampai dibawa ke kantor segala, Pak?', 'Ya sudah, saya ikut. Tapi jangan lama-lama.']) : pick(['Nggih, Pak, saya ikut ke kantor.', 'Baik, Pak. Saya ikut aturannya.'])); }
  }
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
  } else if (/Pembinaan|rujuk|Penjangkauan|Antar|Evakuasi/i.test(sank) && hasVio && (op.binaKantor || /rujuk|Penjangkauan|Antar/i.test(sank))) {
   await say('danru', danru, op.binaKantor ? 'Mari ikut kami ke Mako, nggih. Pembinaannya di kantor, nanti didata dan tanda tangan surat pernyataan.' : 'Mari ikut kami, nggih. Kami antar ke Dinas Sosial untuk pembinaan.');
   const v = svgEl.querySelector('#vio'); await Promise.all([moveTo(v, 230, 330, 1500), ...offEls.map((el, i) => moveTo(el, 200 + i * 36, 300 + (i % 2) * 30, 1500))]);
  } else if (/Evakuasi/.test(sank)) {
   svgEl.querySelectorAll('.res').forEach((el, i) => moveTo(el, 120 + i * 40, 230, 1800));
   await say('danru', danru, 'Warga lansia dan anak-anak dievakuasi lebih dulu. Hati-hati, nggih!');
  } else {
   await say('danru', danru, T.g === 'pam' ? 'Siap! Personil membentuk barisan pengamanan.' : 'Baik, kami sampaikan teguran dan edukasi. Terima kasih atas kerja samanya.');
   if (T.g === 'pam') offEls.forEach((el, i) => moveTo(el, 560 + i * 40, 300, 800));
  }
  // tugas darurat & pengamanan sesuai realita lapangan
  if (!hasVio) {
   const cone = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-9 10L0 -16L9 10Z" fill="#ff6d00" stroke="#333"/><rect x="-6" y="-4" width="12" height="4" fill="#fff"/><rect x="-11" y="10" width="22" height="4" fill="#333"/></g>`;
   const tertib = async (x) => { fx(`${cone(x - 60, 470)}${cone(x, 470)}${cone(x + 60, 470)}<g id="trf" transform="translate(${x + 110} 430)"><g><rect x="-2" y="-34" width="4" height="20" rx="2" fill="#ff1744"><animateTransform attributeName="transform" type="rotate" values="-35 0 -14;35 0 -14;-35 0 -14" dur=".9s" repeatCount="indefinite"/></rect></g></g>`); await moveTo(offEls[offEls.length - 1], x + 110, 430, 900); await say('danru', danru, 'Arus lalu lintas kami alihkan. Pengendara mohon pelan dan ikuti arahan petugas!'); };
   if (a.type === 'pohon') {
    await tertib(240);
    const o1 = offEls[0]; await moveTo(o1, 560, 330, 900);
    fx(`<g id="saw" transform="translate(586 330)"><rect x="0" y="-6" width="26" height="12" rx="3" fill="#ff6f00" stroke="#333"/><rect x="24" y="-3" width="34" height="6" rx="3" fill="#9e9e9e" stroke="#333"/><g id="dust"></g></g>`);
    await say('danru', danru, 'Siapkan chainsaw! Batang dipotong per bagian, yang lain amankan area dan ranting.');
    const dust = svgEl.querySelector('#dust');
    for (let i = 0; i < 16; i++) { SND.play('blip'); dust.innerHTML = Array.from({length: 6}, () => `<circle cx="${58 + Math.random() * 20}" cy="${-8 + Math.random() * 16}" r="${1 + Math.random() * 2}" fill="#d7b98a"/>`).join(''); svgEl.querySelector('#saw').setAttribute('transform', `translate(${586 + (i % 2 ? 2 : -2)} ${330 + (i % 3) - 1})`); await wait(110); }
    dust.innerHTML = ''; const tr = svgEl.querySelector('g[transform^="rotate(-8"]'); if (tr) { tr.style.transition = 'opacity 1s'; tr.style.opacity = .25; }
    await Promise.all(offEls.slice(1, 3).map((el, i) => moveTo(el, 640 + i * 60, 300, 900)));
    await say('danru', danru, 'Batang sudah dipotong dan dipinggirkan. Koordinasi DLH untuk pengangkutan, jalur dibuka kembali.');
   } else if (a.type === 'kebakaran') {
    fx(`<path d="M300 300H900" stroke="#ffeb3b" stroke-width="6" stroke-dasharray="18 12"/><text x="600" y="296" font-size="11" font-weight="800" text-anchor="middle" fill="#333" font-family="Barlow,sans-serif">DILARANG MELINTAS</text>`);
    await tertib(240);
    fx(`<g id="dmk" transform="translate(1000 380)"><rect width="200" height="70" rx="8" fill="#d50000" stroke="#333"/><rect x="150" y="-18" width="50" height="40" rx="4" fill="#ffcdd2"/><text x="70" y="44" font-size="15" font-weight="900" fill="#fff" font-family="Barlow,sans-serif">DAMKAR</text><rect x="20" y="-10" width="120" height="8" fill="#bdbdbd"/></g>`);
    SND.play('siren'); await moveTo(svgEl.querySelector('#dmk'), 640, 380, 1400);
    await say('danru', danru, 'Damkar sudah masuk. Kami jaga garis pengaman, warga dan barang berharga dievakuasi ke titik kumpul.');
   } else if (a.type === 'banjir') {
    fx(`<g id="prh" transform="translate(-160 380)"><path d="M0 0H130Q140 0 136 14L126 30H10L0 14Z" fill="#ff6d00" stroke="#333"/><rect x="30" y="-14" width="14" height="14" rx="3" fill="#0b6b3a"/><rect x="70" y="-14" width="14" height="14" rx="3" fill="#0b6b3a"/></g>`);
    await moveTo(svgEl.querySelector('#prh'), 420, 380, 1600);
    await say('danru', danru, 'Perahu karet BPBD masuk. Lansia, anak-anak, dan ibu hamil dievakuasi lebih dulu!');
    await moveTo(svgEl.querySelector('#prh'), -200, 380, 1500);
   } else if (['demo', 'demomako', 'ormas'].includes(a.type)) {
    fx(`<g id="brk">${[0, 1, 2, 3, 4, 5].map(i => `<g transform="translate(${420 + i * 56} 290)"><rect x="-22" y="-6" width="44" height="12" fill="#eeeeee" stroke="#333"/><rect x="-22" y="-6" width="10" height="12" fill="#e53935"/><rect x="2" y="-6" width="10" height="12" fill="#e53935"/></g>`).join('')}</g>`);
    await Promise.all(offEls.map((el, i) => moveTo(el, 440 + i * 70, 320, 1000)));
    fx(offEls.map((el, i) => `<rect x="${430 + i * 70}" y="270" width="26" height="40" rx="4" fill="#90a4ae" stroke="#37474f" opacity=".9"/>`).join(''));
    await say('danru', danru, 'Bentuk barisan pengamanan, tanpa kekerasan. Negosiator menemui koordinator aksi, jalur kendaraan dialihkan.');
    await tertib(160);
   } else if (['konser', 'vvip'].includes(a.type)) {
    await tertib(300);
    fx(`<g id="esk" transform="translate(-200 410)"><rect width="110" height="40" rx="8" fill="#212121"/><rect x="40" y="-6" width="12" height="7" fill="#ff2a2a" class="blinkA"/><rect x="56" y="-6" width="12" height="7" fill="#2a5bff" class="blinkB"/><circle cx="22" cy="42" r="8" fill="#111"/><circle cx="90" cy="42" r="8" fill="#111"/></g>`);
    SND.play('siren'); await moveTo(svgEl.querySelector('#esk'), 1100, 410, 2200);
    await say('danru', danru, a.type === 'vvip' ? 'Rombongan tamu sudah lewat dengan aman. Jalur dibuka bertahap.' : 'Arus penonton dan parkir sudah tertata. Pintu keluar dijaga bergantian.');
   }
  }
  // animasi aksi tambahan sesuai jenis pelanggaran
  if (hasVio) {
   const G = dg(a), vEl = svgEl.querySelector('#vio'), X = SPOT.x, Y = SPOT.y;
   const lisan = /Teguran|Peringatan|pernyataan|SP\d/i.test(sank);
   if (G === 'pkl' && lisan) {
    fx(`<g id="grb" transform="translate(${X + 46} ${Y + 6})"><rect x="-28" y="-30" width="56" height="34" rx="4" fill="#c0392b"/><rect x="-30" y="-36" width="60" height="8" rx="3" fill="#f6d365"/><text y="-8" text-anchor="middle" font-size="10" font-weight="800" fill="#fff" font-family="Barlow,sans-serif">DAGANGAN</text><circle cx="-18" cy="8" r="7" fill="#333"/><circle cx="18" cy="8" r="7" fill="#333"/></g>`);
    await say('vio', vName, pick(['Nggih, nggih... saya kemasi sekarang.', 'Ya sudah, saya geser ke dalam pasar.']));
    await Promise.all([moveTo(svgEl.querySelector('#grb'), 1120, Y + 6, 2000), moveTo(vEl, 790, Y + 20, 1800)]);
   } else if (G === 'usaha') {
    fx(`<g id="krs" transform="translate(0 0)">${[0, 1, 2].map(i => `<g transform="translate(${X - 30 + i * 36} ${Y + 40})"><rect x="-10" y="-14" width="20" height="16" rx="2" fill="#8d6e63"/><rect x="-8" y="2" width="3" height="10" fill="#5d4037"/><rect x="5" y="2" width="3" height="10" fill="#5d4037"/></g>`).join('')}<path d="M${X - 50} ${Y - 10}Q${X} ${Y - 60} ${X + 50} ${Y - 10}Z" fill="#e74c3c" opacity=".9"/></g>`);
    await wait(500); await say('danru', danru, 'Mari kita bantu masukkan meja dan kursinya ke dalam, nggih.');
    await moveTo(svgEl.querySelector('#krs'), 0, -140, 1400);
   } else if (G === 'jalanan' || G === 'esk' || G === 'odgj') {
    fx(`<g id="van" transform="translate(-260 390)"><rect width="180" height="66" rx="10" fill="#f5f5f5" stroke="#2e7d32" stroke-width="3"/><rect x="128" y="8" width="44" height="26" rx="4" fill="#90caf9"/><text x="58" y="44" font-size="15" font-weight="800" fill="#2e7d32" font-family="Barlow,sans-serif" text-anchor="middle">DINSOS</text><circle cx="38" cy="66" r="12" fill="#333"/><circle cx="140" cy="66" r="12" fill="#333"/></g>`);
    SND.play('truck'); await moveTo(svgEl.querySelector('#van'), 60, 390, 1300);
    await say('nar', 'Lokasi kejadian', 'Mobil penjangkauan Dinas Sosial tiba. Petugas pendamping turun membawa air minum dan selimut.');
   } else if ((G === 'reklame' || G === 'atribut') && !lisan) {
    fx(`<g id="tgg" transform="translate(${X - 10} ${Y - 120})"><rect x="-3" y="0" width="6" height="150" fill="#bdbdbd"/><rect x="27" y="0" width="6" height="150" fill="#bdbdbd"/>${[0, 1, 2, 3, 4, 5].map(i => `<rect x="0" y="${10 + i * 24}" width="30" height="4" fill="#9e9e9e"/>`).join('')}</g><g id="bnr" transform="translate(${X + 40} ${Y - 110})"><rect width="110" height="40" fill="#ffeb3b" stroke="#333"/><text x="55" y="26" text-anchor="middle" font-size="13" font-weight="800" font-family="Barlow,sans-serif">${G === 'atribut' ? 'BENDERA' : 'SPANDUK'}</text></g>`);
    await moveTo(offEls[1] || offEls[0], X - 6, Y - 40, 800); await wait(400); SND.play('paper');
    await moveTo(svgEl.querySelector('#bnr'), X + 40, Y + 40, 900);
    await say('danru', danru, 'Sudah diturunkan. Dicatat di berita acara dan diangkut ke gudang Mako.');
   } else if (G === 'vandal') {
    fx(`<g id="grf" transform="translate(${X + 30} ${Y - 90})"><rect width="120" height="50" fill="#9c27b0" opacity=".75"/><text x="60" y="32" text-anchor="middle" font-size="18" font-weight="900" fill="#ffeb3b" font-family="Barlow,sans-serif">XYZ CREW</text></g><rect id="cat" x="${X + 30}" y="${Y - 90}" width="0" height="50" fill="#e0d6c2"/>`);
    await say('danru', danru, 'Ayo, kita cat ulang bersama-sama. Ini bagian dari tanggung jawab kalian.');
    const c = svgEl.querySelector('#cat'); for (let w = 0; w <= 120; w += 8) { c.setAttribute('width', w); await wait(60); }
   } else if (G === 'lingkungan') {
    fx(`<g id="tps" transform="translate(${X - 140} ${Y + 60})"><rect x="-22" y="-30" width="44" height="40" rx="4" fill="#2e7d32"/><text y="-4" text-anchor="middle" font-size="10" font-weight="800" fill="#fff" font-family="Barlow,sans-serif">TPS</text></g>${[0, 1, 2].map(i => `<circle class="bag" cx="${X + 20 + i * 26}" cy="${Y + 50 + (i % 2) * 10}" r="11" fill="#424242"/>`).join('')}`);
    await say('danru', danru, 'Sampahnya kita angkut ke TPS sekarang, nggih. Ayo dibantu.');
    for (const b of svgEl.querySelectorAll('.bag')) { b.style.transition = 'all .7s'; b.setAttribute('cx', X - 140); b.setAttribute('cy', Y + 50); await wait(500); b.remove(); }
   } else if (G === 'bising' || G === 'hiburan') {
    fx(`<g id="spk" transform="translate(${X + 70} ${Y - 30})"><rect x="-18" y="-40" width="36" height="60" rx="4" fill="#212121"/><circle r="10" cy="-20" fill="#616161"/><circle r="6" cy="6" fill="#616161"/>${[1, 2, 3].map(i => `<path class="wv" d="M${20 + i * 10} -30Q${30 + i * 14} -10 ${20 + i * 10} 10" stroke="#ffcc00" stroke-width="3" fill="none"/>`).join('')}</g>`);
    await say('danru', danru, G === 'bising' ? 'Volumenya kita kecilkan sekarang, nggih.' : 'Kegiatan kami hentikan sampai izin keramaian terbit.');
    for (const w of [...svgEl.querySelectorAll('.wv')].reverse()) { w.remove(); await wait(350); }
    fx(`<text x="${X + 70}" y="${Y - 80}" text-anchor="middle" font-size="26">🔇</text>`); await wait(500);
   } else if (G === 'miras') {
    fx(`<g id="krt" transform="translate(${X + 60} ${Y + 40})"><rect x="-26" y="-20" width="52" height="30" fill="#8d6e63"/>${[0, 1, 2, 3].map(i => `<rect x="${-20 + i * 11}" y="-40" width="7" height="22" rx="2" fill="${i % 2 ? '#2e7d32' : '#6d4c41'}"/>`).join('')}<text y="4" text-anchor="middle" font-size="9" font-weight="800" fill="#fff" font-family="Barlow,sans-serif">BARANG BUKTI</text></g>`);
    await say('danru', danru, 'Botol-botol ini kami amankan sebagai barang bukti dan didata.');
    await moveTo(svgEl.querySelector('#krt'), 160, 380, 1400);
   } else if (G === 'pelajar') {
    fx(`<g transform="translate(900 200)"><rect x="-40" y="-34" width="80" height="26" rx="4" fill="#1565c0"/><text y="-16" text-anchor="middle" font-size="12" font-weight="800" fill="#fff" font-family="Barlow,sans-serif">SEKOLAH</text></g>`);
    await say('danru', danru, 'Ayo, kami antar kembali ke sekolah. Guru BK sudah kami hubungi.');
    await Promise.all([moveTo(vEl, 880, Y, 1800), moveTo(offEls[0], 840, Y + 10, 1800)]);
   } else if (G === 'bangunan' && /Pembongkaran|Penghentian/.test(sank)) {
    fx(`<g id="bgn" transform="translate(${X + 60} ${Y - 40})"><rect x="-40" y="-50" width="80" height="60" fill="#a1887f"/><path d="M-48 -50L0 -80L48 -50Z" fill="#6d4c41"/></g>`);
    const bg = svgEl.querySelector('#bgn'); for (let i = 0; i < 8; i++) { bg.setAttribute('transform', `translate(${X + 60 + (i % 2 ? 4 : -4)} ${Y - 40})`); await wait(90); }
    if (/Pembongkaran/.test(sank)) { bg.style.transition = 'opacity 1s'; bg.style.opacity = .15; await wait(900); }
   } else if (G === 'hewan' && !lisan) {
    fx(`<g id="kbg" transform="translate(${X + 50} ${Y + 30})"><ellipse rx="16" ry="10" fill="#fafafa" stroke="#555"/><circle cx="15" cy="-6" r="6" fill="#fafafa" stroke="#555"/></g>`);
    await say('danru', danru, 'Hewannya kami bantu kembalikan ke kandang pemilik.');
    await Promise.all([moveTo(svgEl.querySelector('#kbg'), 1120, Y + 30, 1800), moveTo(vEl, 790, Y + 20, 1600)]);
   }
  }
  // hasil
  const r = resolve(a, op, ci, ap); SND.play(r.stars >= 2 ? 'success' : 'fail'); const ic = {ok: '<b style="color:#3ec46d">✔</b>', bad: '<b style="color:#ff6b6b">✖</b>', warn: '<b style="color:#ffcc00">!</b>', info: '<b style="color:#8fd3ff">i</b>'};
  if (hasVio) {
   const harsh = ci > rec || harshAp, soft = ci < rec, isBina = /Pembinaan|rujuk|Penjangkauan/i.test(sank), isAngkut = /angkut|kondisi semula|Pencopotan|Pembongkaran|Penertiban/i.test(sank);
   if (harsh) { emo('vio', 'marah'); await say('vio', vName, pick(['Awas saja! Saya viralkan kelakuan petugas kayak gini!', 'Huh! Wong cilik selalu jadi korban!', 'Langsung main sanksi berat, nggak ada teguran dulu! Saya lapor Ombudsman!', 'Tega banget, Pak. Saya cuma cari sesuap nasi.'])); }
   else if (isBina) { emo('vio', 'terima'); await say('vio', vName, pick(['Matur nuwun, Pak/Bu, sudah peduli sama saya...', 'Terima kasih, saya mau ikut pembinaan biar bisa kerja yang benar.'])); }
   else if (isAngkut) { emo('vio', 'sedih'); await say('vio', vName, pick(['Waduh... nggih Pak. Nanti saya urus ke Mako dengan surat pernyataan.', 'Ya sudah, Pak... saya ambil besok di kantor.'])); }
   else if (soft && a.tier >= 2) { emo('vio', 'kesal'); await say('vio', vName, 'Iya, iya... (bergumam) besok juga balik lagi.'); }
   else { emo('vio', 'menurut'); await say('vio', vName, pick(['Nggih, Pak. Saya janji tidak mengulangi lagi.', 'Baik, Pak. Saya patuhi. Maturnuwun sudah diingatkan.', ...((DOK[dg(a)] || []).map(x => x[1]))])); }
   const wName = pick(['Bu Darmi (warga)', 'Mas Andi (pejalan kaki)', 'Pak RT setempat', 'Mbak Sinta (pembeli)']);
   if (harsh) { emo('wrg', 'marah'); await say('wrg', wName, pick(['Lho, kok kasar banget sih, Pak? Kasihan itu!', 'Saya rekam, Pak. Satpol PP kok begitu caranya.'])); }
   else if (soft && a.tier >= 2) { emo('wrg', 'kesal'); await say('wrg', wName, 'Halah, cuma ditegur lagi. Besok juga balik. Percuma, Pak.'); }
   else if (T.soc || isBina) { emo('wrg', 'peduli'); await say('wrg', wName, pick(DWRG[dg(a)] || ['Syukurlah ditangani baik-baik. Semoga dia bisa dibantu Dinsos.'])); }
   else { emo('wrg', 'apresiasi'); await say('wrg', wName, pick([...(DWRG[dg(a)] || []), 'Wah, cepat tanggap Satpol PP. Mantap, Pak!'])); }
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


/* ---------------- ASISTEN WREKSA, MODE CERITA, FITUR BERTAHAP ---------------- */
let pickMode = 'cerita', pickAsst = 2, pickUnlock = 0;
const LV = () => 1 + Math.floor((S.xp || 0) / 200);
const LOCKS = {skill: [2, 'Kemampuan khusus jabatan'], refr: [2, 'Kegiatan refreshing'], kabid: [2, 'Perintah langsung ke Kabid'], sidang: [2, 'Sidang tipiring di Mako'], opsar: [3, 'Operasi besar (opsar)']};
const locked = k => !S.unlockAll && LV() < LOCKS[k][0];
function lockMsg(k) { const [L, n] = LOCKS[k]; wSay(`🔒 <b>${n}</b> terbuka di <b>Level ${L}</b>. Level Anda sekarang ${LV()}. Naikkan level dengan menyelesaikan aduan dengan baik (XP ${S.xp || 0}/${(L - 1) * 200}).`, {auto: 9000}); SND.play('click'); }
// gelembung Wreksa yang tidak menghentikan permainan
let wTimer = 0;
function wSay(html, o = {}) {
 const g = $('#guide'); clearTimeout(wTimer);
 $('#gtext').innerHTML = `<b style="color:#9a6a00">Wreksa:</b> ${html}<div class="row" style="margin-top:8px;gap:6px;flex-wrap:wrap">${(o.btns || []).map((b, i) => `<button class="btn ${i === 0 ? 'pri' : ''}" data-wb="${i}" style="min-height:34px;padding:4px 12px">${b[0]}</button>`).join('')}<button class="btn" id="gx" style="min-height:34px;padding:4px 12px">${o.btns ? 'Nanti' : 'Oke'}</button></div>`;
 g.classList.add('on'); $('#bHelp') && $('#bHelp').classList.add('hid');
 const close = () => { g.classList.remove('on'); $('#bHelp') && $('#bHelp').classList.remove('hid'); };
 $('#gx').onclick = close;
 (o.btns || []).forEach((b, i) => { $('#gtext').querySelector(`[data-wb="${i}"]`).onclick = () => { close(); b[1](); }; });
 if (o.auto) wTimer = setTimeout(close, o.auto);
}
function tipOnce(k, html, o) { if (!S || !S.asst) return; S.tips = S.tips || {}; if (S.tips[k]) return; S.tips[k] = 1; (S.tipQ = S.tipQ || []).push([html, o || {auto: 14000}]); }
// saran sesuai keadaan permainan saat ini
function adviceNow() {
 const out = [], sh = curShift();
 const ms = storyCur(); if (ms) out.push([`🎯 <b>Misi:</b> ${ms.n}. ${ms.hint}`]);
 const free = S.regu.filter(g => !g.pam && g.sh === sh && ['siaga', 'standby'].includes(g.sts) && !g.cuti);
 const baru = S.adu.filter(a => a.sts === 'baru' && AT[a.type]).map(a => [a, AT[a.type].sla - (S.min - a.t)]).sort((x, y) => x[1] - y[1]);
 if (baru.length) {
  const [a, left] = baru[0], T = AT[a.type];
  out.push([`📍 ${baru.length} aduan menunggu. Paling mendesak: <b>${T.n}</b> di ${esc(aduLoc(a))}${left > 0 ? `, sisa waktu sekitar ${Math.round(left)} menit` : ', sudah lewat batas waktu'}. ${T.g === 'nonwew' ? 'Ini bukan kewenangan Satpol PP: gunakan tombol <b>Orak Kudu Satpol PP</b> untuk meneruskan ke dinas.' : T.wil ? 'Ini masalah antarwarga: bisa diserahkan ke <b>Kelurahan/Satlinmas</b>.' : free.length ? `Regu ${free[0].id} sedang siaga, kirim sekarang.` : 'Semua regu sibuk. Tunggu regu kembali atau tarik regu yang sudah selesai ke Mako.'}`, ['Buka aduan ini', () => dispoModal(a)]]);
 } else out.push(['✅ Tidak ada aduan baru. Kirim regu <b>patroli keliling</b> dari tab Regu agar pelanggaran ringan tertangani sebelum menjadi aduan.']);
 const tired = S.regu.filter(g => !g.pam && g.sh === sh && g.sts !== 'lepas' && g.st < 40);
 if (tired.length) out.push([`😓 Regu ${tired.map(g => g.id).join(', ')} kelelahan (stamina ${Math.round(tired[0].st)}%). Regu lelah bekerja lebih lambat. Beri es teh, makan siang, atau ishoma.`, ['Atur stamina', () => staminaModal(tired[0].id)]]);
 if (S.war < 45) out.push([`📉 Kepercayaan warga ${Math.round(S.war)}%. Tangani aduan tepat waktu, pilih tanggapan <b>empati</b> atau <b>solusi</b>, dan mulai dari sanksi teringan untuk pelanggar baru.`]);
 if ((S.tension || 0) >= 50) out.push([`🔥 Ketegangan tinggi (${Math.round(S.tension)}%). Hindari tindakan kasar; utamakan dialog dan libatkan dinas terkait.`]);
 if (S.wk && !S.wk.done) out.push([`📌 Arahan ${S.wk.by || 'atasan'}: ${esc(S.wk.txt)}${S.wk.nomiss ? '' : ` (progres ${S.wk.prog}/${S.wk.need})`}.`, ['Lihat tab Tugas', () => { tab = 'pimp'; dirty.side = 1; }]]);
 if (S.strike) out.push([`⚠️ Anda sudah mendapat ${S.strike} teguran kinerja. ${DF().strikes - S.strike <= 1 ? 'Satu teguran lagi berarti <b>mutasi</b>.' : ''} Jaga kepercayaan warga di atas ${DF().thr}% saat akhir hari.`]);
 if ((S.perkara || []).length || (S.binaan || []).length || (S.tamuQ || []).length) out.push([`🏢 Ada urusan di Kantor Mako: ${[(S.perkara || []).length && `${S.perkara.length} perkara tipiring`, (S.binaan || []).length && `${S.binaan.length} warga binaan`, (S.tamuQ || []).length && `${S.tamuQ.length} tamu`].filter(Boolean).join(', ')}.`, ['Ke Kantor Mako', () => openOffice()]]);
 if (S.ang < 5e6) out.push(['💰 Anggaran menipis. Kurangi pengeluaran stamina berbayar dan armada besar.']);
 return out.slice(0, 5);
}
function helpModal() {
 const adv = adviceNow(), acts = [];
 const lockList = Object.entries(LOCKS).filter(([k]) => locked(k));
 modal(`<div style="display:flex;gap:12px;align-items:center"><img src="assets/wreksa.png" alt="" style="width:74px"><div><h2 class="cond" style="margin:0">Tanya Wreksa</h2><div class="sm">Asisten pemandu Satpol PP. Permainan dijeda selama Anda membaca.</div></div></div>
 <h3 style="margin:12px 0 6px">Saran untuk saat ini</h3>
 ${adv.map(([t, b]) => { if (b) acts.push(b); return `<div class="card" style="margin-bottom:6px"><div class="sm" style="color:#fff">${t}</div>${b ? `<div class="row"><button class="btn pri" data-adv="${acts.length - 1}">${b[0]}</button></div>` : ''}</div>`; }).join('')}
 ${lockList.length ? `<div class="sm" style="margin:6px 0">🔒 Terbuka nanti: ${lockList.map(([, [L, n]]) => `${n} (Level ${L})`).join(' · ')}. Level Anda: ${LV()}.</div>` : ''}
 <h3 style="margin:12px 0 6px">Panduan</h3>
 <div class="row" style="flex-wrap:wrap;gap:6px"><button class="btn" id="hInd">Arti angka di layar</button><button class="btn" id="hCara">Cara bermain singkat</button><button class="btn" id="hTut">Ulangi tutorial</button></div>
 <div class="row" style="margin-top:10px;flex-wrap:wrap;gap:6px"><span class="sm">Asisten:</span>${[[2, 'Lengkap'], [1, 'Pengingat saja'], [0, 'Mati']].map(([v, n]) => `<button class="chip ${S.asst === v ? 'on' : ''}" data-asv="${v}">${n}</button>`).join('')}</div>
 <div class="tbtn"><button class="btn pri" id="hx">Kembali bertugas</button></div>`, m => {
  m.querySelectorAll('[data-adv]').forEach(b => b.onclick = () => { closeModal(); setTimeout(() => acts[+b.dataset.adv][1](), 50); });
  m.querySelector('#hx').onclick = closeModal;
  m.querySelectorAll('[data-asv]').forEach(b => b.onclick = () => { S.asst = +b.dataset.asv; m.querySelectorAll('[data-asv]').forEach(x => x.classList.toggle('on', x === b)); });
  m.querySelector('#hTut').onclick = () => { closeModal(); guide(1); };
  m.querySelector('#hInd').onclick = () => modal(`<h2 class="cond">Arti angka di layar</h2>
   <div class="card"><b>Ketertiban kota</b><div class="sm">Naik bila pelanggaran ditertibkan. Bila rendah, aduan muncul lebih sering.</div></div>
   <div class="card"><b>Kepercayaan warga</b><div class="sm">Nilai terpenting. Turun bila aduan terlambat, tindakan kasar, atau suap. Di bawah ${DF().thr}% saat akhir hari = teguran kinerja; 0% = game over.</div></div>
   <div class="card"><b>Ketegangan</b><div class="sm">Suasana panas di masyarakat. Naik bila penindakan keras; turunkan dengan dialog dan solusi.</div></div>
   <div class="card"><b>Kepercayaan OPD</b><div class="sm">Seberapa dinas lain mau bekerja sama. Naik bila Anda melibatkan dinas yang berwenang.</div></div>
   <div class="card"><b>Bintang ★</b><div class="sm">Nilai tiap penanganan: ★★★ sempurna, ★★ cukup, ★ salah langkah.</div></div>
   <div class="card"><b>Level</b><div class="sm">Naik setiap 200 XP. Fitur lanjutan terbuka di level tertentu.</div></div>
   <div class="tbtn"><button class="btn pri" id="bk">Kembali</button></div>`, mm => mm.querySelector('#bk').onclick = helpModal);
  m.querySelector('#hCara').onclick = () => modal(`<h2 class="cond">Cara bermain singkat</h2>
   <div class="card"><b>1. Terima aduan</b><div class="sm">Pin di peta dan kartu di tab Aduan adalah laporan warga. Ketuk untuk membuka.</div></div>
   <div class="card"><b>2. Disposisi</b><div class="sm">Pilih regu yang sedang bertugas, jumlah personil, armada, dan dinas terkait. Aduan di luar kewenangan diteruskan dengan tombol <i>Orak Kudu Satpol PP</i>.</div></div>
   <div class="card"><b>3. Tindak di lapangan</b><div class="sm">Saat regu tiba, pilih tanggapan dan sanksi. Ikuti tahapan Perda 5/2025: mulai dari teguran untuk pelanggar baru, naik bertahap bila mengulang.</div></div>
   <div class="card"><b>4. Rawat pasukan</b><div class="sm">Pantau stamina regu di tab Regu. Regu berganti tiap shift (07.00, 15.00, 23.00).</div></div>
   <div class="card"><b>5. Kantor Mako</b><div class="sm">Tombol kuning <i>Kantor Mako</i>: temui tamu, PPNS, ruang pembinaan, dan pimpinan.</div></div>
   <div class="tbtn"><button class="btn pri" id="bk">Kembali</button></div>`, mm => mm.querySelector('#bk').onclick = helpModal);
 });
}
// pengingat otomatis (dipanggil tiap jam permainan)
function asstHourly() {
 if (!S.asst || modalOpen) return; S.tipCd = S.tipCd || {};
 const due = k => !(S.tipCd[k] > S.min), set = k => S.tipCd[k] = S.min + 240;
 const late = S.adu.find(a => a.sts === 'baru' && AT[a.type] && AT[a.type].sla - (S.min - a.t) < 45 && AT[a.type].sla - (S.min - a.t) > 0);
 if (late && due('sla')) { set('sla'); return wSay(`Aduan <b>${AT[late.type].n}</b> di ${esc(aduLoc(late))} hampir melewati batas waktu. Aduan terlambat menurunkan kepercayaan warga.`, {btns: [['Buka aduan', () => dispoModal(late)]], auto: 12000}); }
 const t = S.regu.find(g => !g.pam && g.sh === curShift() && g.sts !== 'lepas' && g.st < 30);
 if (t && due('lelah')) { set('lelah'); return wSay(`Regu ${t.id} sangat lelah (stamina ${Math.round(t.st)}%). Beri istirahat atau konsumsi supaya kinerjanya pulih.`, {btns: [['Atur stamina', () => staminaModal(t.id)]], auto: 12000}); }
 if (S.war < 40 && due('war')) { set('war'); return wSay(`Kepercayaan warga tinggal ${Math.round(S.war)}%. Prioritaskan aduan yang menunggu dan pilih tanggapan humanis.`, {auto: 12000}); }
 if (S.strike && due('strike')) { set('strike'); S.tipCd.strike = S.min + 1440; return wSay(`Hati-hati, Anda punya ${S.strike} teguran kinerja dari ${atasanOf()}. Ketuk tombol <b>?</b> kapan saja untuk saran.`, {auto: 12000}); }
}
/* ---- Mode Cerita: Hari Pertama ---- */
const STORY = [
 {n: 'Kirim regu ke aduan pertama', hint: 'Ketuk pin di peta atau kartu di tab Aduan, pilih regu, lalu tekan Kirim.', ok: () => S.ops.some(o => o.kind === 'aduan') || S.st.cases >= 1},
 {n: 'Tuntaskan aduan di lokasi', hint: 'Tunggu regu tiba, lalu pilih tanggapan dan sanksi yang sesuai tahapan Perda.', ok: () => S.st.cases >= 1},
 {n: 'Raih penanganan ★★★', hint: 'Libatkan dinas yang tepat, pilih sanksi sesuai riwayat pelanggar, dan tanggapi dengan empati atau solusi.', ok: () => ((S.st.sd || [])[2] || 0) >= 1},
 {n: 'Kunjungi Kantor Mako', hint: 'Tekan tombol kuning "Kantor Mako" di atas, lalu sapa salah satu pegawai.', ok: () => S.st.mako},
 {n: 'Selesaikan 5 aduan', hint: 'Pakai beberapa regu sekaligus. Aduan di luar kewenangan bisa diteruskan ke dinas.', ok: () => S.st.cases >= 5},
 {n: 'Tutup shift pagi dengan kepercayaan warga minimal 50%', hint: 'Bertahan sampai pukul 15.00 dan jaga kepercayaan warga.', ok: () => (S.day > 1 || hour() >= 15) && S.war >= 50}
];
const storyCur = () => S && S.story && !S.story.done ? STORY[S.story.i] : null;
const calmMode = () => !!(S && S.story && !S.story.done);
function storyTick() {
 const ms = storyCur(); if (!ms) return;
 if (ms.ok()) {
  S.story.i++; S.xp += 40; SND.play('achieve');
  if (S.story.i >= STORY.length) return storyDone();
  toast('Misi selesai', ms.n); const nx = STORY[S.story.i];
  wSay(`Bagus! Misi <b>${ms.n}</b> selesai. Misi berikutnya: <b>${nx.n}</b>. ${nx.hint}`, {auto: 15000});
 }
}
function storyDone() {
 S.story.done = 1; S.st.diklat = 1; checkAch();
 modal(`<div style="text-align:center"><img src="assets/wreksa.png" alt="" style="width:90px"><h2 class="cond">Hari Pertama Selesai!</h2>
 <div class="sm" style="color:#fff">Selamat, ${esc(S.name)}. Anda sudah menguasai dasar tugas Satpol PP: menerima aduan, disposisi regu, menindak sesuai Perda, dan berkoordinasi di Mako.</div>
 <div class="card" style="margin-top:10px;text-align:left"><b>Mulai sekarang</b><div class="sm">Permainan berlanjut tanpa akhir. Muncul kejadian tak terduga (dilema, personil sakit, arahan atasan), dan teguran kinerja mulai berlaku. Fitur lanjutan terbuka saat level naik.</div></div>
 <div class="tbtn"><button class="btn pri" id="ok">Lanjut bertugas</button></div></div>`, m => m.querySelector('#ok').onclick = closeModal);
}
function drawMisi() {
 const el = $('#misi'); if (!el) return; const ms = storyCur();
 const h = ms ? `<b>🎯 Misi ${S.story.i + 1}/${STORY.length}:</b> ${ms.n}` : '';
 if (el.dataset.h !== h) { el.dataset.h = h; el.innerHTML = h; el.style.display = h ? 'block' : 'none'; }
}
function asstTick() {
 if (!S || S.over || !$('#game').classList.contains('on')) return;
 storyTick(); drawMisi();
 const lv = LV(); if (lv > (S.lvSeen || 1)) { const nb = Object.values(LOCKS).filter(([L]) => L > (S.lvSeen || 1) && L <= lv).map(x => x[1]); S.lvSeen = lv; if (!S.unlockAll && nb.length) (S.tipQ = S.tipQ || []).push([`🎉 Naik ke <b>Level ${lv}</b>! Fitur baru terbuka: <b>${nb.join(', ')}</b>.`, {auto: 14000}]); }
 if (S.tipQ && S.tipQ.length && !modalOpen && !$('#guide').classList.contains('on')) { const [t, o] = S.tipQ.shift(); wSay(t, o); }
}
setInterval(asstTick, 1000);

/* ---------------- KEMAMPUAN KHUSUS JABATAN ---------------- */
const lmsNeed = () => (S.tension || 10) >= 45 || S.adu.filter(a => a.sts === 'baru').length >= 6 || S.adu.filter(a => a.sts === 'baru' && (AT[a.type].wil || AT[a.type].g === 'linmas')).length >= 2 || S.war < 45;
// Satlinmas menuntaskan aduan sesuai kewenangannya (antarwarga, ronda, bantuan bencana)
function lmsAuto(force) {
 const aktif = S.linmasKota > S.min || S.satlinmas > S.min || force; if (!aktif) return 0;
 let n = 0;
 for (const a of S.adu.filter(x => x.sts === 'baru' && !x.out && x.kel >= 0)) {
  const T = AT[a.type]; if (!(T.wil || T.g === 'linmas')) continue;
  if (!force && Math.random() > (S.linmasKota > S.min ? .8 : .45) * (S.role === 'linmas' ? 1.25 : 1)) continue;
  a.sts = 'selesai'; n++; S.war = clamp(S.war + (T.wil ? 1.2 : 1.8), 0, 100); S.tib = clamp(S.tib + .8, 0, 100); opdAdj('kelurahan', S.role === 'linmas' ? 1.5 : .8); S.st.lmsAuto = (S.st.lmsAuto || 0) + 1; S.st.cases++; S.td.cases++;
  logm(`Satlinmas Kel. ${esc(M.kel[a.kel].n)} menuntaskan: ${T.n.toLowerCase()}`);
 }
 if (n) { toast('Satlinmas bergerak', `${n} aduan di wilayah ditangani Satlinmas kelurahan.`); dirty.side = dirty.hud = 1; }
 return n;
}
const SKILL = {
 kasat: {n: 'Kerahkan Linmas se-Kota', d: 'Mengerahkan Satlinmas seluruh kelurahan (40 personil tambahan selama 12 jam). Wajib izin Wali Kota.', cd: 2},
 pgtt: {n: 'Manajemen Personil', d: 'Atur personil: tambah cadangan ke regu, atau perintahkan lembur regu yang lepas dinas.', cd: 0},
 ppud: {n: 'Operasi Yustisi', d: 'Sidang di tempat bersama Pengadilan Negeri & Kejaksaan: menindak sekaligus semua pelanggaran Perda di satu kecamatan.', cd: 2},
 linmas: {n: 'Koordinasi Satlinmas Kelurahan', d: 'Mengaktifkan Satlinmas di seluruh kelurahan selama 12 jam: kejadian darurat ditangani di tempat & risiko aset tak dijaga berkurang.', cd: 1}
};
function skillReady(k) { const c = SKILL[k].cd; return !c || (S.skillDay || {})[k] === undefined || S.day - S.skillDay[k] >= c; }
function useSkill(k) { S.skillDay = S.skillDay || {}; S.skillDay[k] = S.day; }
function skillModal() { if (locked('skill')) return lockMsg('skill');
 const k = S.role, K = SKILL[k]; if (!K) return;
 const ready = skillReady(k);
 if (k === 'kasat') {
  const need = lmsNeed();
  modal(`<div class="sm">KEMAMPUAN KHUSUS · KASATPOL PP</div><h2>${K.n}</h2><p>${K.d}</p><p class="sm">Satlinmas yang dikerahkan otomatis menuntaskan aduan di wilayahnya sesuai kewenangan Linmas: masalah antarwarga, ronda, dan bantuan saat bencana (pohon tumbang, banjir, kebakaran). Penegakan Perda tetap oleh Satpol PP.</p><div class="note">Penilaian situasi saat ini: ketegangan kota ${Math.round(S.tension || 10)}% · aduan menunggu ${S.adu.filter(a => a.sts === 'baru').length} · kejadian darurat/antarwarga ${S.adu.filter(a => a.sts === 'baru' && (AT[a.type].wil || AT[a.type].g === 'linmas')).length} · kepercayaan warga ${Math.round(S.war)}%<br><b>${need ? 'Situasi memerlukan pengerahan.' : 'Situasi relatif kondusif: Wali Kota kemungkinan menolak.'}</b></div>${S.linmasKota > S.min ? `<div class="note">Linmas se-kota sedang dikerahkan sampai ${tstr(S.linmasKota)}.</div>` : ''}
  <div class="tbtn"><button class="btn pri" id="go" ${ready && !(S.linmasKota > S.min) ? '' : 'disabled'}>Ajukan izin ke Wali Kota</button><button class="btn" id="no">Tutup</button></div>${ready ? '' : '<div class="sm">Bisa digunakan lagi 2 hari setelah pengerahan terakhir.</div>'}`, m => {
   m.querySelector('#no').onclick = closeModal;
   const g = m.querySelector('#go'); if (g) g.onclick = () => {
    const ok = lmsNeed(); if (ok) useSkill(k);
    if (ok) { S.st.lmsKota = (S.st.lmsKota || 0) + 1; S.linmasKota = S.min + 720; S.regu = S.regu.filter(x => x.id !== 'LMS'); S.regu.push({id: 'LMS', sh: curShift(), danru: 'Koordinator Satlinmas Kota', n: 40, st: 100, sts: 'siaga', op: null, tmp: 1, b: {skin: '#c98d5e', cap: 'pet', uni: 'pdl', pips: 0}}); S.ang -= 2000000; SND.play('achieve'); logm('Wali Kota memberi izin: Linmas se-kota dikerahkan (40 personil, 12 jam)'); }
    else logm('Izin pengerahan Linmas se-kota ditolak Wali Kota');
    $('#mod').innerHTML = ok ? `<h2>Izin diberikan</h2><div class="note">Wali Kota mengizinkan pengerahan <b>Satlinmas se-Kota Surakarta</b>. Regu <b>LMS</b> (40 personil) siaga di Mako sampai ${tstr(S.linmasKota)}. Biaya konsumsi & transport ${rp(2000000)}.</div><div class="tbtn"><button class="btn pri" id="ok">Siap</button></div>` : `<h2>Izin belum diberikan</h2><div class="note">Wali Kota menilai situasi kondusif dan belum mendesak. Pengerahan Linmas se-kota diutamakan untuk kondisi darurat atau ketegangan tinggi.</div><div class="tbtn"><button class="btn" id="ok">Mengerti</button></div>`;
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
  modal(`<div class="sm">KEMAMPUAN KHUSUS · KABID LINMAS</div><h2>${K.n}</h2><p>${K.d}</p><p class="sm">Peta memuat 54 kelurahan (termasuk hasil pemekaran Kadipiro → Kadipiro, Banjarsari, Joglo dan Semanggi → Semanggi, Mojo).</p>${S.satlinmas > S.min ? `<div class="note">Satlinmas aktif sampai ${tstr(S.satlinmas)}.</div>` : ''}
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
async function talkPPNS() { const D = ODLG; S.perkara = S.perkara || [];
 if (S.perkara.length) {
  const jam = hour() >= 8 && hour() < 15, sudah = S.sidangDay === S.day;
  const c = await D.choose('harjo', 'Pak Harjo (PPNS)', `Ada ${S.perkara.length} perkara tipiring dalam antrean. ${sudah ? 'Pengadilan Negeri sudah bersidang di Mako hari ini.' : jam ? 'Kita bisa mengundang hakim Pengadilan Negeri untuk sidang di tempat (di Mako).' : 'Sidang hanya bisa digelar pada jam kerja PN, 08.00–15.00.'}`, [sudah || !jam ? 'Lihat antrean perkara' : 'Undang PN, gelar sidang tipiring di Mako', 'Nanti dulu']);
  if (c === 0 && !sudah && jam && locked('sidang')) { await D.say('harjo', 'Pak Harjo (PPNS)', `Sidang di Mako perlu pengalaman lebih. Fitur ini terbuka di Level ${LOCKS.sidang[0]}. Untuk sementara berkas tetap dalam antrean.`); return; }
  if (c === 0 && !sudah && jam) return sidangMako(D);
  if (c === 0) { await D.say('harjo', 'Pak Harjo (PPNS)', S.perkara.slice(0, 5).map((p, i) => `${i + 1}. ${p.who} · ${AT[p.type].n.toLowerCase()} (Kel. ${p.kel})`).join(' | ')); }
  return;
 }
 const n = S.st.ppns || 0;
 await D.say('harjo', 'Pak Harjo (PPNS)', 'Pelanggar yang tidak melaksanakan sanksi administratif bisa dikenai pidana denda sesuai Pasal 61 Perda 5/2025, lewat sidang tindak pidana ringan.');
 if ((S.berkas || 0) > 0) { const c = await D.choose('harjo', 'Pak Harjo (PPNS)', `Ada ${S.berkas} berkas siap dilimpahkan ke pengadilan.`, ['Proses berkas ke sidang tipiring', 'Nanti dulu']); if (c === 0) { S.tib = clamp(S.tib + S.berkas * 1.5, 0, 100); S.xp += 20 * S.berkas; await D.say('harjo', 'Pak Harjo (PPNS)', `${S.berkas} berkas dilimpahkan. Efek jera meningkatkan ketertiban.`); S.berkas = 0; } } }
async function sidangMako(D) {
 S.sidangDay = S.day; const list = S.perkara.splice(0, 5); let ok = 0;
 await D.say('harjo', 'Pak Harjo (PPNS)', `Hakim tunggal dan panitera Pengadilan Negeri Surakarta tiba di Mako. Sidang tindak pidana ringan dibuka untuk ${list.length} perkara.`);
 for (const p of list) {
  const T = AT[p.type], alot = (p.tier || 0) >= 3;
  await D.say('harjo', 'Hakim PN (fiktif)', `Perkara atas nama ${p.who}: ${T.n.toLowerCase()} di Kel. ${p.kel}, melanggar ${p.ps} Perda Kota Surakarta 5/2025 dan tidak melaksanakan sanksi administratif.`);
  await D.say('harjo', p.who, alot ? pick(['Saya keberatan, Yang Mulia! Yang lain juga melakukan hal yang sama.', 'Saya tidak terima, saya cuma cari makan!']) : pick(['Saya mengaku salah, Yang Mulia. Saya menyesal.', 'Saya khilaf, Yang Mulia. Saya janji tidak mengulangi.']));
  const t = await D.choose('harjo', 'Tuntutan PPNS', 'Tuntutan yang Anda ajukan kepada hakim:', ['Denda ringan, terdakwa kooperatif & baru pertama', 'Denda sedang sesuai ketentuan Pasal 61', 'Denda maksimal Rp10 juta']);
  const fit = alot ? 1 : 0; const good = Math.abs(t - fit) <= (t === 2 && !alot ? 0 : 1) && !(t === 2 && !alot);
  const denda = [250000, 1000000, 10000000][t];
  await D.say('harjo', 'Hakim PN (fiktif)', `Menimbang fakta persidangan, terdakwa dijatuhi pidana denda ${rp(alot && t === 0 ? 500000 : denda)}${t === 2 && !alot ? '. Tuntutan maksimal untuk terdakwa yang kooperatif dinilai berlebihan.' : '.'} Denda disetor ke kas daerah.`);
  if (good) ok++; S.tib = clamp(S.tib + 1.5, 0, 100); S.war = clamp(S.war + (good ? 1 : -1), 0, 100);
 }
 S.berkas = Math.max(0, (S.berkas || 0) - list.length); S.st.ppns = (S.st.ppns || 0) + list.length; S.st.sidang = (S.st.sidang || 0) + 1; S.xp += 25 * list.length;
 await D.say('harjo', 'Pak Harjo (PPNS)', `Sidang ditutup. ${list.length} perkara diputus, ${ok} tuntutan dinilai proporsional. Efek jera meningkatkan ketertiban.`);
 logm(`Sidang tipiring di Mako: ${list.length} perkara diputus PN`); checkAch(); dirty.side = dirty.hud = 1;
}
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
function officeDraw(full) {
 if (!$('#office').classList.contains('on')) return;
 OF.npcs = npcList();
 const svgO = $('#osvg');
 if (full || !OF.built || !svgO.querySelector('#ost')) { svgO.innerHTML = `<g id="ost">${officeStatic()}</g><g id="onpc"></g><g id="ome" style="transition:transform .11s linear"></g><g id="onear"></g>`; OF.built = 1; OF.npcH = ''; OF.meB = 0; }
 let np = '';
 for (const n of OF.npcs) {
  const cx = n.x * OT + OT / 2, cy = n.y * OT + OT / 2;
  if (n.look) np += `<g class="npc" data-n="${n.id}" transform="translate(${cx} ${cy - 6}) scale(.95)" style="cursor:pointer"><circle cy="-14" r="34" fill="#000" opacity="0"/>${chibi(n.look)}</g>`;
  else np += `<g class="npc" data-n="${n.id}" style="cursor:pointer"><circle cx="${cx}" cy="${cy}" r="30" fill="#ffcc00" opacity=".18"/><circle cx="${cx}" cy="${cy}" r="16" fill="#ffcc00" opacity=".35"/><circle cx="${cx}" cy="${cy}" r="6" fill="#ffcc00"/></g>`;
  if (n.id.startsWith('tamu')) np += `<text x="${cx}" y="${cy - 44}" font-size="16" text-anchor="middle">❗</text>`;
 }
 if (np !== OF.npcH) { svgO.querySelector('#onpc').innerHTML = np; OF.npcH = np; }
 const meG = svgO.querySelector('#ome');
 if (!OF.meB) { const me = ROLES.find(r => r.k === S.role).b; meG.innerHTML = `${chibi({uni: '#7a745c', cap: me.cap, hij: me.hijab, skin: me.skin, off: 1, pti: me.uni === 'pti'})}<polygon points="-6,-58 6,-58 0,-50" fill="#ffcc00"/>`; OF.meB = 1; }
 meG.setAttribute('transform', `translate(${OF.px * OT + OT / 2} ${OF.py * OT + OT / 2 - 6})`);
 const near = OF.npcs.filter(n => Math.abs(n.x - OF.px) + Math.abs(n.y - OF.py) <= 1);
 let s = '';
 for (const n of near) s += `<g transform="translate(${n.x * OT + OT / 2} ${n.y * OT - 36})"><rect x="-70" y="-14" width="140" height="22" rx="6" fill="#16193f" opacity=".92"/><text y="2" font-size="11" text-anchor="middle" fill="#ffcc00" font-family="Barlow,sans-serif" font-weight="700">${esc(n.n.split(' · ')[0])} · ${TOUCH ? 'ketuk' : 'tekan E'}</text></g>`;
 svgO.querySelector('#onear').innerHTML = s;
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
function walkPath(p, then) { OF.path = p || []; const go = () => { if (!OF.path.length) { then && then(); return; } const [x, y] = OF.path.shift(); if (!stepTo(x, y)) { OF.path = []; return; } setTimeout(go, TOUCH ? 95 : 110); }; go(); }
async function interact(n) { if (OF.busy || !n) return; OF.busy = true; try { await n.act(); } catch (e) {} OF.busy = false; $('#odlg').style.display = 'none'; dirty.hud = dirty.side = 1; officeDraw(true); }
function openOffice() { S.st.mako = 1; tipOnce('mako', 'Ini <b>Kantor Mako</b>. Ketuk ruangan atau pegawai untuk berjalan ke sana dan berbicara. Tanda ❗ berarti ada tamu yang menunggu. Tekan <b>Kembali ke peta</b> bila selesai.');
 if (!S) return; OF.prev = S.spd || 1; S.spd = 0; OF.px = 11; OF.py = 13;
 $('#office').classList.add('on'); OF.built = 0; officeDraw(true);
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
function migrate(x) { if (x.mapK !== 54) { x.adu = []; (x.ops || []).forEach(o => { if (o.kel !== undefined) o.kel = Math.min(o.kel, 53); if (o.wp !== undefined) o.wp = 0; }); x.mapK = 54; } (x.regu || []).forEach(g => { if (g.pam) g.n = PAM_N; }); x.opd = Object.assign(OPD_DEF(), x.opd || {}); if (x.asst === undefined) x.asst = 2; if (!x.lvSeen) x.lvSeen = 1 + Math.floor((x.xp || 0) / 200); if (x.unlockAll === undefined) x.unlockAll = 1; if (x.autoRingan === undefined) x.autoRingan = true; x.v = 4; return x; }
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
document.querySelectorAll('[data-df]').forEach(b => b.onclick = () => { pickDiff = +b.dataset.df; document.querySelectorAll('[data-df]').forEach(x => x.classList.toggle('on', x === b)); });
$('#bStart').onclick = () => { SND.init(); SND.play('achieve'); newGame(role, ($('#pname').value.trim() || randName()).slice(0, 28)); S.asst = pickAsst; S.unlockAll = pickUnlock; S.lvSeen = 1; S.story = pickMode === 'cerita' ? {i: 0} : null; if (S.story) { spawn('pkl'); (S.tipQ = S.tipQ || []).push([`Selamat datang di <b>Mode Cerita: Hari Pertama</b>. Ikuti misi di bagian atas panel. Misi pertama: <b>${STORY[0].n}</b>. ${STORY[0].hint} Bingung? Ketuk tombol <b>?</b> di pojok layar.`, {auto: 20000}]); } startGame(); guide(1); };
$('#bBack').onclick = () => show('title');
document.querySelectorAll('[data-md]').forEach(b => b.onclick = () => { pickMode = b.dataset.md; document.querySelectorAll('[data-md]').forEach(x => x.classList.toggle('on', x === b)); });
document.querySelectorAll('[data-as]').forEach(b => b.onclick = () => { pickAsst = +b.dataset.as; document.querySelectorAll('[data-as]').forEach(x => x.classList.toggle('on', x === b)); });
$('#cUnlock').onchange = e => pickUnlock = e.target.checked ? 1 : 0;
$('#bHelp').onclick = () => { if (S && !S.over && !modalOpen) helpModal(); };
function startGame() { show('game'); drawMap(); dirty.hud = dirty.side = dirty.feed = 1; }
fetch('map.json').then(r => r.json()).then(m => {
 M = m; M.kel.forEach(k => KN[k.n] = k.id); buildGraph();
 $('#bNew').disabled = false; $('#bNew').textContent = 'Mulai baru';
}).catch(() => { $('#bNew').textContent = 'Peta gagal dimuat'; });
requestAnimationFrame(loop);
window.__game = {get S() { return S; }, AT, sakitEvent, refreshing, stamina, closeModal, dilema, strike, wkNew, wkFinish, loanNew, loanModal, opsarPlan, opsarStart, opsarHeat, opsarUsulNPC, kabidOrder, orakModal, wilModal, dispoModal, fieldModal, recall, punglIEvent, sidangModal, staminaModal, stamina, addEtik, checkAch, ACH, step, spawn, sendPam, sendKeliling, dispatch, opdModal, spawnRapat, get M() { return M; }, dbg: () => ({modalOpen, regu: S.regu.map(g => g.id + ':' + g.sts), guard: S.guard})};
}
