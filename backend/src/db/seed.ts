import { and, eq } from "drizzle-orm";
import { auth } from "../auth.js";
import { assertEnv } from "../config/env.js";
import { db, pool } from "./index.js";
import {
  account,
  budgets,
  categories,
  session,
  transactions,
  user,
  userSettings,
  verification,
  wallets,
} from "./schema.js";

assertEnv();

const demoUser = {
  name: "Ilham Saputra",
  email: "ilham@keuanganku.com",
  password: "password123",
};

const currentDate = new Date();
const currentYear = currentDate.getFullYear();
const currentMonth = currentDate.getMonth();

const dateForDay = (day: number) => {
  const date = new Date(currentYear, currentMonth, day);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const dateDay = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${dateDay}`;
};

const seed = async () => {
  console.log("Seeding demo data...");

  await resetDemoUser();
  const userId = await createDemoUser();

  const walletList = [
    {
      id: crypto.randomUUID(),
      userId,
      name: "Cash Harian",
      type: "cash",
      initialBalance: 750_000,
    },
    {
      id: crypto.randomUUID(),
      userId,
      name: "Bank BCA",
      type: "bank",
      initialBalance: 4_500_000,
    },
    {
      id: crypto.randomUUID(),
      userId,
      name: "GoPay",
      type: "e-wallet",
      initialBalance: 300_000,
    },
    {
      id: crypto.randomUUID(),
      userId,
      name: "Tabungan Masa Depan",
      type: "savings",
      initialBalance: 7_000_000,
    },
  ];

  await db.insert(wallets).values(walletList);

  const wallet = Object.fromEntries(walletList.map((item) => [item.name, item]));

  const categoryList = [
    {
      id: crypto.randomUUID(),
      userId,
      name: "Gaji Bulanan",
      type: "income",
      icon: "Cardholder",
      color: "bg-emerald-500",
    },
    {
      id: crypto.randomUUID(),
      userId,
      name: "Freelance",
      type: "income",
      icon: "Laptop",
      color: "bg-teal-500",
    },
    {
      id: crypto.randomUUID(),
      userId,
      name: "Bonus",
      type: "income",
      icon: "Gift",
      color: "bg-indigo-500",
    },
    {
      id: crypto.randomUUID(),
      userId,
      name: "Makanan",
      type: "expense",
      icon: "CookingPot",
      color: "bg-rose-500",
    },
    {
      id: crypto.randomUUID(),
      userId,
      name: "Transportasi",
      type: "expense",
      icon: "Car",
      color: "bg-amber-500",
    },
    {
      id: crypto.randomUUID(),
      userId,
      name: "Belanja Bulanan",
      type: "expense",
      icon: "ShoppingCart",
      color: "bg-sky-500",
    },
    {
      id: crypto.randomUUID(),
      userId,
      name: "Tagihan",
      type: "expense",
      icon: "Lightning",
      color: "bg-blue-500",
    },
    {
      id: crypto.randomUUID(),
      userId,
      name: "Hiburan",
      type: "expense",
      icon: "Ticket",
      color: "bg-violet-500",
    },
    {
      id: crypto.randomUUID(),
      userId,
      name: "Pendidikan",
      type: "expense",
      icon: "BookOpen",
      color: "bg-purple-500",
    },
  ];

  await db.insert(categories).values(categoryList);

  const category = Object.fromEntries(categoryList.map((item) => [item.name, item]));

  await db.insert(transactions).values([
    {
      userId,
      walletId: wallet["Bank BCA"].id,
      categoryId: category["Gaji Bulanan"].id,
      type: "income",
      amount: 8_500_000,
      description: "Gaji pokok bulan ini",
      transactionDate: dateForDay(1),
    },
    {
      userId,
      walletId: wallet["Bank BCA"].id,
      categoryId: category["Tagihan"].id,
      type: "expense",
      amount: 1_150_000,
      description: "Listrik, air, internet, dan langganan",
      transactionDate: dateForDay(2),
    },
    {
      userId,
      walletId: wallet["Bank BCA"].id,
      toWalletId: wallet["GoPay"].id,
      type: "transfer",
      amount: 650_000,
      description: "Top up GoPay untuk transport dan makan",
      transactionDate: dateForDay(3),
    },
    {
      userId,
      walletId: wallet["GoPay"].id,
      categoryId: category["Transportasi"].id,
      type: "expense",
      amount: 185_000,
      description: "MRT, ojek online, dan parkir",
      transactionDate: dateForDay(4),
    },
    {
      userId,
      walletId: wallet["Cash Harian"].id,
      categoryId: category["Makanan"].id,
      type: "expense",
      amount: 265_000,
      description: "Makan siang dan kopi beberapa hari",
      transactionDate: dateForDay(5),
    },
    {
      userId,
      walletId: wallet["Bank BCA"].id,
      categoryId: category["Belanja Bulanan"].id,
      type: "expense",
      amount: 1_450_000,
      description: "Belanja kebutuhan rumah bulanan",
      transactionDate: dateForDay(7),
    },
    {
      userId,
      walletId: wallet["Bank BCA"].id,
      categoryId: category["Freelance"].id,
      type: "income",
      amount: 2_250_000,
      description: "Pembayaran project landing page",
      transactionDate: dateForDay(9),
    },
    {
      userId,
      walletId: wallet["GoPay"].id,
      categoryId: category["Makanan"].id,
      type: "expense",
      amount: 320_000,
      description: "Makan malam dan delivery",
      transactionDate: dateForDay(10),
    },
    {
      userId,
      walletId: wallet["Bank BCA"].id,
      toWalletId: wallet["Tabungan Masa Depan"].id,
      type: "transfer",
      amount: 1_750_000,
      description: "Setoran tabungan awal bulan",
      transactionDate: dateForDay(11),
    },
    {
      userId,
      walletId: wallet["Cash Harian"].id,
      categoryId: category["Hiburan"].id,
      type: "expense",
      amount: 420_000,
      description: "Bioskop dan makan akhir pekan",
      transactionDate: dateForDay(13),
    },
    {
      userId,
      walletId: wallet["Bank BCA"].id,
      categoryId: category["Pendidikan"].id,
      type: "expense",
      amount: 650_000,
      description: "Kursus online dan buku",
      transactionDate: dateForDay(15),
    },
    {
      userId,
      walletId: wallet["Bank BCA"].id,
      categoryId: category["Bonus"].id,
      type: "income",
      amount: 1_000_000,
      description: "Bonus performa kecil",
      transactionDate: dateForDay(17),
    },
    {
      userId,
      walletId: wallet["GoPay"].id,
      categoryId: category["Transportasi"].id,
      type: "expense",
      amount: 240_000,
      description: "Transport minggu kedua",
      transactionDate: dateForDay(18),
    },
    {
      userId,
      walletId: wallet["Bank BCA"].id,
      categoryId: category["Makanan"].id,
      type: "expense",
      amount: 530_000,
      description: "Groceries tambahan dan makan keluarga",
      transactionDate: dateForDay(20),
    },
    {
      userId,
      walletId: wallet["Bank BCA"].id,
      categoryId: category["Hiburan"].id,
      type: "expense",
      amount: 350_000,
      description: "Streaming, game, dan rekreasi ringan",
      transactionDate: dateForDay(22),
    },
    {
      userId,
      walletId: wallet["Bank BCA"].id,
      categoryId: category["Belanja Bulanan"].id,
      type: "expense",
      amount: 780_000,
      description: "Perlengkapan rumah dan toiletries",
      transactionDate: dateForDay(24),
    },
    {
      userId,
      walletId: wallet["Bank BCA"].id,
      categoryId: category["Freelance"].id,
      type: "income",
      amount: 1_300_000,
      description: "Retainer maintenance website",
      transactionDate: dateForDay(25),
    },
    {
      userId,
      walletId: wallet["Cash Harian"].id,
      categoryId: category["Makanan"].id,
      type: "expense",
      amount: 410_000,
      description: "Pengeluaran makan akhir bulan",
      transactionDate: dateForDay(27),
    },
  ]);

  await db.insert(budgets).values([
    {
      userId,
      categoryId: category["Makanan"].id,
      month: currentMonth,
      year: currentYear,
      limitAmount: 1_750_000,
    },
    {
      userId,
      categoryId: category["Transportasi"].id,
      month: currentMonth,
      year: currentYear,
      limitAmount: 600_000,
    },
    {
      userId,
      categoryId: category["Belanja Bulanan"].id,
      month: currentMonth,
      year: currentYear,
      limitAmount: 2_400_000,
    },
    {
      userId,
      categoryId: category["Hiburan"].id,
      month: currentMonth,
      year: currentYear,
      limitAmount: 900_000,
    },
    {
      userId,
      categoryId: category["Pendidikan"].id,
      month: currentMonth,
      year: currentYear,
      limitAmount: 800_000,
    },
  ]);

  await db.insert(userSettings).values({
    id: crypto.randomUUID(),
    userId,
    currency: "IDR",
    budgetCycleStart: 1,
  });

  console.log("Seed complete.");
  console.log(`Email: ${demoUser.email}`);
  console.log(`Password: ${demoUser.password}`);
  console.log("Income bulan ini: 13.050.000");
  console.log("Expense bulan ini: 6.750.000");
  console.log("Transfer dibuat untuk menghidupkan saldo antar dompet.");
};

const resetDemoUser = async () => {
  const [existingUser] = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.email, demoUser.email))
    .limit(1);

  const userId = existingUser?.id;

  if (userId) {
    await db.delete(transactions).where(eq(transactions.userId, userId));
    await db.delete(budgets).where(eq(budgets.userId, userId));
    await db.delete(categories).where(eq(categories.userId, userId));
    await db.delete(wallets).where(eq(wallets.userId, userId));
    await db.delete(userSettings).where(eq(userSettings.userId, userId));
    await db.delete(session).where(eq(session.userId, userId));
    await db.delete(account).where(eq(account.userId, userId));
    await db.delete(user).where(and(eq(user.id, userId), eq(user.email, demoUser.email)));
  }

  await db.delete(verification).where(eq(verification.identifier, demoUser.email));
};

const createDemoUser = async () => {
  const result = await auth.api.signUpEmail({
    body: {
      name: demoUser.name,
      email: demoUser.email,
      password: demoUser.password,
    },
  });

  const createdUserId = result.user.id;

  await db.update(user).set({ emailVerified: true }).where(eq(user.id, createdUserId));

  return createdUserId;
};

seed()
  .catch((error: unknown) => {
    console.error("Seed failed.");
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => {
    void pool.end();
  });
