import {
  AppSettings,
  BudgetConfig,
  ExpenseCategory,
  Transaction,
} from '../types';

const STORAGE_KEYS = {
  transactions: 'spendsmart_transactions_v1',
  budgets: 'spendsmart_budgets_v1',
  settings: 'spendsmart_settings_v1',
};

function formatDateOffset(monthsAgo: number, dayOfMonth: number): string {
  const now = new Date();
  const target = new Date(now.getFullYear(), now.getMonth() - monthsAgo, 1);
  const maxDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  const clampedDay = Math.min(dayOfMonth, maxDay, monthsAgo === 0 ? now.getDate() : maxDay);
  const y = target.getFullYear();
  const m = String(target.getMonth() + 1).padStart(2, '0');
  const d = String(Math.max(1, clampedDay)).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatRecentDaysAgo(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function createSeedTransactions(): Transaction[] {
  const nowTs = Date.now();
  const items: Omit<Transaction, 'id' | 'createdAt'>[] = [
    // Current month income
    {
      type: 'income',
      amount: 92000,
      category: 'Salary',
      date: formatDateOffset(0, 1),
      description: 'Monthly Tech Salary',
      paymentMethod: 'Net Banking',
    },
    {
      type: 'income',
      amount: 16500,
      category: 'Freelance',
      date: formatRecentDaysAgo(4),
      description: 'UI Design Sprint Client Payment',
      paymentMethod: 'Net Banking',
    },
    // Current month expenses (including recurring, discretionary, and 1 outlier)
    {
      type: 'expense',
      amount: 22000,
      category: 'Housing & Rent',
      date: formatDateOffset(0, 2),
      description: 'Apartment Monthly Rent',
      paymentMethod: 'Net Banking',
    },
    {
      type: 'expense',
      amount: 1299,
      category: 'Bills & Utilities',
      date: formatDateOffset(0, 3),
      description: 'Airtel Fiber Broadband',
      paymentMethod: 'UPI',
    },
    {
      type: 'expense',
      amount: 649,
      category: 'Entertainment',
      date: formatDateOffset(0, 4),
      description: 'Netflix Standard Plan',
      paymentMethod: 'Credit Card',
    },
    {
      type: 'expense',
      amount: 179,
      category: 'Entertainment',
      date: formatDateOffset(0, 5),
      description: 'Spotify Premium Individual',
      paymentMethod: 'UPI',
    },
    {
      type: 'expense',
      amount: 2450,
      category: 'Bills & Utilities',
      date: formatRecentDaysAgo(6),
      description: 'BESCOM Electricity Bill',
      paymentMethod: 'UPI',
    },
    {
      type: 'expense',
      amount: 4280,
      category: 'Food & Dining',
      date: formatRecentDaysAgo(5),
      description: 'BigBasket Weekly Groceries',
      paymentMethod: 'UPI',
    },
    {
      type: 'expense',
      amount: 780,
      category: 'Food & Dining',
      date: formatRecentDaysAgo(4),
      description: 'Swiggy Dinner Order',
      paymentMethod: 'UPI',
    },
    {
      type: 'expense',
      amount: 460,
      category: 'Food & Dining',
      date: formatRecentDaysAgo(3),
      description: 'Starbucks Cold Brew & Croissant',
      paymentMethod: 'Credit Card',
    },
    {
      type: 'expense',
      amount: 1250,
      category: 'Transport',
      date: formatRecentDaysAgo(3),
      description: 'Metro Smart Card & Uber Rides',
      paymentMethod: 'UPI',
    },
    {
      type: 'expense',
      amount: 11800,
      category: 'Shopping',
      date: formatRecentDaysAgo(2),
      description: 'Amazon Noise-Cancelling Headphones',
      paymentMethod: 'Credit Card',
    },
    {
      type: 'expense',
      amount: 890,
      category: 'Food & Dining',
      date: formatRecentDaysAgo(1),
      description: 'Zomato Weekend Biryani',
      paymentMethod: 'UPI',
    },
    {
      type: 'expense',
      amount: 1999,
      category: 'Health & Fitness',
      date: formatRecentDaysAgo(1),
      description: 'Cult.fit Monthly Gym Pass',
      paymentMethod: 'Debit Card',
    },
    {
      type: 'expense',
      amount: 340,
      category: 'Transport',
      date: formatRecentDaysAgo(0),
      description: 'Rapido & Auto Commute',
      paymentMethod: 'Cash',
    },

    // 1 month ago
    {
      type: 'income',
      amount: 92000,
      category: 'Salary',
      date: formatDateOffset(1, 1),
      description: 'Monthly Tech Salary',
      paymentMethod: 'Net Banking',
    },
    {
      type: 'income',
      amount: 9500,
      category: 'Investments',
      date: formatDateOffset(1, 18),
      description: 'Quarterly Mutual Fund Dividend',
      paymentMethod: 'Net Banking',
    },
    {
      type: 'expense',
      amount: 22000,
      category: 'Housing & Rent',
      date: formatDateOffset(1, 2),
      description: 'Apartment Monthly Rent',
      paymentMethod: 'Net Banking',
    },
    {
      type: 'expense',
      amount: 1299,
      category: 'Bills & Utilities',
      date: formatDateOffset(1, 3),
      description: 'Airtel Fiber Broadband',
      paymentMethod: 'UPI',
    },
    {
      type: 'expense',
      amount: 649,
      category: 'Entertainment',
      date: formatDateOffset(1, 4),
      description: 'Netflix Standard Plan',
      paymentMethod: 'Credit Card',
    },
    {
      type: 'expense',
      amount: 179,
      category: 'Entertainment',
      date: formatDateOffset(1, 5),
      description: 'Spotify Premium Individual',
      paymentMethod: 'UPI',
    },
    {
      type: 'expense',
      amount: 1999,
      category: 'Health & Fitness',
      date: formatDateOffset(1, 7),
      description: 'Cult.fit Monthly Gym Pass',
      paymentMethod: 'Debit Card',
    },
    {
      type: 'expense',
      amount: 7600,
      category: 'Food & Dining',
      date: formatDateOffset(1, 12),
      description: 'Groceries & Dining Out',
      paymentMethod: 'UPI',
    },
    {
      type: 'expense',
      amount: 2850,
      category: 'Transport',
      date: formatDateOffset(1, 15),
      description: 'Fuel & Cab Commute',
      paymentMethod: 'Credit Card',
    },
    {
      type: 'expense',
      amount: 4200,
      category: 'Shopping',
      date: formatDateOffset(1, 21),
      description: 'Myntra Apparel Order',
      paymentMethod: 'Credit Card',
    },
    {
      type: 'expense',
      amount: 2150,
      category: 'Bills & Utilities',
      date: formatDateOffset(1, 24),
      description: 'BESCOM Electricity Bill',
      paymentMethod: 'UPI',
    },

    // 2 months ago
    {
      type: 'income',
      amount: 88000,
      category: 'Salary',
      date: formatDateOffset(2, 1),
      description: 'Monthly Tech Salary',
      paymentMethod: 'Net Banking',
    },
    {
      type: 'expense',
      amount: 22000,
      category: 'Housing & Rent',
      date: formatDateOffset(2, 2),
      description: 'Apartment Monthly Rent',
      paymentMethod: 'Net Banking',
    },
    {
      type: 'expense',
      amount: 1299,
      category: 'Bills & Utilities',
      date: formatDateOffset(2, 3),
      description: 'Airtel Fiber Broadband',
      paymentMethod: 'UPI',
    },
    {
      type: 'expense',
      amount: 649,
      category: 'Entertainment',
      date: formatDateOffset(2, 4),
      description: 'Netflix Standard Plan',
      paymentMethod: 'Credit Card',
    },
    {
      type: 'expense',
      amount: 8400,
      category: 'Travel',
      date: formatDateOffset(2, 14),
      description: 'Weekend Hill Station Trip',
      paymentMethod: 'Credit Card',
    },
    {
      type: 'expense',
      amount: 6800,
      category: 'Food & Dining',
      date: formatDateOffset(2, 19),
      description: 'Swiggy & Supermarket Groceries',
      paymentMethod: 'UPI',
    },
    {
      type: 'expense',
      amount: 2400,
      category: 'Education',
      date: formatDateOffset(2, 23),
      description: 'System Design Course & Books',
      paymentMethod: 'Debit Card',
    },

    // 3 months ago
    {
      type: 'income',
      amount: 88000,
      category: 'Salary',
      date: formatDateOffset(3, 1),
      description: 'Monthly Tech Salary',
      paymentMethod: 'Net Banking',
    },
    {
      type: 'income',
      amount: 12000,
      category: 'Freelance',
      date: formatDateOffset(3, 16),
      description: 'Landing Page Audit',
      paymentMethod: 'Net Banking',
    },
    {
      type: 'expense',
      amount: 22000,
      category: 'Housing & Rent',
      date: formatDateOffset(3, 2),
      description: 'Apartment Monthly Rent',
      paymentMethod: 'Net Banking',
    },
    {
      type: 'expense',
      amount: 1299,
      category: 'Bills & Utilities',
      date: formatDateOffset(3, 3),
      description: 'Airtel Fiber Broadband',
      paymentMethod: 'UPI',
    },
    {
      type: 'expense',
      amount: 649,
      category: 'Entertainment',
      date: formatDateOffset(3, 4),
      description: 'Netflix Standard Plan',
      paymentMethod: 'Credit Card',
    },
    {
      type: 'expense',
      amount: 7200,
      category: 'Food & Dining',
      date: formatDateOffset(3, 15),
      description: 'Monthly Groceries & Cafes',
      paymentMethod: 'UPI',
    },
    {
      type: 'expense',
      amount: 3400,
      category: 'Transport',
      date: formatDateOffset(3, 22),
      description: 'Petrol & Intercity Train',
      paymentMethod: 'Debit Card',
    },

    // 4 months ago
    {
      type: 'income',
      amount: 88000,
      category: 'Salary',
      date: formatDateOffset(4, 1),
      description: 'Monthly Tech Salary',
      paymentMethod: 'Net Banking',
    },
    {
      type: 'expense',
      amount: 22000,
      category: 'Housing & Rent',
      date: formatDateOffset(4, 2),
      description: 'Apartment Monthly Rent',
      paymentMethod: 'Net Banking',
    },
    {
      type: 'expense',
      amount: 9100,
      category: 'Food & Dining',
      date: formatDateOffset(4, 14),
      description: 'Family Dinner & Groceries',
      paymentMethod: 'Credit Card',
    },
    {
      type: 'expense',
      amount: 5500,
      category: 'Shopping',
      date: formatDateOffset(4, 20),
      description: 'Running Shoes & Activewear',
      paymentMethod: 'UPI',
    },
    {
      type: 'expense',
      amount: 3600,
      category: 'Bills & Utilities',
      date: formatDateOffset(4, 25),
      description: 'Electricity, Water & WiFi',
      paymentMethod: 'UPI',
    },

    // 5 months ago
    {
      type: 'income',
      amount: 85000,
      category: 'Salary',
      date: formatDateOffset(5, 1),
      description: 'Monthly Tech Salary',
      paymentMethod: 'Net Banking',
    },
    {
      type: 'expense',
      amount: 22000,
      category: 'Housing & Rent',
      date: formatDateOffset(5, 2),
      description: 'Apartment Monthly Rent',
      paymentMethod: 'Net Banking',
    },
    {
      type: 'expense',
      amount: 6400,
      category: 'Food & Dining',
      date: formatDateOffset(5, 11),
      description: 'Groceries & Dining',
      paymentMethod: 'UPI',
    },
    {
      type: 'expense',
      amount: 4100,
      category: 'Bills & Utilities',
      date: formatDateOffset(5, 18),
      description: 'Utilities & Mobile Plans',
      paymentMethod: 'UPI',
    },
  ];

  return items.map((item, idx) => ({
    ...item,
    id: `tx_seed_${idx + 1}`,
    createdAt: nowTs - idx * 60000,
  }));
}

export const DEFAULT_BUDGETS: BudgetConfig = {
  monthlyLimit: 55000,
  categoryLimits: {
    'Food & Dining': 9000,
    'Housing & Rent': 22000,
    'Transport': 4000,
    'Bills & Utilities': 5000,
    'Shopping': 8000,
    'Entertainment': 2500,
    'Health & Fitness': 3500,
    'Education': 3000,
    'Travel': 5000,
    'Other': 3000,
  },
};

export const DEFAULT_SETTINGS: AppSettings = {
  currency: 'INR',
  theme: 'light',
  profile: {
    name: 'Aarav Mehta',
    email: 'aarav.mehta@example.com',
    monthlySavingsTargetPct: 30,
  },
};

export function loadTransactions(): Transaction[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.transactions);
    if (!raw) {
      const seeded = createSeedTransactions();
      localStorage.setItem(STORAGE_KEYS.transactions, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : createSeedTransactions();
  } catch {
    return createSeedTransactions();
  }
}

export function saveTransactions(transactions: Transaction[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.transactions, JSON.stringify(transactions));
  } catch {
    // Ignore storage quota errors silently
  }
}

export function loadBudgets(): BudgetConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.budgets);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.budgets, JSON.stringify(DEFAULT_BUDGETS));
      return DEFAULT_BUDGETS;
    }
    const parsed = JSON.parse(raw);
    return {
      monthlyLimit: typeof parsed.monthlyLimit === 'number' ? parsed.monthlyLimit : DEFAULT_BUDGETS.monthlyLimit,
      categoryLimits: {
        ...DEFAULT_BUDGETS.categoryLimits,
        ...(parsed.categoryLimits || {}),
      } as Record<ExpenseCategory, number>,
    };
  } catch {
    return DEFAULT_BUDGETS;
  }
}

export function saveBudgets(budgets: BudgetConfig): void {
  try {
    localStorage.setItem(STORAGE_KEYS.budgets, JSON.stringify(budgets));
  } catch {
    // Ignore
  }
}

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.settings);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(DEFAULT_SETTINGS));
      return DEFAULT_SETTINGS;
    }
    const parsed = JSON.parse(raw);
    return {
      currency: parsed.currency || DEFAULT_SETTINGS.currency,
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      profile: {
        ...DEFAULT_SETTINGS.profile,
        ...(parsed.profile || {}),
      },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
  } catch {
    // Ignore
  }
}
