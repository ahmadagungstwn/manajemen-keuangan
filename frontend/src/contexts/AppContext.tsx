import React, { useState, useEffect, useCallback } from 'react';
import type {
  Wallet,
  Category,
  Transaction,
  Budget,
  UserSettings,
} from '../types/api';
import { apiRequest, authRequest } from '../lib/api';
import { AppContext, type User } from './app-context';

interface AuthSessionResponse {
  user?: {
    email: string;
    name: string;
  };
}

type AppData = {
  wallets: Wallet[];
  categories: Category[];
  transactions: Transaction[];
  budgets: Budget[];
  settings: UserSettings;
};

const defaultSettings: UserSettings = {
  currency: 'IDR',
  name: '',
  email: '',
  badge: 'Premium User',
  budget_cycle_start: 1,
  two_factor_auth: false,
};

const emptyData: AppData = {
  wallets: [],
  categories: [],
  transactions: [],
  budgets: [],
  settings: defaultSettings,
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const theme = 'light';
  const [data, setData] = useState<AppData>(emptyData);
  const { wallets, categories, transactions, budgets, settings } = data;

  const refreshData = useCallback(async () => {
    const [walletRows, categoryRows, transactionRows, budgetRows, settingsRow] = await Promise.all([
      apiRequest<Wallet[]>('/api/wallets'),
      apiRequest<Category[]>('/api/categories'),
      apiRequest<Transaction[]>('/api/transactions'),
      apiRequest<Budget[]>('/api/budgets'),
      apiRequest<UserSettings>('/api/settings'),
    ]);

    setData({
      wallets: walletRows,
      categories: categoryRows,
      transactions: transactionRows,
      budgets: budgetRows,
      settings: {
        ...defaultSettings,
        ...settingsRow,
        badge: settingsRow.badge || 'Premium User',
      },
    });
  }, []);

  const loadSession = useCallback(async () => {
    setLoading(true);
    try {
      const session = await authRequest<AuthSessionResponse | null>('/get-session');

      if (session?.user) {
        setConnectionError(null);
        setUser({
          email: session.user.email,
          name: session.user.name,
        });
        await refreshData();
      } else {
        setConnectionError(null);
        setUser(null);
        setData(emptyData);
      }
    } catch {
      setConnectionError('Tidak dapat terhubung ke backend. Pastikan server backend sedang berjalan.');
      setUser(null);
      setData(emptyData);
    } finally {
      setLoading(false);
    }
  }, [refreshData]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadSession();
  }, [loadSession]);

  useEffect(() => {
    const root = window.document.documentElement;
    const body = window.document.body;

    root.classList.remove('dark');
    body.classList.remove('dark');
    window.localStorage.removeItem('keuanganku-theme');
  }, []);

  const toggleTheme = useCallback(() => {
    // Theme toggle disabled
  }, []);

  const login = async (email: string, password: string) => {
    await authRequest('/sign-in/email', { email, password });
    await loadSession();
    return true;
  };

  const register = async (email: string, name: string, password: string) => {
    await authRequest('/sign-up/email', { email, name, password });
    await loadSession();
    return true;
  };

  const logout = async () => {
    await authRequest('/sign-out', {});
    setUser(null);
    setData(emptyData);
  };

  const addWallet = async (wallet: Omit<Wallet, 'id' | 'current_balance'>) => {
    await apiRequest('/api/wallets', {
      method: 'POST',
      body: JSON.stringify(wallet),
    });
    await refreshData();
  };

  const updateWallet = async (id: string, updates: Partial<Wallet>) => {
    await apiRequest(`/api/wallets/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    await refreshData();
  };

  const deleteWallet = async (id: string) => {
    await apiRequest(`/api/wallets/${id}`, { method: 'DELETE' });
    await refreshData();
  };

  const addCategory = async (category: Omit<Category, 'id'>) => {
    await apiRequest('/api/categories', {
      method: 'POST',
      body: JSON.stringify(category),
    });
    await refreshData();
  };

  const updateCategory = async (id: string, updates: Partial<Category>) => {
    await apiRequest(`/api/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    await refreshData();
  };

  const deleteCategory = async (id: string) => {
    await apiRequest(`/api/categories/${id}`, { method: 'DELETE' });
    await refreshData();
  };

  const addTransaction = async (transaction: Omit<Transaction, 'id'>) => {
    await apiRequest('/api/transactions', {
      method: 'POST',
      body: JSON.stringify(transaction),
    });
    await refreshData();
  };

  const updateTransaction = async (id: string, updates: Partial<Transaction>) => {
    await apiRequest(`/api/transactions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    await refreshData();
  };

  const deleteTransaction = async (id: string) => {
    await apiRequest(`/api/transactions/${id}`, { method: 'DELETE' });
    await refreshData();
  };

  const upsertBudget = async (categoryId: string, limitAmount: number, month: number, year: number) => {
    await apiRequest('/api/budgets', {
      method: 'POST',
      body: JSON.stringify({
        category_id: categoryId,
        month,
        year,
        limit_amount: limitAmount,
      }),
    });
    await refreshData();
  };

  const deleteBudget = async (id: string) => {
    await apiRequest(`/api/budgets/${id}`, { method: 'DELETE' });
    await refreshData();
  };

  const updateSettings = async (updates: Partial<UserSettings>) => {
    const settingsPayload = {
      currency: updates.currency,
      budget_cycle_start: updates.budget_cycle_start,
      two_factor_auth: updates.two_factor_auth,
      name: updates.name,
      profile_picture: updates.profile_picture,
    };

    const updatedSettings = await apiRequest<UserSettings>('/api/settings', {
      method: 'PUT',
      body: JSON.stringify(settingsPayload),
    });

    const nextSettings = {
      ...settings,
      ...updates,
      ...updatedSettings,
      profile_picture: updates.profile_picture ?? settings.profile_picture,
      badge: settings.badge || 'Premium User',
    };

    setData((current) => ({
      ...current,
      settings: nextSettings,
    }));

    if (updatedSettings.name || updatedSettings.email) {
      setUser({
        name: updatedSettings.name || user?.name || '',
        email: updatedSettings.email || user?.email || '',
      });
    }
  };

  return (
    <AppContext.Provider
      value={{
        user,
        loading,
        connectionError,
        theme,
        wallets,
        categories,
        transactions,
        budgets,
        settings,
        refreshData,
        toggleTheme,
        login,
        register,
        logout,
        addWallet,
        updateWallet,
        deleteWallet,
        addCategory,
        updateCategory,
        deleteCategory,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        upsertBudget,
        deleteBudget,
        updateSettings,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
