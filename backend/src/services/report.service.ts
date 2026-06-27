import { and, eq, gte, isNull, lte, type SQL } from "drizzle-orm";
import ExcelJS from "exceljs";
import PDFDocument from "pdfkit";
import { db } from "../db/index.js";
import { categories, transactions, wallets } from "../db/schema.js";
import { serializeCategory, serializeTransaction } from "../utils/serialize.js";

type ReportQuery = {
  startDate?: string;
  endDate?: string;
};

const getDefaultPeriod = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const start = new Date(year, month, 1);
  const end = new Date(year, month + 1, 0);

  return {
    startDate: toDateString(start),
    endDate: toDateString(end),
  };
};

const toDateString = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const resolvePeriod = (query: ReportQuery) => {
  const defaults = getDefaultPeriod();
  return {
    startDate: query.startDate ?? defaults.startDate,
    endDate: query.endDate ?? defaults.endDate,
  };
};

export const reportService = {
  async generate(userId: string, query: ReportQuery = {}) {
    const period = resolvePeriod(query);
    const conditions: SQL[] = [
      eq(transactions.userId, userId),
      isNull(transactions.deletedAt),
      gte(transactions.transactionDate, period.startDate),
      lte(transactions.transactionDate, period.endDate),
    ];

    const [transactionRows, categoryRows, walletRows] = await Promise.all([
      db.select().from(transactions).where(and(...conditions)),
      db
        .select()
        .from(categories)
        .where(and(eq(categories.userId, userId), isNull(categories.deletedAt))),
      db.select().from(wallets).where(and(eq(wallets.userId, userId), isNull(wallets.deletedAt))),
    ]);

    const income = transactionRows
      .filter((transaction) => transaction.type === "income")
      .reduce((total, transaction) => total + transaction.amount, 0);

    const expense = transactionRows
      .filter((transaction) => transaction.type === "expense")
      .reduce((total, transaction) => total + transaction.amount, 0);

    const categoryExpenseMap = new Map<string, number>();
    const dailyMap = new Map<string, { date: string; income: number; expense: number }>();

    for (const transaction of transactionRows) {
      const daily = dailyMap.get(transaction.transactionDate) ?? {
        date: transaction.transactionDate,
        income: 0,
        expense: 0,
      };

      if (transaction.type === "income") daily.income += transaction.amount;
      if (transaction.type === "expense") {
        daily.expense += transaction.amount;
        if (transaction.categoryId) {
          categoryExpenseMap.set(
            transaction.categoryId,
            (categoryExpenseMap.get(transaction.categoryId) ?? 0) + transaction.amount,
          );
        }
      }

      dailyMap.set(transaction.transactionDate, daily);
    }

    const categoryExpenses = [...categoryExpenseMap.entries()]
      .map(([categoryId, amount]) => {
        const category = categoryRows.find((item) => item.id === categoryId);

        return {
          category_id: categoryId,
          category_name: category?.name ?? "Unknown",
          amount,
        };
      })
      .sort((a, b) => b.amount - a.amount);

    return {
      period,
      summary: {
        total_income: income,
        total_expense: expense,
        ending_balance: income - expense,
      },
      chart: [...dailyMap.values()].sort((a, b) => a.date.localeCompare(b.date)),
      category_expenses: categoryExpenses,
      transactions: transactionRows
        .sort((a, b) => b.transactionDate.localeCompare(a.transactionDate))
        .map(serializeTransaction),
      categories: categoryRows.map(serializeCategory),
      wallets: walletRows.map((wallet) => ({
        id: wallet.id,
        name: wallet.name,
        type: wallet.type,
      })),
    };
  },

  async generatePdf(userId: string, query: ReportQuery, profile?: { name?: string; email?: string }) {
    const report = await this.generate(userId, query);

    return new Promise<Buffer>((resolve) => {
      const doc = new PDFDocument({ margin: 48 });
      const chunks: Buffer[] = [];

      doc.on("data", (chunk: Buffer) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));

      doc.fontSize(18).text("Laporan Keuangan", { align: "center" });
      doc.moveDown();
      doc.fontSize(10).text(`Nama: ${profile?.name ?? "-"}`);
      doc.text(`Email: ${profile?.email ?? "-"}`);
      doc.text(`Periode: ${report.period.startDate} sampai ${report.period.endDate}`);
      doc.moveDown();
      doc.fontSize(12).text(`Total Pemasukan: ${report.summary.total_income}`);
      doc.text(`Total Pengeluaran: ${report.summary.total_expense}`);
      doc.text(`Saldo Akhir Periode: ${report.summary.ending_balance}`);
      doc.moveDown();
      doc.fontSize(12).text("Transaksi");
      doc.moveDown(0.5);

      for (const transaction of report.transactions) {
        doc
          .fontSize(9)
          .text(
            `${transaction.transaction_date} | ${transaction.type} | ${transaction.description} | ${transaction.amount}`,
          );
      }

      doc.end();
    });
  },

  async generateExcel(userId: string, query: ReportQuery, profile?: { name?: string; email?: string }) {
    const report = await this.generate(userId, query);
    const workbook = new ExcelJS.Workbook();
    const summary = workbook.addWorksheet("Summary");
    const transactionsSheet = workbook.addWorksheet("Transactions");

    summary.addRows([
      ["Laporan Keuangan"],
      ["Nama", profile?.name ?? "-"],
      ["Email", profile?.email ?? "-"],
      ["Start Date", report.period.startDate],
      ["End Date", report.period.endDate],
      [],
      ["Total Income", report.summary.total_income],
      ["Total Expense", report.summary.total_expense],
      ["Ending Balance", report.summary.ending_balance],
    ]);

    transactionsSheet.columns = [
      { header: "Tanggal", key: "transaction_date", width: 16 },
      { header: "Deskripsi", key: "description", width: 32 },
      { header: "Tipe", key: "type", width: 14 },
      { header: "Nominal", key: "amount", width: 16 },
      { header: "Wallet ID", key: "wallet_id", width: 40 },
      { header: "Category ID", key: "category_id", width: 40 },
    ];
    transactionsSheet.addRows(report.transactions);

    const buffer = await workbook.xlsx.writeBuffer();
    return Buffer.from(buffer);
  },
};
