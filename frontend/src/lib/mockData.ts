export interface Wallet {
  id: string;
  name: string;
  type: 'cash' | 'bank' | 'e-wallet' | 'savings';
  initial_balance: number;
  current_balance: number;
  is_active: boolean;
}

export interface Category {
  id: string;
  name: string;
  type: 'income' | 'expense';
  icon: string; // Phosphor icon key, e.g. "Coins", "ShoppingBag"
  color: string; // Tailwind class background, e.g. "bg-emerald-500"
}

export interface Transaction {
  id: string;
  wallet_id: string;
  to_wallet_id: string | null;
  category_id: string | null;
  type: 'income' | 'expense' | 'transfer';
  amount: number;
  description: string;
  transaction_date: string; // YYYY-MM-DD
}

export interface Budget {
  id: string;
  category_id: string;
  month: number; // 0-11 (JS Date month index)
  year: number;
  limit_amount: number;
}

export interface UserSettings {
  currency: 'IDR' | 'USD' | 'EUR';
  name: string;
  profile_picture?: string;
  badge?: string;
  email?: string;
  budget_cycle_start?: number;
  two_factor_auth?: boolean;
}

// Initial seed data
const INITIAL_WALLETS: Wallet[] = [
  { id: 'w-1', name: 'Dompet Utama (Cash)', type: 'cash', initial_balance: 500000, current_balance: 500000, is_active: true },
  { id: 'w-2', name: 'Bank Central (BCA)', type: 'bank', initial_balance: 5000000, current_balance: 5000000, is_active: true },
  { id: 'w-3', name: 'GoPay', type: 'e-wallet', initial_balance: 250000, current_balance: 250000, is_active: true },
  { id: 'w-4', name: 'Tabungan Nikah', type: 'savings', initial_balance: 15000000, current_balance: 15000000, is_active: true },
];

const INITIAL_CATEGORIES: Category[] = [
  // Income
  { id: 'c-in-1', name: 'Gaji Bulanan', type: 'income', icon: 'Cardholder', color: 'bg-emerald-500' },
  { id: 'c-in-2', name: 'Freelance & Side Hustle', type: 'income', icon: 'Laptop', color: 'bg-teal-500' },
  { id: 'c-in-3', name: 'Investasi & Bunga', type: 'income', icon: 'TrendUp', color: 'bg-cyan-500' },
  { id: 'c-in-4', name: 'Hadiah / Bonus', type: 'income', icon: 'Gift', color: 'bg-indigo-500' },
  // Expense
  { id: 'c-ex-1', name: 'Makanan & Minuman', type: 'expense', icon: 'CookingPot', color: 'bg-rose-500' },
  { id: 'c-ex-2', name: 'Transportasi', type: 'expense', icon: 'Car', color: 'bg-amber-500' },
  { id: 'c-ex-3', name: 'Belanja Bulanan', type: 'expense', icon: 'ShoppingCart', color: 'bg-sky-500' },
  { id: 'c-ex-4', name: 'Pendidikan', type: 'expense', icon: 'BookOpen', color: 'bg-purple-500' },
  { id: 'c-ex-5', name: 'Tagihan & Listrik', type: 'expense', icon: 'Lightning', color: 'bg-blue-500' },
  { id: 'c-ex-6', name: 'Hiburan & Liburan', type: 'expense', icon: 'Ticket', color: 'bg-violet-500' },
];

const INITIAL_TRANSACTIONS: Transaction[] = [
  { id: 't-1', wallet_id: 'w-2', to_wallet_id: null, category_id: 'c-in-1', type: 'income', amount: 8500000, description: 'Gaji pokok bulan Juni', transaction_date: '2026-06-01' },
  { id: 't-2', wallet_id: 'w-2', to_wallet_id: null, category_id: 'c-ex-5', type: 'expense', amount: 750000, description: 'Bayar Listrik & WiFi', transaction_date: '2026-06-03' },
  { id: 't-3', wallet_id: 'w-2', to_wallet_id: 'w-3', category_id: null, type: 'transfer', amount: 500000, description: 'Topup GoPay', transaction_date: '2026-06-05' },
  { id: 't-4', wallet_id: 'w-3', to_wallet_id: null, category_id: 'c-ex-1', type: 'expense', amount: 85000, description: 'Makan siang Nasi Padang', transaction_date: '2026-06-06' },
  { id: 't-5', wallet_id: 'w-1', to_wallet_id: null, category_id: 'c-ex-2', type: 'expense', amount: 25000, description: 'Bensin motor', transaction_date: '2026-06-08' },
  { id: 't-6', wallet_id: 'w-2', to_wallet_id: null, category_id: 'c-ex-3', type: 'expense', amount: 1200000, description: 'Belanja Superindo bulanan', transaction_date: '2026-06-10' },
  { id: 't-7', wallet_id: 'w-2', to_wallet_id: null, category_id: 'c-in-2', type: 'income', amount: 1500000, description: 'Proyek website landing page', transaction_date: '2026-06-12' },
  { id: 't-8', wallet_id: 'w-3', to_wallet_id: null, category_id: 'c-ex-6', type: 'expense', amount: 150000, description: 'Nonton Bioskop', transaction_date: '2026-06-15' },
];

const INITIAL_BUDGETS: Budget[] = [
  { id: 'b-1', category_id: 'c-ex-1', month: 5, year: 2026, limit_amount: 2000000 }, // Juni 2026
  { id: 'b-2', category_id: 'c-ex-2', month: 5, year: 2026, limit_amount: 500000 },
  { id: 'b-3', category_id: 'c-ex-3', month: 5, year: 2026, limit_amount: 1500000 },
  { id: 'b-4', category_id: 'c-ex-6', month: 5, year: 2026, limit_amount: 800000 },
];

const INITIAL_SETTINGS: UserSettings = {
  currency: 'IDR',
  name: 'Aris Setiawan',
  email: 'aris.setiawan@keuanganku.com',
  badge: 'Premium User',
  budget_cycle_start: 1,
  two_factor_auth: false,
};

// LocalStorage helpers
export const loadFromStorage = <T>(key: string, initialData: T): T => {
  const data = localStorage.getItem(key);
  if (!data) {
    localStorage.setItem(key, JSON.stringify(initialData));
    return initialData;
  }
  try {
    return JSON.parse(data) as T;
  } catch {
    return initialData;
  }
};

export const saveToStorage = <T>(key: string, data: T): void => {
  localStorage.setItem(key, JSON.stringify(data));
};

// Dynamic balance calculations based on transactions
export const calculateWalletBalances = (wallets: Wallet[], transactions: Transaction[]): Wallet[] => {
  return wallets.map(wallet => {
    let balance = wallet.initial_balance;
    
    transactions.forEach(tx => {
      // Inflow
      if (tx.type === 'income' && tx.wallet_id === wallet.id) {
        balance += tx.amount;
      }
      // Outflow
      if (tx.type === 'expense' && tx.wallet_id === wallet.id) {
        balance -= tx.amount;
      }
      // Transfer Out
      if (tx.type === 'transfer' && tx.wallet_id === wallet.id) {
        balance -= tx.amount;
      }
      // Transfer In
      if (tx.type === 'transfer' && tx.to_wallet_id === wallet.id) {
        balance += tx.amount;
      }
    });

    return { ...wallet, current_balance: balance };
  });
};

export const getMockData = () => {
  const categories = loadFromStorage('mc_categories', INITIAL_CATEGORIES);
  const transactions = loadFromStorage('mc_transactions', INITIAL_TRANSACTIONS);
  const rawWallets = loadFromStorage('mc_wallets', INITIAL_WALLETS);
  const wallets = calculateWalletBalances(rawWallets, transactions);
  const budgets = loadFromStorage('mc_budgets', INITIAL_BUDGETS);
  const settings = loadFromStorage('mc_settings', INITIAL_SETTINGS);

  return { wallets, categories, transactions, budgets, settings };
};
