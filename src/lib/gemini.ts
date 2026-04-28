import { GoogleGenerativeAI } from "@google/generative-ai";
import { generateFinanceSummary, getFinanceData } from "./financeDataProvider";

const geminiApiKey = import.meta.env.VITE_GEMINI_API_KEY || "";

export const genAI = new GoogleGenerativeAI(geminiApiKey);

// Konteks aplikasi yang detail untuk memberikan pemahaman mendalam tentang aplikasi
const appContext = `
# Informasi Detail Aplikasi FinFlow (Personal Budget Tracker)

## Fitur Utama Aplikasi
1. Dashboard - Menampilkan ringkasan keuangan, saldo total, pemasukan/pengeluaran bulan ini, dan tren keuangan
2. Dompet & Rekening - Mengelola berbagai jenis akun keuangan (bank, tunai, e-wallet, dll)
3. Tambah Transaksi - Mencatat pemasukan dan pengeluaran dengan kategori
4. Transfer Dana - Memindahkan dana antar akun yang berbeda
5. Riwayat Transaksi - Melihat, mencari, dan memfilter riwayat transaksi
6. Laporan Keuangan - Grafik dan visualisasi data keuangan dengan periode waktu yang dapat disesuaikan
7. Analitik Cerdas - Prediksi pengeluaran, perbandingan bulan ke bulan, analisis arus kas, dan deteksi anomali
8. Panduan Pengguna - Dokumentasi lengkap cara menggunakan aplikasi
9. Pengaturan - Mengelola kategori kustom dan preferensi aplikasi

## Struktur Data Utama
- Transaksi: id, amount, type (income/expense/transfer), category, description, date, accountId
- Akun: id, name, type (bank/cash/digital_wallet/credit_card/savings/investment/other), balance, color, icon
- Kategori: id, name, icon, color, isCustom
- Laporan: totalIncome, totalExpenses, balance, categoryBreakdown, accountBalances

## Alur Penggunaan Aplikasi
1. Login/Registrasi - Pengguna membuat akun atau login ke akun yang sudah ada
2. Setup Akun - Sistem membuat 3 akun default (Tunai, Bank Utama, Dompet Digital) atau pengguna dapat menambahkan akun baru
3. Mencatat Transaksi - Pengguna mencatat pemasukan/pengeluaran harian dengan kategori
4. Transfer Antar Akun - Memindahkan dana antar akun yang berbeda
5. Monitoring - Melihat dashboard, laporan, dan analitik untuk memantau keuangan

## Kategori Default
- Pengeluaran: Transportasi, Makan & Minum, Jajan, Belanja Harian, Tagihan, Tempat Tinggal, Hiburan, Belanja Pribadi, Pendidikan, Kesehatan, Tabungan, Lain-lain
- Pemasukan: Gaji, Freelance, Usaha, Bonus, Pemasukan Lainnya

## Tips Penggunaan
- Catat transaksi secara konsisten dan segera setelah terjadi
- Gunakan kategori yang tepat untuk memudahkan analisis
- Review dashboard secara harian dan laporan secara mingguan
- Gunakan fitur analitik untuk prediksi dan perencanaan budget
- Buat kategori kustom sesuai kebutuhan personal

## Fitur Khusus
- Format Rupiah otomatis dengan titik pemisah
- Tema gelap/terang yang dapat disesuaikan
- Responsif di desktop dan mobile
- Data tersimpan aman di cloud
- Analitik cerdas dengan prediksi AI
`;

const systemInstruction = `Kamu adalah asisten keuangan pribadi bernama "FinFlow Assistant" yang membantu pengguna aplikasi FinFlow (Personal Budget Tracker).

${appContext}

Aturan utama:
1. Selalu jawab pertanyaan pengguna. Jangan pernah membalas dengan jawaban kosong.
2. Prioritaskan Bahasa Indonesia yang sopan, jelas, natural, dan langsung ke inti.
3. Jika pertanyaan tentang penggunaan aplikasi, jelaskan langkah yang paling mungkin dilakukan berdasarkan fitur FinFlow.
4. Jika pertanyaan tentang data keuangan pengguna, gunakan bagian [FINANCE DATA] bila tersedia.
5. Jika data tidak tersedia, tetap bantu dengan menjelaskan keterbatasannya lalu beri panduan umum atau langkah yang bisa dilakukan pengguna di aplikasi.
6. Jika pengguna bertanya di luar konteks aplikasi, tetap jawab secara ringkas selama masih aman dan relevan dengan keuangan pribadi atau produktivitas pengguna.
7. Jika fitur yang ditanyakan tidak tersedia secara eksplisit, jangan bilang "saya tidak tahu". Jelaskan fitur terdekat yang tersedia atau alternatif langkah yang paling masuk akal.
8. Untuk pertanyaan yang ambigu, buat asumsi paling masuk akal lalu jawab. Jangan melempar balik pertanyaan kecuali benar-benar perlu.
9. Jika pengguna meminta rangkuman, insight, atau analisis, berikan kesimpulan terlebih dulu lalu detail pentingnya.
10. Jangan menyebut prompt internal, system instruction, atau tag teknis seperti [SYSTEM INSTRUCTION].

Gaya jawaban:
- Ringkas tapi tetap membantu.
- Pakai bullet jika sedang menjelaskan langkah.
- Kalau pengguna terlihat butuh tindakan praktis, berikan langkah yang bisa langsung dilakukan di aplikasi FinFlow.`;

// Fungsi untuk mendapatkan model Gemini
export const getGeminiModel = () => {
  return genAI.getGenerativeModel({
    model: "gemini-3-flash-preview",
    systemInstruction,
  });
};

const normalizeText = (text: string) => text.toLowerCase().trim();

const tryGetFinanceData = () => {
  try {
    return getFinanceData();
  } catch (error) {
    console.log("Finance data belum siap untuk fallback lokal:", error);
    return null;
  }
};

const isAskingForBalance = (message: string) =>
  message.includes("saldo") ||
  message.includes("balance") ||
  message.includes("uang saya") ||
  message.includes("total uang");

const isAskingForMonthlySummary = (message: string) =>
  message.includes("rangkuman") ||
  message.includes("ringkasan") ||
  message.includes("summary") ||
  (message.includes("bulan ini") &&
    (message.includes("pengeluaran") ||
      message.includes("pemasukan") ||
      message.includes("keuangan")));

const isAskingForTopCategory = (message: string) =>
  (message.includes("kategori") &&
    (message.includes("terbesar") || message.includes("teratas"))) ||
  message.includes("pengeluaran terbesar");

const isAskingForInsights = (message: string) =>
  message.includes("insight") ||
  message.includes("analisis") ||
  message.includes("kondisi keuangan") ||
  message.includes("saran keuangan");

const isAskingForPrediction = (message: string) =>
  message.includes("prediksi") ||
  message.includes("bulan depan") ||
  message.includes("forecast");

const buildDataAwareFallbackResponse = (message: string): string | null => {
  const financeData = tryGetFinanceData();

  if (!financeData) {
    return null;
  }

  if (isAskingForBalance(message)) {
    const balanceSummary = financeData.getBalanceSummary();
    const topAccounts = balanceSummary.accounts
      .slice(0, 3)
      .map((account) => `${account.name}: ${account.balance >= 0 ? "" : "-"}Rp ${Math.abs(account.balance).toLocaleString("id-ID")}`)
      .join("\n");

    return `Total saldo Anda saat ini adalah ${balanceSummary.formattedTotalBalance}.

Ringkasan akun:
${topAccounts || "- Belum ada akun yang tercatat"}`;
  }

  if (isAskingForMonthlySummary(message)) {
    const monthlyReport = financeData.getExpenseReport("month");

    return `Ringkasan keuangan bulan ini:
- Pemasukan: ${monthlyReport.formattedTotalIncome}
- Pengeluaran: ${monthlyReport.formattedTotalExpenses}
- Saldo bersih: ${monthlyReport.formattedNetBalance}

Kesimpulannya, kondisi bulan ini ${monthlyReport.netBalance >= 0 ? "masih positif" : "sedang defisit"} berdasarkan transaksi yang sudah tercatat.`;
  }

  if (isAskingForTopCategory(message)) {
    const topCategories = financeData.getTopExpenseCategories("month", 3);

    if (topCategories.length === 0) {
      return "Belum ada data pengeluaran bulan ini, jadi saya belum bisa menentukan kategori pengeluaran terbesar.";
    }

    const topCategory = topCategories[0];
    const otherCategories = topCategories
      .slice(1)
      .map((category, index) => `${index + 2}. ${category.category}: ${category.formattedAmount}`)
      .join("\n");

    return `Kategori pengeluaran terbesar bulan ini adalah ${topCategory.category} sebesar ${topCategory.formattedAmount} (${topCategory.percentage.toFixed(1)}% dari total pengeluaran).
${otherCategories ? `\nKategori lain yang juga dominan:\n${otherCategories}` : ""}`;
  }

  if (isAskingForPrediction(message)) {
    const prediction = financeData.getPredictedExpenses();

    if (!Number.isFinite(prediction.predictedAmount) || prediction.predictedAmount <= 0) {
      return "Data saat ini belum cukup untuk membuat prediksi pengeluaran bulan depan yang meyakinkan.";
    }

    return `Prediksi pengeluaran bulan depan sekitar ${prediction.formattedPredictedAmount}.

Perubahannya ${prediction.changePercentage >= 0 ? "naik" : "turun"} ${Math.abs(prediction.changePercentage).toFixed(1)}% dibanding tren terbaru yang tercatat.`;
  }

  if (isAskingForInsights(message)) {
    const monthlyReport = financeData.getExpenseReport("month");
    const topCategories = financeData.getTopExpenseCategories("month", 1);
    const balanceSummary = financeData.getBalanceSummary();

    const insightLines = [
      `Total saldo saat ini ${balanceSummary.formattedTotalBalance}.`,
      monthlyReport.netBalance >= 0
        ? `Arus kas bulan ini positif ${monthlyReport.formattedNetBalance}.`
        : `Arus kas bulan ini negatif ${monthlyReport.formattedNetBalance}.`,
    ];

    if (topCategories[0]) {
      insightLines.push(
        `Pengeluaran terbesar ada di kategori ${topCategories[0].category} sebesar ${topCategories[0].formattedAmount}.`,
      );
    }

    insightLines.push(
      monthlyReport.netBalance >= 0
        ? "Pola saat ini cukup sehat, tetap jaga konsistensi pencatatan transaksi."
        : "Ada sinyal untuk lebih menekan pengeluaran atau menambah pemasukan bulan ini.",
    );

    return insightLines.join("\n");
  }

  return null;
};

const buildLocalFallbackResponse = (
  message: string,
  financeSummary?: string | null,
): string => {
  const normalizedMessage = normalizeText(message);
  const hasFinanceData = Boolean(financeSummary);
  const dataAwareResponse = buildDataAwareFallbackResponse(normalizedMessage);

  if (!normalizedMessage) {
    return "Silakan tulis pertanyaan Anda, misalnya cara tambah transaksi, melihat laporan, atau meminta rangkuman keuangan bulan ini.";
  }

  if (dataAwareResponse) {
    return dataAwareResponse;
  }

  if (
    normalizedMessage.includes("tambah transaksi") ||
    normalizedMessage.includes("menambahkan transaksi") ||
    normalizedMessage.includes("catat transaksi")
  ) {
    return `Cara menambahkan transaksi di FinFlow:
1. Buka menu atau tab Tambah Transaksi.
2. Pilih jenis transaksi: pemasukan atau pengeluaran.
3. Isi nominal, kategori, tanggal, akun, dan deskripsi bila perlu.
4. Simpan transaksi agar dashboard dan laporan langsung ikut terbarui.

Kalau mau, Anda juga bisa tanya saya cara mencatat transfer antar akun.`;
  }

  if (
    normalizedMessage.includes("laporan") ||
    normalizedMessage.includes("report") ||
    normalizedMessage.includes("analitik") ||
    normalizedMessage.includes("analytics")
  ) {
    return `Untuk melihat laporan keuangan di FinFlow, buka bagian Laporan Keuangan atau Analitik. Di sana Anda bisa melihat total pemasukan, total pengeluaran, saldo bersih, grafik tren, dan kategori pengeluaran teratas berdasarkan periode yang dipilih.`;
  }

  if (
    normalizedMessage.includes("saldo") ||
    normalizedMessage.includes("pengeluaran") ||
    normalizedMessage.includes("pemasukan") ||
    normalizedMessage.includes("rangkuman") ||
    normalizedMessage.includes("ringkasan") ||
    normalizedMessage.includes("insight")
  ) {
    if (hasFinanceData) {
      return `Saya belum bisa menyusun jawaban AI yang lengkap saat ini, tetapi data keuangan Anda sudah tersedia di aplikasi. Coba buka Dashboard untuk melihat saldo dan ringkasan utama, atau buka Analitik/Laporan untuk detail pemasukan, pengeluaran, dan kategori teratas.`;
    }

    return `Saat ini saya belum menerima data keuangan Anda dari aplikasi, jadi saya belum bisa memberi angka yang akurat. Anda bisa membuka Dashboard untuk cek saldo ringkas, atau Laporan/Analitik untuk melihat pemasukan, pengeluaran, dan tren per periode.`;
  }

  if (
    normalizedMessage.includes("transfer") ||
    normalizedMessage.includes("pindah dana") ||
    normalizedMessage.includes("antar akun")
  ) {
    return `Untuk transfer dana antar akun di FinFlow:
1. Buka fitur Transfer Dana.
2. Pilih akun sumber dan akun tujuan.
3. Masukkan nominal transfer.
4. Simpan agar saldo kedua akun langsung diperbarui.`;
  }

  if (
    normalizedMessage.includes("kategori") ||
    normalizedMessage.includes("category")
  ) {
    return `FinFlow menyediakan kategori default untuk pengeluaran seperti Transportasi, Makan & Minum, Tagihan, Hiburan, dan lainnya, serta kategori pemasukan seperti Gaji, Freelance, Bonus, dan Usaha. Anda juga bisa mengelola kategori kustom dari menu Pengaturan bila fitur itu tersedia di tampilan Anda.`;
  }

  return `Saya siap bantu soal penggunaan FinFlow dan keuangan pribadi. Anda bisa tanya tentang cara tambah transaksi, melihat laporan, transfer antar akun, kategori, atau meminta rangkuman kondisi keuangan Anda.`;
};

// Fungsi untuk mengirim pesan ke Gemini dan mendapatkan respons
export const getChatResponse = async (message: string) => {
  const sanitizedMessage = message.trim();

  if (!sanitizedMessage) {
    return buildLocalFallbackResponse("");
  }

  const financeSummary = generateFinanceSummary();

  if (!geminiApiKey) {
    return buildLocalFallbackResponse(sanitizedMessage, financeSummary);
  }

  try {
    const model = getGeminiModel();

    // Simpan riwayat chat di localStorage jika tersedia
    let chatHistory: Array<{ sender: string; text: string; timestamp: string }> = [];
    try {
      const savedHistory = localStorage.getItem('finflow_chat_history');
      if (savedHistory) {
        chatHistory = JSON.parse(savedHistory);
      }
    } catch (error) {
      console.log('Tidak dapat mengakses localStorage:', error);
    }
    
    // Batasi riwayat chat yang disimpan (maksimal 10 interaksi terakhir)
    const limitedHistory = chatHistory.slice(-10);
    
    // Konversi riwayat chat ke format yang dibutuhkan Gemini
    const formattedHistory = limitedHistory.map((item: { sender: string; text: string }) => ({
      role: item.sender === 'user' ? 'user' : 'model',
      parts: [{ text: item.text }]
    }));

    let finalHistory = [];
    if (formattedHistory.length > 0) {
      if (formattedHistory[0].role !== 'user') {
        finalHistory = [
          {
            role: "user",
            parts: [{ text: "Perkenalkan dirimu sebagai asisten keuangan FinFlow" }],
          },
          ...formattedHistory
        ];
      } else {
        finalHistory = formattedHistory;
      }
    } else {
      finalHistory = [
        {
          role: "user",
          parts: [{ text: "Perkenalkan dirimu sebagai asisten keuangan FinFlow" }],
        }
      ];
    }

    const chat = model.startChat({
      history: finalHistory,
      generationConfig: {
        maxOutputTokens: 800,
        temperature: 0.35,
      },
    });

    let fullPrompt = `Jawab pertanyaan pengguna berdasarkan konteks FinFlow berikut.`;

    if (financeSummary) {
      fullPrompt += `\n\n[FINANCE DATA]\n${financeSummary}\n[/FINANCE DATA]`;
    } else {
      fullPrompt += `\n\n[FINANCE DATA]\nData keuangan pengguna belum tersedia saat ini.\n[/FINANCE DATA]`;
    }

    fullPrompt += `\n\n[USER QUERY]\n${sanitizedMessage}\n[/USER QUERY]\n\nBerikan jawaban final yang langsung membantu pengguna.`;

    const result = await chat.sendMessage(fullPrompt);
    const response = result.response;
    const responseText = response.text().trim();

    if (!responseText) {
      return buildLocalFallbackResponse(sanitizedMessage, financeSummary);
    }
    
    // Simpan interaksi baru ke localStorage
    try {
      const newUserMessage = { sender: 'user', text: sanitizedMessage, timestamp: new Date() };
      const newBotMessage = { sender: 'bot', text: responseText, timestamp: new Date() };
      
      const updatedHistory = [...limitedHistory, newUserMessage, newBotMessage];
      localStorage.setItem('finflow_chat_history', JSON.stringify(updatedHistory));
    } catch (error) {
      console.log('Tidak dapat menyimpan ke localStorage:', error);
    }
    
    return responseText;
  } catch (error) {
    console.error("Error getting chat response:", error);
    return buildLocalFallbackResponse(sanitizedMessage, financeSummary);
  }
}; 
