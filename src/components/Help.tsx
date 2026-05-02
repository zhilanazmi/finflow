import React, { useState } from 'react';
import { Book, ChevronDown, ChevronRight, User, CreditCard, Plus, ArrowRightLeft, Receipt, BarChart3, Brain, Settings, Search, X, Download, Key } from 'lucide-react';

const Help: React.FC = () => {
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const panelBase = 'neo-card p-5 sm:p-6';
  const titleBase = 'text-lg font-black uppercase text-[#221f1a] mb-3';
  const textBase = 'text-[#5f5649] font-semibold';
  const listBase = 'space-y-2 text-[#5f5649] font-semibold';

  const sections = [
    {
      id: 'user-flow',
      title: 'Alur Penggunaan Aplikasi',
      icon: User,
      content: (
        <div className="space-y-6">
          <div className="neo-panel bg-[#fff4d6] p-6">
            <h4 className="text-lg font-black uppercase text-[#221f1a] mb-4 flex items-center gap-2"><span>🚀</span><span>Langkah Setelah Login</span></h4>
            <div className="space-y-4">
              {[
                { no: '1', color: 'bg-[#4f7c82]', title: 'Setelah Login Berhasil', body: 'Anda langsung masuk ke Dashboard untuk melihat ringkasan keuangan.', extra: null },
                { no: '2', color: 'bg-[#87986a]', title: 'Setup Akun Keuangan Pertama', body: 'Jika ini pertama kali login, sistem membuat 3 akun default: Tunai, Bank Utama, Dompet Digital.', extra: 'Anda bisa ubah nama, warna, dan tambah akun lain di menu Dompet & Rekening.' },
                { no: '3', color: 'bg-[#a56b5f]', title: 'Mulai Mencatat Transaksi', body: 'Buka Tambah Transaksi, pilih jenis, isi detail, lalu simpan.', extra: null },
                { no: '4', color: 'bg-[#e9b44c]', title: 'Transfer Antar Akun', body: 'Pilih akun sumber, akun tujuan, jumlah, lalu transfer.', extra: null },
                { no: '5', color: 'bg-[#6d7d8c]', title: 'Monitor & Analisis', body: 'Gunakan Dashboard, Riwayat, Laporan, dan Analitik Cerdas setelah data mulai banyak.', extra: null },
                { no: '6', color: 'bg-[#d9867c]', title: 'Kustomisasi', body: 'Tambah akun baru, kategori kustom, lalu sesuaikan warna dan ikon.', extra: null },
              ].map((step) => (
                <div key={step.no} className="flex items-start gap-4">
                  <div className={`flex-shrink-0 w-9 h-9 ${step.color} text-white rounded-full border-[3px] border-[#221f1a] flex items-center justify-center font-black`}>{step.no}</div>
                  <div>
                    <h5 className="font-black uppercase text-[#221f1a]">{step.title}</h5>
                    <p className={`${textBase} mt-1`}>{step.body}</p>
                    {step.extra && <p className={`${textBase} mt-2`}>{step.extra}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="neo-card bg-[#dfe8c9] p-6">
              <h4 className="text-lg font-black uppercase text-[#221f1a] mb-3">💡 Minggu Pertama</h4>
              <ul className={listBase}>
                <li>• Catat semua transaksi harian secara konsisten</li>
                <li>• Jangan lupa transaksi kecil</li>
                <li>• Pakai deskripsi yang jelas</li>
                <li>• Cek dashboard setiap hari</li>
              </ul>
            </div>
            <div className="neo-card bg-[#d7e6df] p-6">
              <h4 className="text-lg font-black uppercase text-[#221f1a] mb-3">📈 Setelah 2 Minggu</h4>
              <ul className={listBase}>
                <li>• Analisis pola pengeluaran di Laporan</li>
                <li>• Cari kategori pengeluaran terbesar</li>
                <li>• Gunakan Analitik untuk trend dan prediksi</li>
                <li>• Evaluasi kebutuhan kategori tambahan</li>
              </ul>
            </div>
          </div>

          <div className="neo-card bg-[#f9d66f] p-6">
            <h4 className="text-lg font-black uppercase text-[#221f1a] mb-3">🔄 Rutinitas Harian</h4>
            <div className="space-y-3">
              <p className={textBase}><strong>Pagi:</strong> cek saldo akun dan rencanakan pengeluaran.</p>
              <p className={textBase}><strong>Siang:</strong> catat transaksi sesegera mungkin.</p>
              <p className={textBase}><strong>Malam:</strong> review transaksi hari ini dan pastikan tidak ada yang terlewat.</p>
            </div>
          </div>

          <div className="neo-card bg-[#f2c1af] p-6">
            <h4 className="text-lg font-black uppercase text-[#221f1a] mb-3">❓ Troubleshooting Umum</h4>
            <div className="space-y-3 text-[#221f1a] font-semibold">
              <p><strong>Saldo tidak sesuai?</strong> Periksa riwayat transaksi dan cek duplikasi.</p>
              <p><strong>Tidak bisa transfer?</strong> Pastikan saldo cukup dan akun sumber ≠ tujuan.</p>
              <p><strong>Kategori tidak muncul?</strong> Cek apakah jenis transaksi cocok dengan kategori.</p>
              <p><strong>Data hilang/error?</strong> Refresh halaman atau login ulang.</p>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'getting-started',
      title: 'Memulai Aplikasi',
      icon: Book,
      content: (
        <div className="space-y-6">
          <div className="neo-card bg-[#d7e6df] p-6">
            <h4 className={titleBase}>🌟 Fitur Utama</h4>
            <ul className={listBase}>
              <li>• Kelola multiple akun</li>
              <li>• Catat pemasukan dan pengeluaran</li>
              <li>• Transfer antar akun</li>
              <li>• Laporan keuangan dengan grafik</li>
              <li>• Analitik cerdas dengan prediksi AI</li>
              <li>• Format rupiah otomatis</li>
            </ul>
          </div>
          <div className="neo-card bg-[#fff8ea] p-6">
            <h4 className={titleBase}>Langkah Pertama</h4>
            <ol className={`list-decimal list-inside ${listBase}`}>
              <li>Buat akun atau login</li>
              <li>Tambahkan akun keuangan pertama</li>
              <li>Mulai mencatat transaksi harian</li>
              <li>Pantau dashboard dan laporan</li>
            </ol>
          </div>
        </div>
      ),
    },
    {
      id: 'authentication',
      title: 'Login & Registrasi',
      icon: Key,
      content: (
        <div className="space-y-6">
          <div className="neo-card bg-[#fff8ea] p-6">
            <h4 className={titleBase}>🔐 Mendaftar Akun Baru</h4>
            <ol className={`list-decimal list-inside ${listBase}`}>
              <li>Klik “Daftar di sini”</li>
              <li>Isi email valid, password, dan konfirmasi password</li>
              <li>Klik “Daftar”</li>
              <li>Cek email untuk verifikasi akun</li>
            </ol>
          </div>
          <div className="neo-card bg-[#fff8ea] p-6">
            <h4 className={titleBase}>🚪 Login ke Akun</h4>
            <ol className={`list-decimal list-inside ${listBase}`}>
              <li>Masukkan email dan password</li>
              <li>Klik “Masuk”</li>
              <li>Jika berhasil, Anda masuk ke Dashboard</li>
            </ol>
          </div>
          <div className="neo-card bg-[#f9d66f] p-5">
            <h5 className="font-black uppercase text-[#221f1a] mb-2">💡 Tips Keamanan</h5>
            <ul className={listBase}>
              <li>• Gunakan password kuat</li>
              <li>• Jangan bagikan login ke orang lain</li>
              <li>• Data dilindungi dengan enkripsi</li>
            </ul>
          </div>
        </div>
      ),
    },
    {
      id: 'accounts',
      title: 'Mengelola Akun Keuangan',
      icon: CreditCard,
      content: (
        <div className="space-y-6">
          <div className="neo-card bg-[#fff8ea] p-6">
            <h4 className={titleBase}>🏦 Menambah Akun Baru</h4>
            <ol className={`list-decimal list-inside ${listBase}`}>
              <li>Buka “Dompet & Rekening”</li>
              <li>Klik “Tambah Akun Baru”</li>
              <li>Isi nama, tipe, ikon, dan warna akun</li>
              <li>Klik “Tambah Akun”</li>
            </ol>
          </div>
          <div className="neo-card bg-[#fff8ea] p-6">
            <h4 className={titleBase}>✏️ Edit / Hapus Akun</h4>
            <ul className={listBase}>
              <li>• Edit: buka kartu akun lalu ubah informasi</li>
              <li>• Detail: buka kartu akun lalu lihat transaksi terbaru</li>
              <li>• Hapus: konfirmasi penghapusan akun</li>
            </ul>
          </div>
          <div className="neo-card bg-[#f2c1af] p-5">
            <h5 className="font-black uppercase text-[#221f1a] mb-2">⚠️ Perhatian</h5>
            <p className="text-[#221f1a] font-semibold">Akun hanya bisa dihapus jika tidak punya transaksi dan saldo = 0.</p>
          </div>
        </div>
      ),
    },
    {
      id: 'transactions',
      title: 'Menambah Transaksi',
      icon: Plus,
      content: (
        <div className="space-y-6">
          <div className="neo-card bg-[#fff8ea] p-6">
            <h4 className={titleBase}>💰 Langkah-langkah</h4>
            <ol className={`list-decimal list-inside ${listBase}`}>
              <li>Buka “Tambah Transaksi”</li>
              <li>Pilih Pemasukan atau Pengeluaran</li>
              <li>Pilih akun</li>
              <li>Masukkan jumlah</li>
              <li>Pilih kategori</li>
              <li>Masukkan deskripsi</li>
              <li>Pilih tanggal</li>
              <li>Klik submit</li>
            </ol>
          </div>
          <div className="neo-card bg-[#d7e6df] p-5">
            <h5 className="font-black uppercase text-[#221f1a] mb-2">💡 Format Rupiah Otomatis</h5>
            <ul className={listBase}>
              <li>• 50000 → 50.000</li>
              <li>• 1500000 → 1.500.000</li>
              <li>• Tidak perlu mengetik titik atau koma</li>
            </ul>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="neo-card bg-[#f2c1af] p-5"><h5 className="font-black uppercase text-[#221f1a] mb-2">Pengeluaran</h5><p className={`${textBase} text-sm`}>Transportasi, makan & minum, jajan, tagihan, hiburan, kesehatan, tabungan, dan lainnya.</p></div>
            <div className="neo-card bg-[#dfe8c9] p-5"><h5 className="font-black uppercase text-[#221f1a] mb-2">Pemasukan</h5><p className={`${textBase} text-sm`}>Gaji, freelance, usaha, bonus, pemasukan lainnya.</p></div>
          </div>
        </div>
      ),
    },
    {
      id: 'transfers',
      title: 'Transfer Dana',
      icon: ArrowRightLeft,
      content: (
        <div className="space-y-6">
          <div className="neo-card bg-[#fff8ea] p-6">
            <h4 className={titleBase}>🔄 Langkah Transfer</h4>
            <ol className={`list-decimal list-inside ${listBase}`}>
              <li>Buka “Transfer Dana”</li>
              <li>Pilih akun sumber</li>
              <li>Pilih akun tujuan</li>
              <li>Masukkan jumlah transfer</li>
              <li>Masukkan deskripsi</li>
              <li>Pilih tanggal</li>
              <li>Klik “Transfer Dana”</li>
            </ol>
          </div>
          <div className="neo-card bg-[#d7e6df] p-5">
            <h5 className="font-black uppercase text-[#221f1a] mb-2">📊 Di Riwayat Transaksi</h5>
            <ul className={listBase}>
              <li>• Akun sumber: transfer keluar (-)</li>
              <li>• Akun tujuan: transfer masuk (+)</li>
            </ul>
          </div>
          <div className="neo-card bg-[#f9d66f] p-5">
            <h5 className="font-black uppercase text-[#221f1a] mb-2">✅ Validasi Sistem</h5>
            <ul className={listBase}>
              <li>• Akun sumber dan tujuan harus berbeda</li>
              <li>• Saldo sumber harus cukup</li>
              <li>• Jumlah transfer harus lebih besar dari 0</li>
              <li>• Semua field wajib diisi</li>
            </ul>
          </div>
        </div>
      ),
    },
    {
      id: 'history',
      title: 'Riwayat Transaksi',
      icon: Receipt,
      content: (
        <div className="space-y-6">
          <div className="neo-card bg-[#fff8ea] p-6">
            <h4 className={titleBase}>📋 Fitur Riwayat</h4>
            <ul className={listBase}>
              <li>• Pencarian transaksi</li>
              <li>• Filter tipe</li>
              <li>• Filter kategori</li>
              <li>• Filter akun</li>
              <li>• Filter periode</li>
            </ul>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="neo-card bg-[#dfe8c9] p-4"><span className="font-black uppercase text-[#221f1a]">Pemasukan (+)</span></div>
            <div className="neo-card bg-[#f2c1af] p-4"><span className="font-black uppercase text-[#221f1a]">Pengeluaran (-)</span></div>
            <div className="neo-card bg-[#d7e6df] p-4"><span className="font-black uppercase text-[#221f1a]">Transfer (⇄)</span></div>
          </div>
          <div className="neo-card bg-[#fff8ea] p-6">
            <h4 className={titleBase}>📄 Info Setiap Transaksi</h4>
            <ul className={listBase}>
              <li>• Ikon dan warna jenis transaksi</li>
              <li>• Deskripsi</li>
              <li>• Kategori</li>
              <li>• Nama akun</li>
              <li>• Tanggal</li>
              <li>• Jumlah rupiah</li>
            </ul>
          </div>
        </div>
      ),
    },
    {
      id: 'reports',
      title: 'Laporan Keuangan',
      icon: BarChart3,
      content: (
        <div className="space-y-6">
          <div className="neo-card bg-[#fff8ea] p-6">
            <h4 className={titleBase}>📈 Filter Periode</h4>
            <ul className={listBase}>
              <li>• Hari Ini</li>
              <li>• Minggu Ini</li>
              <li>• Bulan Ini</li>
              <li>• Tahun Ini</li>
              <li>• Kustom</li>
            </ul>
          </div>
          <div className="space-y-3">
            <div className="neo-card bg-[#dfe8c9] p-4"><h5 className="font-black uppercase text-[#221f1a]">💰 Ringkasan Finansial</h5><p className={`${textBase} text-sm`}>Total pemasukan, total pengeluaran, saldo bersih.</p></div>
            <div className="neo-card bg-[#f9d66f] p-4"><h5 className="font-black uppercase text-[#221f1a]">🥧 Breakdown Kategori</h5><p className={`${textBase} text-sm`}>Persentase pengeluaran per kategori.</p></div>
            <div className="neo-card bg-[#d7e6df] p-4"><h5 className="font-black uppercase text-[#221f1a]">📊 Trend Harian</h5><p className={`${textBase} text-sm`}>Grafik pemasukan dan pengeluaran per hari.</p></div>
          </div>
          <div className="neo-card bg-[#f9d66f] p-5">
            <h5 className="font-black uppercase text-[#221f1a] mb-2">💡 Tips Analisis</h5>
            <ul className={listBase}>
              <li>• Bandingkan periode berbeda</li>
              <li>• Perhatikan kategori terbesar</li>
              <li>• Pakai laporan harian untuk kebiasaan</li>
              <li>• Pakai laporan bulanan untuk evaluasi budget</li>
            </ul>
          </div>
        </div>
      ),
    },
    {
      id: 'analytics',
      title: 'Analitik Cerdas',
      icon: Brain,
      content: (
        <div className="space-y-6">
          <div className="space-y-4">
            <div className="neo-card bg-[#d7e6df] p-4"><h5 className="font-black uppercase text-[#221f1a] mb-2">🔮 Prediksi</h5><p className={`${textBase} text-sm`}>Prediksi pengeluaran, tren 6 bulan, dan akurasi.</p></div>
            <div className="neo-card bg-[#fff4d6] p-4"><h5 className="font-black uppercase text-[#221f1a] mb-2">📊 Perbandingan</h5><p className={`${textBase} text-sm`}>Perbandingan bulan ke bulan dan perubahan persentase.</p></div>
            <div className="neo-card bg-[#dfe8c9] p-4"><h5 className="font-black uppercase text-[#221f1a] mb-2">💹 Arus Kas</h5><p className={`${textBase} text-sm`}>Analisis arus kas harian dan saldo berjalan.</p></div>
            <div className="neo-card bg-[#f2c1af] p-4"><h5 className="font-black uppercase text-[#221f1a] mb-2">⚠️ Deteksi Anomali</h5><p className={`${textBase} text-sm`}>Deteksi pengeluaran tidak normal dan alert review.</p></div>
          </div>
          <div className="neo-card bg-[#fff8ea] p-6">
            <h4 className={titleBase}>🎯 Manfaat Analitik</h4>
            <ul className={listBase}>
              <li>• Prediksi kebutuhan keuangan masa depan</li>
              <li>• Identifikasi pola boros</li>
              <li>• Early warning pengeluaran abnormal</li>
              <li>• Bantu perencanaan budget</li>
            </ul>
          </div>
        </div>
      ),
    },
    {
      id: 'settings',
      title: 'Pengaturan',
      icon: Settings,
      content: (
        <div className="space-y-6">
          <div className="neo-card bg-[#fff8ea] p-6">
            <h4 className={titleBase}>⚙️ Kelola Kategori Kustom</h4>
            <div className="space-y-4">
              <div>
                <h5 className="font-black uppercase text-[#221f1a] mb-2">➕ Menambah Kategori</h5>
                <ol className={`list-decimal list-inside ${listBase} text-sm`}>
                  <li>Klik “Tambah Kategori Kustom”</li>
                  <li>Isi nama kategori</li>
                  <li>Pilih tipe</li>
                  <li>Pilih warna</li>
                  <li>Klik “Tambah Kategori”</li>
                </ol>
              </div>
              <div>
                <h5 className="font-black uppercase text-[#221f1a] mb-2">✏️ Edit / Hapus</h5>
                <ul className={`${listBase} text-sm`}>
                  <li>• Edit nama atau warna lalu simpan</li>
                  <li>• Hapus kategori lalu konfirmasi</li>
                </ul>
              </div>
            </div>
          </div>
          <div className="neo-card bg-[#f2c1af] p-5"><h5 className="font-black uppercase text-[#221f1a] mb-2">⚠️ Perhatian</h5><p className="text-[#221f1a] font-semibold">Kategori hanya bisa dihapus jika tidak dipakai transaksi.</p></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="neo-card bg-[#f2c1af] p-5"><h5 className="font-black uppercase text-[#221f1a] mb-2">Pengeluaran</h5><p className={`${textBase} text-sm`}>Transportasi, makan & minum, jajan, tagihan, hiburan, kesehatan, tabungan, dan lainnya.</p></div>
            <div className="neo-card bg-[#dfe8c9] p-5"><h5 className="font-black uppercase text-[#221f1a] mb-2">Pemasukan</h5><p className={`${textBase} text-sm`}>Gaji, freelance, usaha, bonus, pemasukan lainnya.</p></div>
          </div>
        </div>
      ),
    },
  ];

  const filteredSections = sections.filter(
    (section) => section.title.toLowerCase().includes(searchTerm.toLowerCase()) || section.id.includes(searchTerm.toLowerCase())
  );

  const toggleSection = (sectionId: string) => {
    setActiveSection(activeSection === sectionId ? null : sectionId);
  };

  return (
    <div className="space-y-8 text-[#221f1a]">
      <div className="fade-in">
        <div className="flex items-center justify-between mb-4 gap-4 flex-col sm:flex-row">
          <div className="flex items-center space-x-4 justify-center sm:justify-start">
            <div className="neo-card bg-[#6d7d8c] p-4 rounded-[20px]"><Book className="w-8 h-8 text-white" /></div>
            <div>
              <p className="text-xs font-black uppercase tracking-[0.22em] text-[#8e5a3c]">Guide Board</p>
              <h2 className="text-4xl sm:text-3xl font-black uppercase tracking-tight">Panduan Pengguna</h2>
              <p className="text-[#5f5649] text-base font-semibold">Manual lengkap cara memakai aplikasi.</p>
            </div>
          </div>
          <a href="/MANUAL_PENGGUNA.md" download="Manual_FinFlow.md" className="neo-button flex items-center space-x-2 px-4 py-3 bg-[#4f7c82] text-white font-black uppercase group" title="Download Manual dalam format Markdown">
            <Download className="w-5 h-5" />
            <span className="hidden sm:inline">Download Manual</span>
          </a>
        </div>
      </div>

      <div className="neo-panel bg-[#fff4d6] p-6 fade-in" style={{ animationDelay: '100ms' }}>
        <div className="relative">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-[#f5e8cb] border-[2px] border-[#221f1a] rounded-[12px]"><Search className="text-[#5f5649] w-5 h-5" /></div>
          <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="neo-input w-full pl-16 pr-12 py-4 text-lg font-bold text-[#221f1a] placeholder:text-[#8a7e70] focus:outline-none" placeholder="Cari topik panduan..." />
          {searchTerm && (
            <button onClick={() => setSearchTerm('')} className="absolute right-4 top-1/2 -translate-y-1/2 neo-button bg-[#f2c1af] p-2 text-[#221f1a]">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="neo-panel bg-[#fff8ea] p-8 fade-in" style={{ animationDelay: '200ms' }}>
        <h3 className="text-2xl font-black uppercase text-[#221f1a] mb-6 flex items-center gap-3">
          <span className="neo-card bg-[#f9d66f] px-3 py-2">🚀</span>
          <span>Panduan Cepat</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            ['1️⃣', 'Login/Daftar', 'Buat akun baru atau masuk'],
            ['2️⃣', 'Tambah Akun', 'Setup akun keuangan utama'],
            ['3️⃣', 'Catat Transaksi', 'Mulai catat pemasukan dan pengeluaran'],
            ['4️⃣', 'Pantau Laporan', 'Review dashboard dan analitik'],
          ].map(([emoji, title, desc]) => (
            <div key={title} className="neo-card bg-[#fff4d6] p-4">
              <div className="text-2xl mb-2">{emoji}</div>
              <h4 className="font-black uppercase text-[#221f1a] mb-1">{title}</h4>
              <p className="text-[#5f5649] text-sm font-semibold">{desc}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4 fade-in" style={{ animationDelay: '300ms' }}>
        {filteredSections.map((section) => {
          const Icon = section.icon;
          const isActive = activeSection === section.id;
          return (
            <div key={section.id} className="neo-panel bg-[#fff8ea] overflow-hidden">
              <button onClick={() => toggleSection(section.id)} className="w-full flex items-center justify-between p-6 hover:bg-[#fff4d6] transition-all duration-200 focus-ring text-left">
                <div className="flex items-center space-x-4">
                  <div className="neo-card bg-[#6d7d8c] p-3 rounded-[18px]"><Icon className="w-6 h-6 text-white" /></div>
                  <h3 className="text-xl font-black uppercase text-[#221f1a]">{section.title}</h3>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-black uppercase text-[#221f1a] bg-[#f9d66f] px-3 py-1.5 rounded-full border-[2px] border-[#221f1a]">{isActive ? 'Tutup' : 'Buka'}</span>
                  {isActive ? <ChevronDown className="w-6 h-6 text-[#5f5649]" /> : <ChevronRight className="w-6 h-6 text-[#5f5649]" />}
                </div>
              </button>
              {isActive && <div className="px-6 pb-6 border-t-[3px] border-[#221f1a] bg-[#fff8ea] slide-in"><div className="pt-6">{section.content}</div></div>}
            </div>
          );
        })}
      </div>

      <div className="neo-panel bg-[#fff4d6] p-8 fade-in" style={{ animationDelay: '400ms' }}>
        <h3 className="text-2xl font-black uppercase text-[#221f1a] mb-6 flex items-center gap-3"><span className="neo-card bg-[#f9d66f] px-3 py-2">💡</span><span>Tips & Trik</span></h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h4 className="font-black uppercase text-[#221f1a]">🔧 Tips Teknis</h4>
            <ul className={listBase}>
              <li>• Format rupiah otomatis dengan titik</li>
              <li>• Shortcut: Esc, Tab, Enter</li>
              <li>• Optimal di desktop dan mobile</li>
            </ul>
          </div>
          <div className="space-y-4">
            <h4 className="font-black uppercase text-[#221f1a]">📊 Tips Keuangan</h4>
            <ul className={listBase}>
              <li>• Catat transaksi segera</li>
              <li>• Review dashboard harian dan laporan mingguan</li>
              <li>• Gunakan analitik untuk planning budget</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="neo-panel bg-[#d7e6df] p-8 text-center fade-in" style={{ animationDelay: '500ms' }}>
        <div className="mb-4">
          <div className="w-16 h-16 bg-[#4f7c82] border-[3px] border-[#221f1a] rounded-full flex items-center justify-center mx-auto mb-4"><span className="text-white text-2xl">💬</span></div>
          <h3 className="text-xl font-black uppercase text-[#221f1a] mb-2">Butuh Bantuan Lebih Lanjut?</h3>
          <p className="text-[#5f5649] mb-4 font-semibold">Jika ada fitur yang belum jelas atau ada kendala, hubungi tim support.</p>
          <p className="text-[#5f5649] font-semibold">Kami siap bantu Anda memakai FinFlow dengan lebih efektif.</p>
        </div>
      </div>
    </div>
  );
};

export default Help;
