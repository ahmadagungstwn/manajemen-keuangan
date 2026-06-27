import { createContext } from 'react';
import type { Budget, Category, Transaction, UserSettings, Wallet } from '../types/api';

export interface User {
  email: string;
  name: string;
}

export interface AppContextType {
  user: User | null;
  loading: boolean;
  connectionError: string | null;
  theme: 'light' | 'dark';
  wallets: Wallet[];
  categories: Category[];
  transactions: Transaction[];
  budgets: Budget[];
  settings: UserSettings;
  refreshData: () => Promise<void>;
  toggleTheme: () => void;
  login: (email: string, password: string) => Promise<boolean>;
  register: (email: string, name: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  addWallet: (wallet: Omit<Wallet, 'id' | 'current_balance'>) => Promise<void>;
  updateWallet: (id: string, updates: Partial<Wallet>) => Promise<void>;
  deleteWallet: (id: string) => Promise<void>;
  addCategory: (category: Omit<Category, 'id'>) => Promise<void>;
  updateCategory: (id: string, updates: Partial<Category>) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  addTransaction: (transaction: Omit<Transaction, 'id'>) => Promise<void>;
  updateTransaction: (id: string, updates: Partial<Transaction>) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  upsertBudget: (categoryId: string, limitAmount: number, month: number, year: number) => Promise<void>;
  deleteBudget: (id: string) => Promise<void>;
  updateSettings: (updates: Partial<UserSettings>) => Promise<void>;
}

export const AppContext = createContext<AppContextType | undefined>(undefined);
