import { generateFinanceSummary, getFinanceData } from "./financeDataProvider";
import { supabase } from "./supabase";

// FinFlow Assistant client.
//
// The AI provider key lives only as a Supabase Edge Function secret
// (BARISKA_API_KEY). The browser calls the `finflow-assistant` function with
// the signed-in user's JWT; see supabase/functions/finflow-assistant/.
// When the function is not deployed/configured yet, local finance answers
// below keep the assistant useful.

type HistoryTurn = { role: "user" | "assistant"; content: string };

const normalizeText = (text: string) => text.toLowerCase().trim();

const tryGetFinanceData = () => {
  try {
    return getFinanceData();
  } catch {
    return null;
  }
};

const tryFinanceSummary = (): string | null => {
  try {
    return generateFinanceSummary();
  } catch {
    return null;
  }
};

const buildDataAwareFallbackResponse = (message: string): string | null => {
  const financeData = tryGetFinanceData();
  if (!financeData) return null;

  if (
    message.includes("saldo") ||
    message.includes("balance") ||
    message.includes("uang saya") ||
    message.includes("total uang")
  ) {
    const balanceSummary = financeData.getBalanceSummary();
    const topAccounts = balanceSummary.accounts
      .slice(0, 3)
      .map(
        (account) =>
          `${account.name}: ${account.balance >= 0 ? "" : "-"}Rp ${Math.abs(account.balance).toLocaleString("id-ID")}`,
      )
      .join("\n");
    return `Total saldo Anda saat ini adalah ${balanceSummary.formattedTotalBalance}.\n\nRingkasan akun:\n${topAccounts || "- Belum ada akun yang tercatat"}`;
  }

  if (
    message.includes("rangkuman") ||
    message.includes("ringkasan") ||
    message.includes("summary") ||
    (message.includes("bulan ini") &&
      (message.includes("pengeluaran") ||
        message.includes("pemasukan") ||
        message.includes("keuangan")))
  ) {
    const monthlyReport = financeData.getExpenseReport("month");
    return `Ringkasan keuangan bulan ini:\n- Pemasukan: ${monthlyReport.formattedTotalIncome}\n- Pengeluaran: ${monthlyReport.formattedTotalExpenses}\n- Saldo bersih: ${monthlyReport.formattedNetBalance}\n\nKesimpulannya, kondisi bulan ini ${monthlyReport.netBalance >= 0 ? "masih positif" : "sedang defisit"} berdasarkan transaksi yang sudah tercatat.`;
  }

  if (
    (message.includes("kategori") &&
      (message.includes("terbesar") || message.includes("teratas"))) ||
    message.includes("pengeluaran terbesar")
  ) {
    const topCategories = financeData.getTopExpenseCategories("month", 3);
    if (topCategories.length === 0) {
      return "Belum ada data pengeluaran bulan ini, jadi saya belum bisa menentukan kategori pengeluaran terbesar.";
    }
    const topCategory = topCategories[0];
    const otherCategories = topCategories
      .slice(1)
      .map(
        (category, index) =>
          `${index + 2}. ${category.category}: ${category.formattedAmount}`,
      )
      .join("\n");
    return `Kategori pengeluaran terbesar bulan ini adalah ${topCategory.category} sebesar ${topCategory.formattedAmount} (${topCategory.percentage.toFixed(1)}% dari total pengeluaran).${otherCategories ? `\nKategori lain yang juga dominan:\n${otherCategories}` : ""}`;
  }

  if (
    message.includes("prediksi") ||
    message.includes("bulan depan") ||
    message.includes("forecast")
  ) {
    const prediction = financeData.getPredictedExpenses();
    if (
      !Number.isFinite(prediction.predictedAmount) ||
      prediction.predictedAmount <= 0
    ) {
      return "Data saat ini belum cukup untuk membuat prediksi pengeluaran bulan depan yang meyakinkan.";
    }
    return `Prediksi pengeluaran bulan depan sekitar ${prediction.formattedPredictedAmount}.\n\nPerubahannya ${prediction.changePercentage >= 0 ? "naik" : "turun"} ${Math.abs(prediction.changePercentage).toFixed(1)}% dibanding tren terbaru yang tercatat.`;
  }

  if (
    message.includes("insight") ||
    message.includes("analisis") ||
    message.includes("kondisi keuangan") ||
    message.includes("saran keuangan")
  ) {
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

const buildLocalFallbackResponse = (message: string): string => {
  const normalizedMessage = normalizeText(message);

  if (!normalizedMessage) {
    return "Silakan tulis pertanyaan Anda — soal FinFlow, keuangan pribadi, atau topik lain yang ingin Anda tanyakan.";
  }

  const dataAwareResponse = buildDataAwareFallbackResponse(normalizedMessage);
  if (dataAwareResponse) return dataAwareResponse;

  if (
    normalizedMessage.includes("tambah transaksi") ||
    normalizedMessage.includes("menambahkan transaksi") ||
    normalizedMessage.includes("catat transaksi")
  ) {
    return `Cara mencatat transaksi di FinFlow:
1. Ketuk tombol Tambah (atau menu Tambah Transaksi).
2. Pilih Pengeluaran atau Pemasukan, lalu isi jumlah — bisa pakai chip nominal cepat.
3. Pilih kategori dan akun (akun terakhir dipakai otomatis terpilih).
4. Deskripsi dan tanggal bersifat opsional. Simpan, selesai.`;
  }

  if (
    normalizedMessage.includes("laporan") ||
    normalizedMessage.includes("report") ||
    normalizedMessage.includes("analitik") ||
    normalizedMessage.includes("analytics")
  ) {
    return "Buka menu Laporan untuk total pemasukan, pengeluaran, saldo bersih, dan grafik per periode. Menu Analitik Cerdas memberi prediksi, perbandingan bulan ke bulan, dan kategori teratas.";
  }

  if (
    normalizedMessage.includes("transfer") ||
    normalizedMessage.includes("pindah dana") ||
    normalizedMessage.includes("antar akun")
  ) {
    return `Untuk transfer dana antar akun:
1. Buka menu Transfer Dana.
2. Pilih akun sumber dan akun tujuan.
3. Masukkan nominal, lalu simpan. Saldo kedua akun langsung diperbarui.`;
  }

  if (
    normalizedMessage.includes("kategori") ||
    normalizedMessage.includes("category")
  ) {
    return "FinFlow punya kategori default seperti Transportasi, Makan & Minum, Tagihan, dan Hiburan untuk pengeluaran, serta Gaji, Freelance, dan Bonus untuk pemasukan. Kategori kustom bisa dikelola dari menu Pengaturan.";
  }

  if (
    normalizedMessage.includes("saldo") ||
    normalizedMessage.includes("pengeluaran") ||
    normalizedMessage.includes("pemasukan") ||
    normalizedMessage.includes("rangkuman") ||
    normalizedMessage.includes("ringkasan") ||
    normalizedMessage.includes("insight")
  ) {
    return "Saya belum bisa membaca data keuangan Anda saat ini. Coba buka Dashboard untuk saldo dan ringkasan utama, atau Laporan/Analitik untuk detail per periode.";
  }

  return "Layanan AI FinFlow Assistant sedang tidak tersedia, jadi saya belum bisa menjawab pertanyaan umum itu. Sementara itu saya tetap bisa bantu soal FinFlow dan data keuangan Anda — misalnya cara catat transaksi, saldo, rangkuman bulan ini, kategori terbesar, atau prediksi pengeluaran.";
};

const readHistory = (): HistoryTurn[] => {
  try {
    const saved = localStorage.getItem("finflow_chat_history");
    if (!saved) return [];
    const parsed = JSON.parse(saved) as Array<{
      sender?: string;
      text?: string;
    }>;
    return parsed
      .filter(
        (item) =>
          (item.sender === "user" || item.sender === "bot") &&
          typeof item.text === "string" &&
          item.text.trim().length > 0,
      )
      .slice(-10)
      .map((item) => ({
        role: item.sender === "user" ? ("user" as const) : ("assistant" as const),
        content: (item.text as string).slice(0, 2000),
      }));
  } catch {
    return [];
  }
};

export const getChatResponse = async (message: string): Promise<string> => {
  const sanitizedMessage = message.trim().slice(0, 2000);
  if (!sanitizedMessage) return buildLocalFallbackResponse("");

  try {
    const { data, error } = await supabase.functions.invoke<{
      reply?: string;
      error?: string;
    }>("finflow-assistant", {
      body: {
        message: sanitizedMessage,
        history: readHistory(),
        financeSummary: tryFinanceSummary(),
      },
    });

    const reply = typeof data?.reply === "string" ? data.reply.trim() : "";
    if (error || !reply) {
      return buildLocalFallbackResponse(sanitizedMessage);
    }
    return reply;
  } catch {
    return buildLocalFallbackResponse(sanitizedMessage);
  }
};
