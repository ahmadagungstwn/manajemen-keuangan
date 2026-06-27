export type WalletType = 'cash' | 'bank' | 'e-wallet' | 'savings';
export type CategoryType = 'income' | 'expense';
export type TransactionType = 'income' | 'expense' | 'transfer';
export type Currency = 'IDR' | 'USD' | 'EUR';

export interface Wallet {
  id: string;
  name: string;
  type: WalletType;
  initial_balance: number;
  current_balance: number;
  is_active: boolean;
}

export interface Category {
  id: string;
  name: string;
  type: CategoryType;
  icon: string;
  color: string;
}

export interface Transaction {
  id: string;
  wallet_id: string;
  to_wallet_id: string | null;
  category_id: string | null;
  type: TransactionType;
  amount: number;
  description: string;
  transaction_date: string;
}

export interface Budget {
  id: string;
  category_id: string;
  month: number;
  year: number;
  limit_amount: number;
  spent_amount?: number;
  remaining_amount?: number;
  percentage?: number;
  status?: 'safe' | 'warning' | 'exceeded';
}

export interface UserSettings {
  currency: Currency;
  name: string;
  profile_picture?: string;
  badge?: string;
  email?: string;
  budget_cycle_start?: number;
  two_factor_auth?: boolean;
}
