export type TransactionType = 'expense' | 'income';

export type ExpenseCategory =
  | 'Food & Dining'
  | 'Housing & Rent'
  | 'Transport'
  | 'Bills & Utilities'
  | 'Shopping'
  | 'Entertainment'
  | 'Health & Fitness'
  | 'Education'
  | 'Travel'
  | 'Other';

export type IncomeCategory =
  | 'Salary'
  | 'Freelance'
  | 'Investments'
  | 'Business'
  | 'Rental'
  | 'Gift & Bonus'
  | 'Other';

export type TransactionCategory = ExpenseCategory | IncomeCategory;

export type PaymentMethod =
  | 'UPI'
  | 'Credit Card'
  | 'Debit Card'
  | 'Net Banking'
  | 'Cash';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: TransactionCategory;
  date: string; // YYYY-MM-DD
  description: string;
  paymentMethod: PaymentMethod;
  createdAt: number;
}

export interface BudgetConfig {
  monthlyLimit: number;
  categoryLimits: Record<ExpenseCategory, number>;
}

export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP' | 'JPY';

export interface UserProfile {
  name: string;
  email: string;
  monthlySavingsTargetPct: number;
}

export interface AppSettings {
  currency: CurrencyCode;
  theme: 'light' | 'dark';
  profile: UserProfile;
}

export type NavTab =
  | 'dashboard'
  | 'expenses'
  | 'income'
  | 'budgets'
  | 'insights'
  | 'reports'
  | 'settings';

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Food & Dining',
  'Housing & Rent',
  'Transport',
  'Bills & Utilities',
  'Shopping',
  'Entertainment',
  'Health & Fitness',
  'Education',
  'Travel',
  'Other',
];

export const INCOME_CATEGORIES: IncomeCategory[] = [
  'Salary',
  'Freelance',
  'Investments',
  'Business',
  'Rental',
  'Gift & Bonus',
  'Other',
];

export const PAYMENT_METHODS: PaymentMethod[] = [
  'UPI',
  'Credit Card',
  'Debit Card',
  'Net Banking',
  'Cash',
];

export const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  'Food & Dining': '#7C3AED',
  'Housing & Rent': '#2563EB',
  'Transport': '#4F46E5',
  'Bills & Utilities': '#0284C7',
  'Shopping': '#9333EA',
  'Entertainment': '#6366F1',
  'Health & Fitness': '#0D9488',
  'Education': '#3B82F6',
  'Travel': '#8B5CF6',
  'Other': '#64748B',
};
