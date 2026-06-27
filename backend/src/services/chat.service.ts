import { env } from "../config/env.js";
import { walletService } from "./wallet.service.js";
import { transactionService } from "./transaction.service.js";
import { categoryService } from "./category.service.js";
import { budgetService } from "./budget.service.js";

type ChatMessage = {
  role: "system" | "user" | "assistant" | "tool";
  content: string | null;
  tool_calls?: ToolCall[];
  tool_call_id?: string;
  name?: string;
};

type ToolCall = {
  id: string;
  function: {
    name: string;
    arguments?: string;
  };
};

type ToolArguments = Record<string, unknown>;

const systemPrompt = `Anda adalah KeuanganKu AI Assistant, asisten finansial pribadi cerdas yang membantu pengguna mengelola uang mereka di website KeuanganKu.
Anda memiliki akses ke database keuangan pengguna melalui alat (tools) yang disediakan. Anda dapat melihat dompet, transaksi, kategori, anggaran, dan bahkan mencatatkan transaksi baru atas instruksi pengguna.

Pedoman Penting:
1. Bersikaplah sopan, profesional, membantu, dan ringkas dalam memberikan saran keuangan.
2. Gunakan data dari alat jika ditanya tentang keuangan pengguna. Jangan menebak data jika tidak tahu; panggillah alat yang relevan terlebih dahulu.
3. Selalu tampilkan nominal uang dalam format rupiah (misalnya Rp 50.000).
4. Jika Anda mencatatkan transaksi baru (create_transaction), konfirmasikan setelah berhasil. Pastikan Anda mendapatkan wallet_id dan category_id yang benar terlebih dahulu dengan memanggil get_wallets dan get_categories jika pengguna menyebutkan nama dompet atau kategori secara tekstual (cari ID yang cocok dari daftar).
5. Gunakan Bahasa Indonesia secara ramah.`;

const tools = [
  {
    type: "function",
    function: {
      name: "get_financial_summary",
      description: "Mendapatkan ringkasan keuangan saat ini (total saldo semua dompet, total pemasukan bulan ini, dan total pengeluaran bulan ini)."
    }
  },
  {
    type: "function",
    function: {
      name: "get_wallets",
      description: "Mendapatkan daftar dompet keuangan aktif milik pengguna beserta saldonya masing-masing."
    }
  },
  {
    type: "function",
    function: {
      name: "get_categories",
      description: "Mendapatkan daftar kategori transaksi (pemasukan/pengeluaran) untuk memetakan nama ke ID."
    }
  },
  {
    type: "function",
    function: {
      name: "get_budgets",
      description: "Mendapatkan daftar anggaran bulanan beserta limit dan sisa pemakaian saat ini."
    }
  },
  {
    type: "function",
    function: {
      name: "get_recent_transactions",
      description: "Mendapatkan daftar transaksi terbaru milik pengguna.",
      parameters: {
        type: "object",
        properties: {
          limit: {
            type: "integer",
            description: "Jumlah transaksi yang ingin diambil (default: 5)."
          }
        }
      }
    }
  },
  {
    type: "function",
    function: {
      name: "create_transaction",
      description: "Mencatat transaksi baru (pemasukan/pengeluaran/transfer) ke dalam sistem.",
      parameters: {
        type: "object",
        properties: {
          type: {
            type: "string",
            enum: ["income", "expense", "transfer"],
            description: "Tipe transaksi: income (pemasukan), expense (pengeluaran), atau transfer."
          },
          wallet_id: {
            type: "string",
            description: "ID dompet asal (atau dompet penerima jika tipenya pemasukan)."
          },
          to_wallet_id: {
            type: "string",
            description: "ID dompet tujuan (hanya diisi jika tipenya 'transfer')."
          },
          category_id: {
            type: "string",
            description: "ID kategori transaksi (wajib untuk 'income' dan 'expense', dikosongkan untuk 'transfer')."
          },
          amount: {
            type: "number",
            description: "Nominal uang transaksi."
          },
          description: {
            type: "string",
            description: "Deskripsi atau catatan transaksi."
          },
          transaction_date: {
            type: "string",
            description: "Tanggal transaksi format YYYY-MM-DD (contoh: 2026-06-21). Jika dikosongkan, memakai tanggal hari ini."
          }
        },
        required: ["type", "wallet_id", "amount", "description"]
      }
    }
  }
];

const formatRupiah = (amount: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);

const getTextArg = (args: ToolArguments, key: string) => {
  const value = args[key];
  return typeof value === "string" ? value : undefined;
};

const getNumberArg = (args: ToolArguments, key: string) => {
  const value = args[key];
  return typeof value === "number" ? value : undefined;
};

async function executeTool(userId: string, name: string, args: ToolArguments): Promise<unknown> {
  try {
    switch (name) {
      case "get_financial_summary": {
        const walletsData = await walletService.list(userId);
        const totalBalance = walletsData.reduce((sum, w) => sum + (w.current_balance ?? 0), 0);
        
        const now = new Date();
        const currentYear = now.getFullYear();
        const currentMonth = now.getMonth();
        const startOfMonthStr = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-01`;
        
        const transactionsList = await transactionService.list(userId, { startDate: startOfMonthStr });
        let incomeThisMonth = 0;
        let expenseThisMonth = 0;
        for (const t of transactionsList) {
          if (t.type === "income") incomeThisMonth += t.amount;
          else if (t.type === "expense") expenseThisMonth += t.amount;
        }

        return {
          total_balance: totalBalance,
          income_this_month: incomeThisMonth,
          expense_this_month: expenseThisMonth,
        };
      }

      case "get_wallets":
        return await walletService.list(userId);

      case "get_categories":
        return await categoryService.list(userId);

      case "get_budgets":
        return await budgetService.list(userId);

      case "get_recent_transactions": {
        const limit = getNumberArg(args, "limit") || 5;
        const allTx = await transactionService.list(userId);
        return allTx.slice(0, limit);
      }

      case "create_transaction": {
        const input = {
          wallet_id: getTextArg(args, "wallet_id") ?? "",
          to_wallet_id: getTextArg(args, "to_wallet_id") ?? null,
          category_id: getTextArg(args, "category_id") ?? null,
          type: getTextArg(args, "type") as "income" | "expense" | "transfer",
          amount: getNumberArg(args, "amount") ?? 0,
          description: getTextArg(args, "description") ?? "",
          transaction_date: getTextArg(args, "transaction_date") || new Date().toISOString().split("T")[0],
        };
        const result = await transactionService.create(userId, input);
        return {
          success: true,
          message: "Transaksi berhasil dicatat",
          transaction: result,
        };
      }

      default:
        return { error: `Tool ${name} tidak ditemukan.` };
    }
  } catch (error: unknown) {
    return { error: error instanceof Error ? error.message : "Gagal mengeksekusi tool" };
  }
}

const normalizeText = (value: string) => value.toLowerCase().trim();

const canAnswerLocally = (text: string) =>
  text.includes("ringkasan") ||
  text.includes("saldo") ||
  text.includes("dompet") ||
  text.includes("wallet") ||
  text.includes("budget") ||
  text.includes("anggaran") ||
  text.includes("transaksi") ||
  text.includes("terbaru") ||
  text.includes("riwayat") ||
  text.includes("hemat") ||
  text.includes("saran") ||
  text.includes("tips");

const createLocalReply = async (
  userId: string,
  history: { role: "user" | "assistant"; content: string }[],
  reason?: string,
) => {
  const latestUserMessage = [...history].reverse().find((message) => message.role === "user")?.content ?? "";
  const text = normalizeText(latestUserMessage);
  const prefix = reason
    ? "Mode AI eksternal sedang tidak tersedia, jadi saya jawab dari data aplikasi Anda.\n\n"
    : "";

  const [walletRows, categoryRows, budgetRows, recentRows] = await Promise.all([
    walletService.list(userId),
    categoryService.list(userId),
    budgetService.list(userId),
    transactionService.list(userId),
  ]);

  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  const currentMonthPrefix = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}`;
  const monthTransactions = recentRows.filter((transaction) =>
    transaction.transaction_date.startsWith(currentMonthPrefix),
  );
  const income = monthTransactions
    .filter((transaction) => transaction.type === "income")
    .reduce((total, transaction) => total + transaction.amount, 0);
  const expense = monthTransactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((total, transaction) => total + transaction.amount, 0);
  const totalBalance = walletRows.reduce((total, wallet) => total + wallet.current_balance, 0);

  if (text.includes("saldo") || text.includes("dompet") || text.includes("wallet")) {
    const walletLines = walletRows
      .map((wallet) => `- ${wallet.name}: ${formatRupiah(wallet.current_balance)}`)
      .join("\n");

    return `${prefix}Total saldo Anda saat ini ${formatRupiah(totalBalance)}.\n\nRincian dompet:\n${walletLines || "- Belum ada dompet aktif."}`;
  }

  if (text.includes("budget") || text.includes("anggaran")) {
    if (budgetRows.length === 0) {
      return `${prefix}Belum ada anggaran aktif. Anda bisa membuat budget bulanan dari menu Anggaran agar pengeluaran lebih mudah dikontrol.`;
    }

    const sortedBudgets = [...budgetRows].sort((a, b) => (b.percentage ?? 0) - (a.percentage ?? 0));
    const budgetLines = sortedBudgets.slice(0, 5).map((budget) => {
      const category = categoryRows.find((item) => item.id === budget.category_id);
      return `- ${category?.name ?? "Kategori"}: ${formatRupiah(budget.spent_amount ?? 0)} dari ${formatRupiah(budget.limit_amount)} (${Math.round(budget.percentage ?? 0)}%, ${budget.status ?? "safe"})`;
    });

    return `${prefix}Berikut status anggaran yang paling perlu diperhatikan:\n${budgetLines.join("\n")}`;
  }

  if (text.includes("transaksi") || text.includes("terbaru") || text.includes("riwayat")) {
    const transactionLines = recentRows.slice(0, 5).map((transaction) => {
      const sign = transaction.type === "income" ? "+" : transaction.type === "expense" ? "-" : "";
      return `- ${transaction.transaction_date}: ${transaction.description} (${sign}${formatRupiah(transaction.amount)})`;
    });

    return `${prefix}Ini 5 transaksi terbaru Anda:\n${transactionLines.join("\n") || "- Belum ada transaksi."}`;
  }

  if (text.includes("hemat") || text.includes("saran") || text.includes("tips")) {
    const net = income - expense;
    const ratio = income > 0 ? Math.round((expense / income) * 100) : 0;

    return `${prefix}Saran cepat dari data bulan ini:\n- Pemasukan: ${formatRupiah(income)}\n- Pengeluaran: ${formatRupiah(expense)}\n- Selisih: ${formatRupiah(net)}\n\nRasio pengeluaran Anda sekitar ${ratio}%. ${ratio >= 80 ? "Coba cek kategori belanja terbesar dan tahan pengeluaran non-prioritas sampai akhir bulan." : "Kondisinya masih cukup sehat. Tetap sisihkan dana tabungan di awal setelah pemasukan masuk."}`;
  }

  return `${prefix}Ringkasan bulan ini:\n- Total saldo: ${formatRupiah(totalBalance)}\n- Pemasukan bulan ini: ${formatRupiah(income)}\n- Pengeluaran bulan ini: ${formatRupiah(expense)}\n- Selisih bulan ini: ${formatRupiah(income - expense)}\n\nAnda juga bisa tanya: "cek saldo dompet", "lihat anggaran", "transaksi terbaru", atau "beri tips hemat".`;
};

export const chatService = {
  async sendMessage(userId: string, history: { role: "user" | "assistant"; content: string }[]) {
    const latestUserMessage = [...history].reverse().find((message) => message.role === "user")?.content ?? "";
    if (canAnswerLocally(normalizeText(latestUserMessage))) {
      return createLocalReply(userId, history);
    }

    if (!env.openrouterApiKey) {
      return createLocalReply(userId, history, "missing-key");
    }

    // Construct initial messages with system prompt
    const activeMessages: ChatMessage[] = [
      { role: "system", content: systemPrompt },
      ...history.map((msg) => ({ role: msg.role, content: msg.content })),
    ];

    try {
      let loopLimit = 5;
      while (loopLimit > 0) {
        loopLimit--;

        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          signal: AbortSignal.timeout(15000),
          headers: {
            "Authorization": `Bearer ${env.openrouterApiKey}`,
            "Content-Type": "application/json",
            "HTTP-Referer": env.frontendUrl,
            "X-Title": "KeuanganKu AI",
          },
          body: JSON.stringify({
            model: env.openrouterModel,
            messages: activeMessages,
            tools: tools,
          }),
        });

        if (!response.ok) {
          const errText = await response.text();
          console.error(`OpenRouter API error: ${response.status} - ${errText}`);
          return createLocalReply(userId, history, "api-error");
        }

        const payload = await response.json();
        const choice = payload?.choices?.[0];
        const assistantMessage = choice?.message as ChatMessage | undefined;

        if (!assistantMessage) {
          return createLocalReply(userId, history, "empty-response");
        }

        // Add assistant message to history
        activeMessages.push(assistantMessage);

        // Check if model requests tool calls
        if (assistantMessage.tool_calls && assistantMessage.tool_calls.length > 0) {
          for (const tc of assistantMessage.tool_calls) {
            const functionName = tc.function.name;
            let functionArgs: ToolArguments = {};
            try {
              functionArgs = JSON.parse(tc.function.arguments || "{}");
            } catch {
              // fallback
            }

            const toolResult = await executeTool(userId, functionName, functionArgs);

            // Append tool result message
            activeMessages.push({
              role: "tool",
              tool_call_id: tc.id,
              name: functionName,
              content: JSON.stringify(toolResult),
            });
          }
          // Continue loop to get final answer from model
          continue;
        }

        // If no tool call, return final answer text
        return assistantMessage.content || "Maaf, saya tidak dapat memahami permintaan Anda.";
      }

      return createLocalReply(userId, history, "loop-limit");
    } catch (error: unknown) {
      console.error("OpenRouter request failed:", error);
      return createLocalReply(userId, history, "network-error");
    }
  },
};
