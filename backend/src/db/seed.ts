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

// Generate YYYY-MM-DD for relative offset days
const dateForOffset = (daysAgo: number) => {
  const date = new Date(currentDate);
  date.setDate(date.getDate() - daysAgo);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const dateDay = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${dateDay}`;
};

const populateUserData = async (userId: string) => {
  // Clear old transactions, budgets, categories, wallets for this user to avoid duplicate primary keys
  await db.delete(transactions).where(eq(transactions.userId, userId));
  await db.delete(budgets).where(eq(budgets.userId, userId));
  await db.delete(categories).where(eq(categories.userId, userId));
  await db.delete(wallets).where(eq(wallets.userId, userId));

  // 1. Insert Wallets
  const walletList = [
    {
      id: crypto.randomUUID(),
      userId,
      name: "Cash Harian",
      type: "cash",
      initialBalance: 1_200_000,
    },
    {
      id: crypto.randomUUID(),
      userId,
      name: "Bank BCA Utama",
      type: "bank",
      initialBalance: 12_500_000,
    },
    {
      id: crypto.randomUUID(),
      userId,
      name: "GoPay / E-Wallet",
      type: "e-wallet",
      initialBalance: 850_000,
    },
    {
      id: crypto.randomUUID(),
      userId,
      name: "Tabungan Masa Depan",
      type: "savings",
      initialBalance: 25_000_000,
    },
  ];

  await db.insert(wallets).values(walletList);
  const walletMap = Object.fromEntries(walletList.map((item) => [item.name, item]));

  // 2. Insert Categories
  const categoryList = [
    // Income Categories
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
      name: "Freelance & Side Project",
      type: "income",
      icon: "Laptop",
      color: "bg-teal-500",
    },
    {
      id: crypto.randomUUID(),
      userId,
      name: "Bonus & Tunjangan",
      type: "income",
      icon: "Gift",
      color: "bg-indigo-500",
    },
    {
      id: crypto.randomUUID(),
      userId,
      name: "Investasi & Dividen",
      type: "income",
      icon: "TrendUp",
      color: "bg-cyan-500",
    },

    // Expense Categories
    {
      id: crypto.randomUUID(),
      userId,
      name: "Makanan & Minuman",
      type: "expense",
      icon: "CookingPot",
      color: "bg-rose-500",
    },
    {
      id: crypto.randomUUID(),
      userId,
      name: "Transportasi & Bensin",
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
      name: "Tagihan & Utilities",
      type: "expense",
      icon: "Lightning",
      color: "bg-blue-500",
    },
    {
      id: crypto.randomUUID(),
      userId,
      name: "Hiburan & Rekreasi",
      type: "expense",
      icon: "Ticket",
      color: "bg-violet-500",
    },
    {
      id: crypto.randomUUID(),
      userId,
      name: "Kesehatan & Fitness",
      type: "expense",
      icon: "Heart",
      color: "bg-purple-500",
    },
    {
      id: crypto.randomUUID(),
      userId,
      name: "Pendidikan & Buku",
      type: "expense",
      icon: "BookOpen",
      color: "bg-indigo-600",
    },
  ];

  await db.insert(categories).values(categoryList);
  const catMap = Object.fromEntries(categoryList.map((item) => [item.name, item]));

  // 3. Insert Rich Transactions over the past 30 days
  const txList = [
    // Income Transactions
    {
      userId,
      walletId: walletMap["Bank BCA Utama"].id,
      categoryId: catMap["Gaji Bulanan"].id,
      type: "income",
      amount: 12_500_000,
      description: "Gaji Pokok Bulan Ini",
      transactionDate: dateForOffset(28),
    },
    {
      userId,
      walletId: walletMap["Bank BCA Utama"].id,
      categoryId: catMap["Freelance & Side Project"].id,
      type: "income",
      amount: 3_800_000,
      description: "Pembayaran Project Web App React",
      transactionDate: dateForOffset(20),
    },
    {
      userId,
      walletId: walletMap["Bank BCA Utama"].id,
      categoryId: catMap["Bonus & Tunjangan"].id,
      type: "income",
      amount: 1_500_000,
      description: "Bonus Kinerja Kuartal",
      transactionDate: dateForOffset(14),
    },
    {
      userId,
      walletId: walletMap["Bank BCA Utama"].id,
      categoryId: catMap["Investasi & Dividen"].id,
      type: "income",
      amount: 750_000,
      description: "Dividen Saham & Reksadana",
      transactionDate: dateForOffset(7),
    },

    // Transfers
    {
      userId,
      walletId: walletMap["Bank BCA Utama"].id,
      toWalletId: walletMap["Tabungan Masa Depan"].id,
      type: "transfer",
      amount: 3_500_000,
      description: "Alokasi Pos Tabungan Bulanan",
      transactionDate: dateForOffset(27),
    },
    {
      userId,
      walletId: walletMap["Bank BCA Utama"].id,
      toWalletId: walletMap["GoPay / E-Wallet"].id,
      type: "transfer",
      amount: 1_200_000,
      description: "Topup saldo e-wallet kebutuhan harian",
      transactionDate: dateForOffset(25),
    },
    {
      userId,
      walletId: walletMap["Bank BCA Utama"].id,
      toWalletId: walletMap["Cash Harian"].id,
      type: "transfer",
      amount: 1_000_000,
      description: "Tarik Tunai di ATM BCA",
      transactionDate: dateForOffset(22),
    },

    // Expense Transactions across days
    {
      userId,
      walletId: walletMap["Bank BCA Utama"].id,
      categoryId: catMap["Tagihan & Utilities"].id,
      type: "expense",
      amount: 1_850_000,
      description: "Bayar Listrik PLN, Wi-Fi Indihome, & Air PDAM",
      transactionDate: dateForOffset(26),
    },
    {
      userId,
      walletId: walletMap["Bank BCA Utama"].id,
      categoryId: catMap["Belanja Bulanan"].id,
      type: "expense",
      amount: 2_450_000,
      description: "Belanja Sembako & Supermarket",
      transactionDate: dateForOffset(24),
    },
    {
      userId,
      walletId: walletMap["GoPay / E-Wallet"].id,
      categoryId: catMap["Makanan & Minuman"].id,
      type: "expense",
      amount: 125_000,
      description: "Makan Siang Resto Rice Bowl",
      transactionDate: dateForOffset(23),
    },
    {
      userId,
      walletId: walletMap["GoPay / E-Wallet"].id,
      categoryId: catMap["Transportasi & Bensin"].id,
      type: "expense",
      amount: 85_000,
      description: "Ojek Online GoRide ke Kantor",
      transactionDate: dateForOffset(22),
    },
    {
      userId,
      walletId: walletMap["Cash Harian"].id,
      categoryId: catMap["Makanan & Minuman"].id,
      type: "expense",
      amount: 45_000,
      description: "Kopi & Snack Pagi",
      transactionDate: dateForOffset(21),
    },
    {
      userId,
      walletId: walletMap["Bank BCA Utama"].id,
      categoryId: catMap["Kesehatan & Fitness"].id,
      type: "expense",
      amount: 450_000,
      description: "Membership Gym Bulanan & Vitamin",
      transactionDate: dateForOffset(19),
    },
    {
      userId,
      walletId: walletMap["GoPay / E-Wallet"].id,
      categoryId: catMap["Makanan & Minuman"].id,
      type: "expense",
      amount: 210_000,
      description: "Makan Malam Bersama Teman Kerja",
      transactionDate: dateForOffset(18),
    },
    {
      userId,
      walletId: walletMap["Bank BCA Utama"].id,
      categoryId: catMap["Pendidikan & Buku"].id,
      type: "expense",
      amount: 350_000,
      description: "Buku Pemrograman & Langganan E-Learning",
      transactionDate: dateForOffset(17),
    },
    {
      userId,
      walletId: walletMap["Cash Harian"].id,
      categoryId: catMap["Transportasi & Bensin"].id,
      type: "expense",
      amount: 150_000,
      description: "Isi Bensin Pertamax Full Tank",
      transactionDate: dateForOffset(16),
    },
    {
      userId,
      walletId: walletMap["Bank BCA Utama"].id,
      categoryId: catMap["Hiburan & Rekreasi"].id,
      type: "expense",
      amount: 680_000,
      description: "Tiket Konser & Bioskop XXI",
      transactionDate: dateForOffset(15),
    },
    {
      userId,
      walletId: walletMap["GoPay / E-Wallet"].id,
      categoryId: catMap["Makanan & Minuman"].id,
      type: "expense",
      amount: 165_000,
      description: "Order Food Delivery GoFood",
      transactionDate: dateForOffset(13),
    },
    {
      userId,
      walletId: walletMap["Cash Harian"].id,
      categoryId: catMap["Makanan & Minuman"].id,
      type: "expense",
      amount: 80_000,
      description: "Makan Siang Warteg & Jus",
      transactionDate: dateForOffset(12),
    },
    {
      userId,
      walletId: walletMap["Bank BCA Utama"].id,
      categoryId: catMap["Belanja Bulanan"].id,
      type: "expense",
      amount: 620_000,
      description: "Beli Perlengkapan Mandi & Laundry",
      transactionDate: dateForOffset(11),
    },
    {
      userId,
      walletId: walletMap["GoPay / E-Wallet"].id,
      categoryId: catMap["Transportasi & Bensin"].id,
      type: "expense",
      amount: 110_000,
      description: "Topup E-Toll KRL & Jalan Tol",
      transactionDate: dateForOffset(10),
    },
    {
      userId,
      walletId: walletMap["Cash Harian"].id,
      categoryId: catMap["Makanan & Minuman"].id,
      type: "expense",
      amount: 135_000,
      description: "Makan Malam Seafood",
      transactionDate: dateForOffset(9),
    },
    {
      userId,
      walletId: walletMap["GoPay / E-Wallet"].id,
      categoryId: catMap["Hiburan & Rekreasi"].id,
      type: "expense",
      amount: 199_000,
      description: "Langganan Netflix & Spotify Premium",
      transactionDate: dateForOffset(8),
    },
    {
      userId,
      walletId: walletMap["Cash Harian"].id,
      categoryId: catMap["Makanan & Minuman"].id,
      type: "expense",
      amount: 95_000,
      description: "Kopi Kekinian & Roti",
      transactionDate: dateForOffset(6),
    },
    {
      userId,
      walletId: walletMap["Bank BCA Utama"].id,
      categoryId: catMap["Kesehatan & Fitness"].id,
      type: "expense",
      amount: 280_000,
      description: "Beli Obat & Suplemen Kesehatan",
      transactionDate: dateForOffset(5),
    },
    {
      userId,
      walletId: walletMap["GoPay / E-Wallet"].id,
      categoryId: catMap["Makanan & Minuman"].id,
      type: "expense",
      amount: 175_000,
      description: "Makan Siang Steak & Minuman",
      transactionDate: dateForOffset(4),
    },
    {
      userId,
      walletId: walletMap["Cash Harian"].id,
      categoryId: catMap["Transportasi & Bensin"].id,
      type: "expense",
      amount: 50_000,
      description: "Parkir & Serba-serbi",
      transactionDate: dateForOffset(3),
    },
    {
      userId,
      walletId: walletMap["GoPay / E-Wallet"].id,
      categoryId: catMap["Makanan & Minuman"].id,
      type: "expense",
      amount: 140_000,
      description: "Snack & Boba Milk Tea",
      transactionDate: dateForOffset(2),
    },
    {
      userId,
      walletId: walletMap["Bank BCA Utama"].id,
      categoryId: catMap["Belanja Bulanan"].id,
      type: "expense",
      amount: 320_000,
      description: "Beli Buah-buahan Segar & Sayur",
      transactionDate: dateForOffset(1),
    },
    {
      userId,
      walletId: walletMap["Cash Harian"].id,
      categoryId: catMap["Makanan & Minuman"].id,
      type: "expense",
      amount: 65_000,
      description: "Makan Siang Hari Ini",
      transactionDate: dateForOffset(0),
    },
  ];

  await db.insert(transactions).values(txList);

  // 4. Insert Budgets with realistic percentage progress
  await db.insert(budgets).values([
    {
      userId,
      categoryId: catMap["Makanan & Minuman"].id,
      month: currentMonth,
      year: currentYear,
      limitAmount: 2_500_000,
    },
    {
      userId,
      categoryId: catMap["Belanja Bulanan"].id,
      month: currentMonth,
      year: currentYear,
      limitAmount: 4_000_000,
    },
    {
      userId,
      categoryId: catMap["Transportasi & Bensin"].id,
      month: currentMonth,
      year: currentYear,
      limitAmount: 800_000,
    },
    {
      userId,
      categoryId: catMap["Tagihan & Utilities"].id,
      month: currentMonth,
      year: currentYear,
      limitAmount: 2_000_000,
    },
    {
      userId,
      categoryId: catMap["Hiburan & Rekreasi"].id,
      month: currentMonth,
      year: currentYear,
      limitAmount: 1_000_000,
    },
    {
      userId,
      categoryId: catMap["Kesehatan & Fitness"].id,
      month: currentMonth,
      year: currentYear,
      limitAmount: 900_000,
    },
  ]);

  // 5. Ensure UserSettings exists
  const [existingSettings] = await db
    .select({ id: userSettings.id })
    .from(userSettings)
    .where(eq(userSettings.userId, userId))
    .limit(1);

  if (!existingSettings) {
    await db.insert(userSettings).values({
      id: crypto.randomUUID(),
      userId,
      currency: "IDR",
      budgetCycleStart: 1,
    });
  }
};

const seed = async () => {
  console.log("Seeding rich demo data into MySQL database...");

  // 1. Seed demo user ilham@keuanganku.com
  await resetDemoUser();
  const demoUserId = await createDemoUser();
  await populateUserData(demoUserId);

  // 2. Also populate data for any other existing users in the database
  const allUsers = await db.select({ id: user.id, email: user.email }).from(user);
  for (const u of allUsers) {
    if (u.id !== demoUserId) {
      console.log(`Populating seed data for user: ${u.email}`);
      await populateUserData(u.id);
    }
  }

  console.log("\n==========================================");
  console.log("SUCCESSFULLY SEEDED RICH DATA!");
  console.log("==========================================");
  console.log(`Demo Account Email: ${demoUser.email}`);
  console.log(`Demo Account Password: ${demoUser.password}`);
  console.log("All existing users in database have been populated with rich transactions, wallets, and budgets.");
  console.log("==========================================\n");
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
