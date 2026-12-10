import React, { useMemo, useState } from 'react';
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  ArrowUpDown,
} from 'lucide-react';
import {
  CurrencyCode,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  PAYMENT_METHODS,
  Transaction,
  TransactionType,
} from '../types';
import { formatCurrency } from '../utils/currency';
import { getCurrentMonthKey, getMonthKey } from '../utils/insights';

interface TransactionsViewProps {
  mode: TransactionType;
  transactions: Transaction[];
  currency: CurrencyCode;
  onAdd: (type: TransactionType) => void;
  onEdit: (tx: Transaction) => void;
  onDelete: (id: string) => void;
}

export const TransactionsView: React.FC<TransactionsViewProps> = ({
  mode,
  transactions,
  currency,
  onAdd,
  onEdit,
  onDelete,
}) => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [monthFilter, setMonthFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc'>('date-desc');

  const currentMonth = getCurrentMonthKey();

  const availableMonths = useMemo(() => {
    const set = new Set<string>();
    transactions.forEach((t) => set.add(getMonthKey(t.date)));
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [transactions]);

  const modeTransactions = useMemo(
    () => transactions.filter((t) => t.type === mode),
    [transactions, mode]
  );

  // Summary metrics
  const summary = useMemo(() => {
    const monthIncome = transactions
      .filter((t) => t.type === 'income' && getMonthKey(t.date) === currentMonth)
      .reduce((s, t) => s + t.amount, 0);
    const monthExpenses = transactions
      .filter((t) => t.type === 'expense' && getMonthKey(t.date) === currentMonth)
      .reduce((s, t) => s + t.amount, 0);

    const monthModeItems = modeTransactions.filter((t) => getMonthKey(t.date) === currentMonth);
    const monthModeTotal = monthModeItems.reduce((s, t) => s + t.amount, 0);
    const allTimeTotal = modeTransactions.reduce((s, t) => s + t.amount, 0);

    const catMap: Record<string, number> = {};
    monthModeItems.forEach((t) => {
      catMap[t.category] = (catMap[t.category] || 0) + t.amount;
    });
    const topCat = Object.entries(catMap).sort((a, b) => b[1] - a[1])[0]?.[0] || 'None';

    return {
      monthIncome,
      monthExpenses,
      remainingBalance: monthIncome - monthExpenses,
      monthModeTotal,
      allTimeTotal,
      countThisMonth: monthModeItems.length,
      avgTransaction: monthModeItems.length > 0 ? Math.round(monthModeTotal / monthModeItems.length) : 0,
      topCat,
    };
  }, [transactions, modeTransactions, currentMonth]);

  const filtered = useMemo(() => {
    return modeTransactions
      .filter((t) => {
        if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;
        if (paymentFilter !== 'all' && t.paymentMethod !== paymentFilter) return false;
        if (monthFilter !== 'all' && getMonthKey(t.date) !== monthFilter) return false;
        if (search.trim()) {
          const q = search.toLowerCase();
          if (
            !t.description.toLowerCase().includes(q) &&
            !t.category.toLowerCase().includes(q) &&
            !t.paymentMethod.toLowerCase().includes(q)
          ) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'date-desc') return b.date.localeCompare(a.date) || b.createdAt - a.createdAt;
        if (sortBy === 'date-asc') return a.date.localeCompare(b.date) || a.createdAt - b.createdAt;
        if (sortBy === 'amount-desc') return b.amount - a.amount;
        return a.amount - b.amount;
      });
  }, [modeTransactions, categoryFilter, paymentFilter, monthFilter, search, sortBy]);

  const categories = mode === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {mode === 'expense' ? 'Expense Management' : 'Income Management'}
          </h1>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            {mode === 'expense'
              ? 'Log, search, auto-categorize, and edit every expense across payment methods'
              : 'Track monthly income sources and monitor your automatically calculated remaining balance'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onAdd(mode)}
          className="inline-flex items-center gap-1.5 self-start rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-opacity hover:opacity-95 whitespace-nowrap"
        >
          <Plus className="h-4 w-4" />
          {mode === 'expense' ? 'Add Expense' : 'Add Income'}
        </button>
      </div>

      {/* KPI Strip */}
      {mode === 'expense' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131C31]">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">This Month Expenses</p>
            <p className="font-mono-num mt-2 text-2xl font-bold text-slate-900 dark:text-white">
              {formatCurrency(summary.monthModeTotal, currency)}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {summary.countThisMonth} transactions recorded
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131C31]">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Average Expense</p>
            <p className="font-mono-num mt-2 text-2xl font-bold text-slate-900 dark:text-white">
              {formatCurrency(summary.avgTransaction, currency)}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Per transaction this month</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131C31]">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Top Category</p>
            <p className="font-display mt-2 text-xl font-bold text-violet-600 dark:text-violet-400">
              {summary.topCat}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Highest spend driver</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131C31]">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">This Month Income</p>
            <p className="font-mono-num mt-2 text-2xl font-bold text-blue-600 dark:text-blue-400">
              {formatCurrency(summary.monthIncome, currency)}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {summary.countThisMonth} income entries
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131C31]">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">This Month Expenses</p>
            <p className="font-mono-num mt-2 text-2xl font-bold text-slate-900 dark:text-white">
              {formatCurrency(summary.monthExpenses, currency)}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Total monthly outflow</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131C31]">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Remaining Monthly Balance</p>
            <p
              className={`font-mono-num mt-2 text-2xl font-bold ${
                summary.remainingBalance >= 0
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {formatCurrency(summary.remainingBalance, currency)}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Auto-calculated (Income − Expenses)
            </p>
          </div>
        </div>
      )}

      {/* Filter Bar + Table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131C31]">
        <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-5">
          {/* Search */}
          <div className="relative xl:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search description, category, or method..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 outline-none transition-colors focus:border-violet-600 focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 outline-none focus:border-violet-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            aria-label="Filter by payment method"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 outline-none focus:border-violet-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <option value="all">All Methods</option>
            {PAYMENT_METHODS.map((pm) => (
              <option key={pm} value={pm}>
                {pm}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-2">
            <select
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              aria-label="Filter by month"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 outline-none focus:border-violet-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value="all">All Months</option>
              {availableMonths.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() =>
                setSortBy((prev) =>
                  prev === 'date-desc'
                    ? 'amount-desc'
                    : prev === 'amount-desc'
                      ? 'amount-asc'
                      : 'date-desc'
                )
              }
              title="Cycle sort order"
              className="inline-flex h-9.5 shrink-0 items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <ArrowUpDown className="h-3.5 w-3.5" />
              {sortBy === 'date-desc' ? 'Newest' : sortBy === 'amount-desc' ? 'Highest' : 'Lowest'}
            </button>
          </div>
        </div>

        {/* Table */}
        {filtered.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No {mode === 'expense' ? 'expenses' : 'income records'} match the selected filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCategoryFilter('all');
                setPaymentFilter('all');
                setMonthFilter('all');
              }}
              className="mt-3 text-sm font-medium text-violet-600 hover:underline dark:text-violet-400"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-medium text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="pb-3 pr-4">Description</th>
                  <th className="pb-3 pr-4">Category</th>
                  <th className="pb-3 pr-4">Payment Method</th>
                  <th className="pb-3 pr-4">Date</th>
                  <th className="pb-3 pr-4 text-right">Amount</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {filtered.map((tx) => (
                  <tr
                    key={tx.id}
                    className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                  >
                    <td className="py-3 pr-4 font-medium text-slate-900 dark:text-slate-100">
                      {tx.description}
                    </td>
                    <td className="py-3 pr-4 text-xs text-slate-600 dark:text-slate-300">
                      {tx.category}
                    </td>
                    <td className="py-3 pr-4 text-xs text-slate-500 dark:text-slate-400">
                      {tx.paymentMethod}
                    </td>
                    <td className="font-mono-num py-3 pr-4 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {tx.date}
                    </td>
                    <td
                      className={`font-mono-num py-3 pr-4 text-right font-semibold whitespace-nowrap ${
                        tx.type === 'income'
                          ? 'text-blue-600 dark:text-blue-400'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {tx.type === 'income' ? '+' : '-'}
                      {formatCurrency(tx.amount, currency)}
                    </td>
                    <td className="py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEdit(tx)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                          aria-label={`Edit ${tx.description}`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(tx.id)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
                          aria-label={`Delete ${tx.description}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
