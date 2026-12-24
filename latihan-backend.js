/* Do it - Mode latihan: penyekat + server palsu. Berjalan HANYA di bingkai latihan (sandbox tanpa asal). */
(function () {
  var B = window.__LAT || {user: 'Mukijo', offset: 0, snap: null};
  /* 1. tanggal simulasi */
  var Real = Date, off = (B.offset || 0) * 864e5;
  if (off) {
    var FD = function Date() { if (!new.target) return new Real(Real.now() + off).toString(); var a = arguments.length ? [].slice.call(arguments) : [Real.now() + off]; return Reflect.construct(Real, a, new.target); };
    FD.prototype = Real.prototype; FD.now = function () { return Real.now() + off; }; FD.UTC = Real.UTC; FD.parse = Real.parse; window.Date = FD;
  }
  /* 2. penyimpanan hanya di memori */
  function mem() {
    var m = {}, o = {getItem: function (k) { return Object.prototype.hasOwnProperty.call(m, k) ? m[k] : null; }, setItem: function (k, v) { m[k] = String(v); }, removeItem: function (k) { delete m[k]; }, clear: function () { m = {}; }, key: function (i) { return Object.keys(m)[i] || null; }};
    Object.defineProperty(o, 'length', {get: function () { return Object.keys(m).length; }});
    return o;
  }
  var LS = mem(), SS = mem();
  function def(o, k, v) { try { Object.defineProperty(o, k, {configurable: true, value: v}); } catch (e) {} }
  def(window, 'localStorage', LS); def(window, 'sessionStorage', SS); def(window, 'indexedDB', undefined); def(window, 'caches', undefined);
  def(navigator, 'serviceWorker', {register: function () { return Promise.resolve(); }, addEventListener: function () {}, ready: new Promise(function () {}), getRegistration: function () { return Promise.resolve(); }});
  def(navigator, 'sendBeacon', function () { return false; });
  var FAKE_URL = 'https://latihan.invalid/exec';
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  var now = new Date(), seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function pick(a) { return a[Math.floor(rnd() * a.length)]; }
  function dayAgo(n, h, m) { var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - n, h, m); return ymd(d) + 'T' + pad(h) + ':' + pad(m); }

  var akun = [
    ['1101', 'Tunai', 'Aset', 'Cash'], ['1102', 'Tunai Manjiro', 'Aset', 'Cash'],
    ['1201', 'BCA', 'Aset', 'Bank'], ['1202', 'Jago', 'Aset', 'Bank'], ['1203', 'BRI Tabungan', 'Aset', 'Bank'], ['1204', 'Mandiri', 'Aset', 'Bank'], ['1205', 'SeaBank', 'Aset', 'Bank'],
    ['1301', 'GoPay', 'Aset', 'E-Wallet'], ['1302', 'ShopeePay', 'Aset', 'E-Wallet'], ['1303', 'Dana', 'Aset', 'E-Wallet'], ['1304', 'OVO', 'Aset', 'E-Wallet'],
    ['1501', 'Reksa Dana Bibit', 'Aset', 'Investasi'], ['1502', 'Emas Pegadaian', 'Aset', 'Investasi'],
    ['1401', 'Piutang Pendek', 'Aset', 'Piutang'], ['1402', 'Piutang Menengah', 'Aset', 'Piutang'], ['1403', 'Piutang Panjang', 'Aset', 'Piutang'],
    ['2101', 'Utang Pendek', 'Liabilitas', 'Utang & cicilan'], ['2102', 'Utang Menengah', 'Liabilitas', 'Utang & cicilan'], ['2103', 'Utang Panjang', 'Liabilitas', 'Utang & cicilan'],
    ['3101', 'Saldo Awal', 'Ekuitas', 'Ekuitas'],
    ['4101', 'Gaji Pokok', 'Pendapatan', 'Pekerjaan'], ['4102', 'Tunjangan', 'Pendapatan', 'Pekerjaan'], ['4103', 'Bonus dan THR', 'Pendapatan', 'Pekerjaan'],
    ['4201', 'Usaha Sampingan', 'Pendapatan', 'Usaha'], ['4202', 'Jual Barang', 'Pendapatan', 'Usaha'],
    ['4301', 'Bunga Bank', 'Pendapatan', 'Lainnya'], ['4302', 'Hadiah', 'Pendapatan', 'Lainnya'],
    ['5101', 'Makan Siang', 'Beban', 'Makanan'], ['5102', 'Sarapan', 'Beban', 'Makanan'], ['5103', 'Makan Malam', 'Beban', 'Makanan'], ['5104', 'Kopi dan Minuman', 'Beban', 'Makanan'], ['5105', 'Jajan', 'Beban', 'Makanan'], ['5106', 'Belanja Dapur', 'Beban', 'Makanan'],
    ['5201', 'Bensin', 'Beban', 'Transportasi'], ['5202', 'Parkir dan Tol', 'Beban', 'Transportasi'], ['5203', 'Ojek Online', 'Beban', 'Transportasi'], ['5204', 'Servis Kendaraan', 'Beban', 'Transportasi'],
    ['5301', 'Listrik', 'Beban', 'Tagihan'], ['5302', 'Internet dan Pulsa', 'Beban', 'Tagihan'], ['5303', 'Air', 'Beban', 'Tagihan'], ['5304', 'Cicilan', 'Beban', 'Tagihan'],
    ['5401', 'Kebutuhan Rumah', 'Beban', 'Rumah Tangga'], ['5402', 'Perabot', 'Beban', 'Rumah Tangga'],
    ['5501', 'Obat dan Vitamin', 'Beban', 'Kesehatan'], ['5502', 'Dokter dan Klinik', 'Beban', 'Kesehatan'],
    ['5601', 'Buku dan Kursus', 'Beban', 'Pendidikan'],
    ['5701', 'Langganan', 'Beban', 'Hiburan'], ['5702', 'Jalan-jalan', 'Beban', 'Hiburan'],
    ['5801', 'Zakat dan Sedekah', 'Beban', 'Sosial'], ['5802', 'Hadiah dan Kondangan', 'Beban', 'Sosial'],
    ['5901', 'Biaya Transfer', 'Beban', 'Biaya Transfer']
  ].map(function (a) { return {Kode: a[0], Nama: a[1], Tipe: a[2], Kelompok: a[3], Aktif: true}; });
  var dompet = [
    ['Tunai', '1101', 'Mukijo'], ['BCA 2210', '1201', 'Mukijo'], ['Jago 8841', '1202', 'Mukijo'], ['BRI Tabungan 3307', '1203', 'Mukijo'], ['GoPay', '1301', 'Mukijo'], ['ShopeePay', '1302', 'Mukijo'], ['Reksa Dana Bibit', '1501', 'Mukijo'],
    ['Tunai Manjiro', '1102', 'Manjiro'], ['Mandiri 6615', '1204', 'Manjiro'], ['SeaBank 9072', '1205', 'Manjiro'], ['Dana', '1303', 'Manjiro'], ['OVO', '1304', 'Manjiro'], ['Emas Pegadaian', '1502', 'Manjiro']
  ].map(function (d) { return {Nama: d[0], KodeAkun: d[1], Pemilik: d[2], Aktif: true}; });
  var katByKode = {};
  var kategori = akun.filter(function (a) { return a.Tipe === 'Pendapatan' || a.Tipe === 'Beban'; }).map(function (a) {
    katByKode[a.Kode] = a;
    return {KodeAkun: a.Kode, Kategori: a.Kelompok, SubKategori: a.Nama, Jenis: a.Tipe === 'Pendapatan' ? 'Income' : 'Expense', Aktif: true};
  });
  var pihak = [{Nama: 'Rani', Aktif: true}, {Nama: 'Budi', Aktif: true}, {Nama: 'Mas Dimas', Aktif: true}, {Nama: 'Ibu', Aktif: true}, {Nama: 'Adik Sari', Aktif: true}, {Nama: 'Koperasi Kantor', Aktif: true}, {Nama: 'Pak RT', Aktif: true}];
  var master = {akun: akun, dompet: dompet, kategori: kategori, pihak: pihak, pengguna: ['Mukijo', 'Manjiro'],
    pengaturan: {AkunUtangPendek: '2101', AkunUtangMenengah: '2102', AkunUtangPanjang: '2103', AkunPiutangPendek: '1401', AkunPiutangMenengah: '1402', AkunPiutangPanjang: '1403', AkunSaldoAwal: '3101', AkunBiayaTransfer: '5901'}};

  var tx = [], rev = 0;
  function add(o) {
    rev++; var t = {ID: 'T' + String(1000 + rev), Waktu: '', Jenis: 'Expense', SubJenis: '', Dompet: '', DompetTujuan: '', KodeAkun: '', Kategori: '', SubKategori: '', Pihak: '', Jumlah: 0,
      BiayaAdmin: '', JatuhTempo: '', Jangka: '', Toko: '', Lokasi: '', Barang: '', Tag: '', Agenda: '', Catatan: '', DicatatOleh: 'Mukijo', PemilikDompet: '', Status: 'Aktif', Referensi: '',
      Mengoreksi: '', DibatalkanOleh: '', DibatalkanPada: '', DibuatPada: '', Rev: rev};
    for (var k in o) t[k] = o[k];
    if (t.KodeAkun && katByKode[t.KodeAkun]) { t.Kategori = katByKode[t.KodeAkun].Kelompok; t.SubKategori = katByKode[t.KodeAkun].Nama; }
    var d = dompet.filter(function (x) { return x.Nama === t.Dompet; })[0]; if (d) t.PemilikDompet = d.Pemilik;
    tx.push(t); return t;
  }
  var saldoAwal = {'Tunai': 4500000, 'BCA 2210': 12500000, 'Jago 8841': 3200000, 'BRI Tabungan 3307': 40000000, 'GoPay': 2400000, 'ShopeePay': 1500000, 'Reksa Dana Bibit': 25000000, 'Tunai Manjiro': 3000000, 'Mandiri 6615': 8700000, 'SeaBank 9072': 5000000, 'Dana': 1800000, 'OVO': 1200000, 'Emas Pegadaian': 9000000};
  Object.keys(saldoAwal).forEach(function (n) { add({Waktu: ymd(new Date(now.getFullYear() - 1, 10, 1)) + 'T08:00', Jenis: 'Saldo awal', SubJenis: 'Dompet', Dompet: n, Jumlah: saldoAwal[n]}); });
  var ex = {'5101': ['Ayam Geprek', 'Nasi Padang', 'Soto Ayam', 'Bakso', 'Nasi Goreng'], '5102': ['Bubur Ayam', 'Roti Coklat', 'Nasi Uduk'], '5103': ['Pecel Lele', 'Sate Ayam'], '5104': ['Kopi Susu', 'Es Teh Manis', 'Boba'], '5105': ['Gorengan', 'Martabak'], '5106': ['Belanja Pasar', 'Sayur dan Lauk'], '5201': ['Bensin Motor'], '5202': ['Parkir Kantor', 'Tol Cikampek'], '5203': ['Ojek ke Kantor'], '5301': ['Token Listrik'], '5302': ['Internet Rumah'], '5401': ['Gas dan Galon']};
  for (var m = 11; m >= 1; m--) {
    var base = new Date(now.getFullYear(), now.getMonth() - m, 1);
    add({Waktu: ymd(base) + 'T09:00', Jenis: 'Income', Dompet: 'BCA 2210', KodeAkun: '4101', Kategori: 'Pendapatan', SubKategori: 'Gaji Pokok', Jumlah: 11500000 + Math.floor(rnd() * 5) * 100000});
    add({Waktu: ymd(base) + 'T09:10', Jenis: 'Income', Dompet: 'BCA 2210', KodeAkun: '4102', Jumlah: 5200000});
    add({Waktu: ymd(base) + 'T11:00', Jenis: 'Expense', Dompet: 'BCA 2210', KodeAkun: '5301', Barang: 'Token Listrik', Jumlah: 400000 + Math.floor(rnd() * 5) * 20000});
    add({Waktu: ymd(base) + 'T10:00', Jenis: 'Expense', Dompet: 'BCA 2210', KodeAkun: '5302', Kategori: 'Tagihan', SubKategori: 'Internet', Toko: 'IndiHome', Barang: 'Internet Rumah', Jumlah: 350000});
    for (var i = 0; i < 14; i++) {
      var code = pick(['5101', '5101', '5102', '5104', '5104', '5201', '5202', '5106', '5105', '5103']), a = akun.filter(function (x) { return x.Kode === code; })[0];
      add({Waktu: ymd(new Date(base.getFullYear(), base.getMonth(), 2 + i * 2)) + 'T' + pad(8 + Math.floor(rnd() * 10)) + ':' + pad(Math.floor(rnd() * 59)), Jenis: 'Expense', Dompet: pick(['Tunai', 'GoPay', 'GoPay', 'ShopeePay']),
        KodeAkun: code, Kategori: a.Kelompok, SubKategori: a.Nama, Barang: pick(ex[code]), Jumlah: (8 + Math.floor(rnd() * 40)) * 1000});
    }
  }
  var pinjam = add({Waktu: dayAgo(20, 10, 0), Jenis: 'Utang/Piutang', SubJenis: 'Beri pinjaman', Dompet: 'BCA 2210', Pihak: 'Rani', Jumlah: 600000, JatuhTempo: ymd(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 2)), Jangka: 'Pendek'});
  var lns = add({Waktu: dayAgo(28, 10, 0), Jenis: 'Utang/Piutang', SubJenis: 'Beri pinjaman', Dompet: 'Tunai', Pihak: 'Mas Dimas', Barang: 'Talangan tiket', Jumlah: 250000, JatuhTempo: ymd(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 10)), Jangka: 'Pendek'});
  add({Waktu: dayAgo(9, 11, 0), Jenis: 'Utang/Piutang', SubJenis: 'Terima pelunasan', Dompet: 'Tunai', Pihak: 'Mas Dimas', Referensi: lns.ID, Jangka: 'Pendek', Jumlah: 250000});
  var utang = add({Waktu: dayAgo(12, 9, 0), Jenis: 'Utang/Piutang', SubJenis: 'Pinjam', Dompet: 'Tunai', Pihak: 'Budi', Barang: 'Pinjam untuk bayar sekolah', Jumlah: 500000, JatuhTempo: ymd(new Date(now.getFullYear(), now.getMonth() + 2, 10)), Jangka: 'Menengah'});
  add({Waktu: dayAgo(5, 20, 0), Jenis: 'Utang/Piutang', SubJenis: 'Bayar utang', Dompet: 'Tunai', Pihak: 'Budi', Referensi: utang.ID, Jangka: 'Menengah', Jumlah: 150000});
  add({Waktu: dayAgo(8, 14, 0), Jenis: 'Utang/Piutang', SubJenis: 'Pinjam', Dompet: 'BCA 2210', Pihak: 'Budi', Barang: 'Pinjam untuk servis motor', Jumlah: 300000, JatuhTempo: ymd(new Date(now.getFullYear(), now.getMonth() + 1, 5)), Jangka: 'Menengah'});
  add({Waktu: dayAgo(0, 13, 20), Jenis: 'Expense', Dompet: 'Tunai', KodeAkun: '5101', Kategori: 'Makanan', SubKategori: 'Makan Siang', Barang: 'Ayam Geprek Paha Bawah', Jumlah: 18000});
  add({Waktu: dayAgo(0, 13, 4), Jenis: 'Expense', Dompet: 'Tunai', KodeAkun: '5104', Barang: 'Es Teh Manis', Jumlah: 8000});
  add({Waktu: dayAgo(0, 10, 16), Jenis: 'Expense', Dompet: 'Tunai', KodeAkun: '5102', Kategori: 'Makanan', SubKategori: 'Sarapan', Barang: 'Roti Coklat', Jumlah: 9000});
  add({Waktu: dayAgo(1, 19, 30), Jenis: 'Expense', Dompet: 'GoPay', KodeAkun: '5201', Kategori: 'Transportasi', SubKategori: 'Bensin', Barang: 'Bensin Motor', Jumlah: 35000});
  add({Waktu: dayAgo(1, 8, 0), Jenis: 'Income', Dompet: 'BCA 2210', KodeAkun: '4103', Jumlah: 750000});


  for (var q = 6; q >= 1; q--) {
    var bm = new Date(now.getFullYear(), now.getMonth() - q, 1);
    add({Waktu: ymd(bm) + 'T09:30', Jenis: 'Income', Dompet: 'Mandiri 6615', KodeAkun: '4101', Kategori: 'Pendapatan', SubKategori: 'Gaji', Jumlah: 6200000});
    for (var z = 0; z < 8; z++) {
      var cd = pick(['5101', '5104', '5106']), aa = akun.filter(function (x) { return x.Kode === cd; })[0];
      add({Waktu: ymd(new Date(bm.getFullYear(), bm.getMonth(), 3 + z * 3)) + 'T' + pad(9 + z) + ':15', Jenis: 'Expense', Dompet: 'Dana', KodeAkun: cd, Kategori: aa.Kelompok, SubKategori: aa.Nama, Barang: pick(ex[cd]), Jumlah: (15 + Math.floor(rnd() * 60)) * 1000, DicatatOleh: 'Manjiro'});
    }
  }
  add({Waktu: dayAgo(0, 12, 10), Jenis: 'Expense', Dompet: 'Dana', KodeAkun: '5101', Kategori: 'Makanan', SubKategori: 'Makan Siang', Barang: 'Soto Ayam', Jumlah: 22000, DicatatOleh: 'Manjiro'});
  add({Waktu: dayAgo(3, 19, 33), Jenis: 'Expense', Dompet: 'GoPay', KodeAkun: '5103', Kategori: 'Makanan', SubKategori: 'Makan Malam', Barang: 'Sate Ayam', Toko: 'Sate Tarakan Asik', Lokasi: 'Tarakan', Jumlah: 35000});
  add({Waktu: dayAgo(6, 19, 36), Jenis: 'Expense', Dompet: 'GoPay', KodeAkun: '5103', Kategori: 'Makanan', SubKategori: 'Makan Malam', Barang: 'Sate Ayam', Toko: 'Sate Tarakan Asik', Lokasi: 'Tarakan', Jumlah: 35000});
  add({Waktu: dayAgo(10, 19, 40), Jenis: 'Expense', Dompet: 'GoPay', KodeAkun: '5103', Kategori: 'Makanan', SubKategori: 'Makan Malam', Barang: 'Sate Ayam', Toko: 'Sate Tarakan Asik', Lokasi: 'Tarakan', Jumlah: 35000});
  add({Waktu: dayAgo(15, 19, 45), Jenis: 'Expense', Dompet: 'GoPay', KodeAkun: '5103', Kategori: 'Makanan', SubKategori: 'Makan Malam', Barang: 'Sate Ayam', Toko: 'Sate Tarakan Asik', Lokasi: 'Tarakan', Jumlah: 35000});
  add({Waktu: dayAgo(22, 19, 32), Jenis: 'Expense', Dompet: 'GoPay', KodeAkun: '5103', Kategori: 'Makanan', SubKategori: 'Makan Malam', Barang: 'Sate Ayam', Toko: 'Sate Tarakan Asik', Lokasi: 'Tarakan', Jumlah: 35000});
  add({Waktu: dayAgo(30, 19, 40), Jenis: 'Expense', Dompet: 'GoPay', KodeAkun: '5103', Kategori: 'Makanan', SubKategori: 'Makan Malam', Barang: 'Sate Ayam', Toko: 'Sate Tarakan Asik', Lokasi: 'Tarakan', Jumlah: 35000});
  add({Waktu: dayAgo(4, 12, 10), Jenis: 'Expense', Dompet: 'Tunai', KodeAkun: '5101', Kategori: 'Makanan', SubKategori: 'Makan Siang', Barang: 'Sate Ayam', Toko: 'Warung Sate Pak Slamet', Lokasi: 'Bekasi', Jumlah: 28000});
  add({Waktu: dayAgo(12, 12, 10), Jenis: 'Expense', Dompet: 'Tunai', KodeAkun: '5101', Kategori: 'Makanan', SubKategori: 'Makan Siang', Barang: 'Sate Ayam', Toko: 'Warung Sate Pak Slamet', Lokasi: 'Bekasi', Jumlah: 28000});
  add({Waktu: dayAgo(1, 8, 5), Jenis: 'Expense', Dompet: 'GoPay', KodeAkun: '5104', Kategori: 'Makanan', SubKategori: 'Kopi dan Minuman', Barang: 'Kopi Susu', Toko: 'Kopi Kenangan', Lokasi: 'Bekasi', Jumlah: 22000});
  add({Waktu: dayAgo(2, 8, 5), Jenis: 'Expense', Dompet: 'GoPay', KodeAkun: '5104', Kategori: 'Makanan', SubKategori: 'Kopi dan Minuman', Barang: 'Kopi Susu', Toko: 'Kopi Kenangan', Lokasi: 'Bekasi', Jumlah: 22000});
  add({Waktu: dayAgo(5, 8, 5), Jenis: 'Expense', Dompet: 'GoPay', KodeAkun: '5104', Kategori: 'Makanan', SubKategori: 'Kopi dan Minuman', Barang: 'Kopi Susu', Toko: 'Kopi Kenangan', Lokasi: 'Bekasi', Jumlah: 22000});
  add({Waktu: dayAgo(8, 8, 5), Jenis: 'Expense', Dompet: 'GoPay', KodeAkun: '5104', Kategori: 'Makanan', SubKategori: 'Kopi dan Minuman', Barang: 'Kopi Susu', Toko: 'Kopi Kenangan', Lokasi: 'Bekasi', Jumlah: 22000});
  add({Waktu: dayAgo(11, 8, 5), Jenis: 'Expense', Dompet: 'GoPay', KodeAkun: '5104', Kategori: 'Makanan', SubKategori: 'Kopi dan Minuman', Barang: 'Kopi Susu', Toko: 'Kopi Kenangan', Lokasi: 'Bekasi', Jumlah: 22000});
  add({Waktu: dayAgo(7, 20, 15), Jenis: 'Expense', Dompet: 'Tunai', KodeAkun: '5103', Kategori: 'Makanan', SubKategori: 'Makan Malam', Barang: 'Nasi Goreng', Toko: 'Nasi Goreng Gila', Lokasi: 'Bekasi', Jumlah: 25000});
  add({Waktu: dayAgo(14, 20, 15), Jenis: 'Expense', Dompet: 'Tunai', KodeAkun: '5103', Kategori: 'Makanan', SubKategori: 'Makan Malam', Barang: 'Nasi Goreng', Toko: 'Nasi Goreng Gila', Lokasi: 'Bekasi', Jumlah: 25000});
  add({Waktu: dayAgo(21, 20, 15), Jenis: 'Expense', Dompet: 'Tunai', KodeAkun: '5103', Kategori: 'Makanan', SubKategori: 'Makan Malam', Barang: 'Nasi Goreng', Toko: 'Nasi Goreng Gila', Lokasi: 'Bekasi', Jumlah: 25000});
  add({Waktu: dayAgo(9, 10, 0), Jenis: 'Income', Dompet: 'BCA 2210', KodeAkun: '4102', Barang: 'Honor desain', Toko: 'Klien Budi', Jumlah: 750000});
  add({Waktu: dayAgo(19, 10, 0), Jenis: 'Income', Dompet: 'BCA 2210', KodeAkun: '4102', Barang: 'Honor desain', Toko: 'Klien Budi', Jumlah: 750000});
  add({Waktu: dayAgo(5, 9, 0), Jenis: 'Transfer', Dompet: 'BCA 2210', DompetTujuan: 'GoPay', Jumlah: 300000, BiayaAdmin: ''});
  add({Waktu: dayAgo(13, 9, 0), Jenis: 'Transfer', Dompet: 'BCA 2210', DompetTujuan: 'GoPay', Jumlah: 300000, BiayaAdmin: ''});
  add({Waktu: dayAgo(25, 9, 0), Jenis: 'Transfer', Dompet: 'BCA 2210', DompetTujuan: 'GoPay', Jumlah: 300000, BiayaAdmin: ''});
  add({Waktu: dayAgo(8, 9, 30), Jenis: 'Transfer', Dompet: 'BCA 2210', DompetTujuan: 'Mandiri 6615', Jumlah: 500000, BiayaAdmin: 6500});
  add({Waktu: dayAgo(18, 9, 30), Jenis: 'Transfer', Dompet: 'BCA 2210', DompetTujuan: 'Mandiri 6615', Jumlah: 500000, BiayaAdmin: 6500});
  add({Waktu: dayAgo(2, 15, 0), Jenis: 'Expense', Dompet: 'Dana', KodeAkun: '5106', Barang: 'Belanja Pasar', Jumlah: 140000, DicatatOleh: 'Manjiro'});

  var epoch = 1, mrev = 1;
  var rencana = [], act = [];
  function ttd(n) { return 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="240" height="90"><path d="M12 62C40 18 52 14 48 44s-8 30 12 8 26-26 24-4 10 14 28-6 20-10 14 4 8 14 34-2 36-16 68-20" fill="none" stroke="#182235" stroke-width="3" stroke-linecap="round"/><text x="14" y="84" font-family="sans-serif" font-size="13" fill="#182235">' + n + '</text></svg>'); }
  ['Mukijo', 'Manjiro'].forEach(function (n, i) { rencana.push({ID: 'TTD' + i, Tipe: 'tampilan', Data: {jenis: 'ttd', nama: n, img: ttd(n)}, Aktif: true, Oleh: n}); });
  if (B.snap) { tx = B.snap.tx; rencana = B.snap.rencana; rev = B.snap.rev; }
  function row(p) {
    var X = window.DoIt, x = X && X.S && X.S.tx[p.id]; if (!x) return;
    var c = JSON.parse(JSON.stringify(x)); delete c._pending; delete c._pendingBatal; rev++; c.Rev = rev;
    tx = tx.filter(function (t) { return t.ID !== c.ID; }); tx.push(c);
    var k = X.S.tx[c.ID + '-F']; if (k) { var f = JSON.parse(JSON.stringify(k)); delete f._pending; rev++; f.Rev = rev; tx = tx.filter(function (t) { return t.ID !== f.ID; }); tx.push(f); }
  }
  function cancel(id) { tx.forEach(function (t) { if (t.ID === id || t.ID === id + '-F') { rev++; t.Status = 'Dibatalkan'; t.Rev = rev; } }); }
  window.__LATSNAP = function () { return {tx: tx, rencana: rencana, rev: rev}; };
  window.fetch = function (url, opt) {
    if (String(url).indexOf(FAKE_URL) !== 0) return Promise.reject(new TypeError('Mode latihan tidak memakai jaringan'));
    var b = {}; try { b = JSON.parse(opt.body); } catch (e) {}
    var res = {ok: true};
    if (b.action === 'sync') {
      var since = Number(b.since) || 0;
      res = {ok: true, since: since, rev: rev, mrev: mrev, epoch: epoch, prev: 1};
      if (since >= rev && !b.master) res.unchanged = true;
      else { res.transaksi = tx.filter(function (t) { return t.Rev > since; }); res.rencana = rencana; res.aktivitas = act; if (b.master || since === 0) res.master = master; }
    } else if (b.action === 'tambah') { row(b.tx); res = {ok: true, rev: rev}; }
    else if (b.action === 'koreksi') { cancel(b.id); row(b.tx); res = {ok: true, rev: rev}; }
    else if (b.action === 'batal') { cancel(b.id); res = {ok: true, rev: rev}; }
    else if (b.action === 'rencanaSimpan') {
      var id = b.id || ('R' + Math.random().toString(36).slice(2, 8)), ex = rencana.filter(function (r) { return r.ID === id; })[0];
      var data = JSON.parse(JSON.stringify(b.data));
      if (ex) ex.Data = data; else rencana.push({ID: id, Tipe: b.tipe, Data: data, Aktif: true, Oleh: B.user});
      rev++; res = {ok: true, ids: [id], rev: rev};
    } else if (b.action === 'rencanaHapus') { rencana = rencana.filter(function (r) { return r.ID !== b.id; }); rev++; }
    else if (b.action === 'ping') res = {ok: true, user: B.user};
    return Promise.resolve(new Response(JSON.stringify(res), {status: 200, headers: {'Content-Type': 'application/json'}}));
  };
  LS.setItem('kk.cfg', JSON.stringify({url: FAKE_URL, key: 'latihan', user: B.user}));
  SS.setItem('lg.skip', '1'); LS.setItem('doit_hide', '0'); LS.setItem('doit_ob', '1');
})();
