import React, { useMemo } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  ArrowRight,
  Pencil,
  Trash2,
  AlertTriangle,
  Sparkles,
  Plus,
} from 'lucide-react';
import {
  BudgetConfig,
  CurrencyCode,
  ExpenseCategory,
  NavTab,
  Transaction,
} from '../types';
import { formatCurrency } from '../utils/currency';
import {
  formatMonthLabel,
  generateRuleBasedInsights,
  getCurrentMonthKey,
  getMonthKey,
  getPreviousMonthKey,
} from '../utils/insights';

interface DashboardViewProps {
  transactions: Transaction[];
  budgets: BudgetConfig;
  currency: CurrencyCode;
  savingsTargetPct: number;
  theme: 'light' | 'dark';
  onNavigate: (tab: NavTab) => void;
  onAddTransaction: (type: 'expense' | 'income') => void;
  onEditTransaction: (tx: Transaction) => void;
  onDeleteTransaction: (id: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  transactions,
  budgets,
  currency,
  savingsTargetPct,
  theme,
  onNavigate,
  onAddTransaction,
  onEditTransaction,
  onDeleteTransaction,
}) => {
  const currentMonth = getCurrentMonthKey();
  const prevMonth = getPreviousMonthKey(currentMonth);

  const metrics = useMemo(() => {
    const totalIncomeAll = transactions
      .filter((t) => t.type === 'income')
      .reduce((s, t) => s + t.amount, 0);
    const totalExpenseAll = transactions
      .filter((t) => t.type === 'expense')
      .reduce((s, t) => s + t.amount, 0);
    const totalBalance = totalIncomeAll - totalExpenseAll;

    const monthIncome = transactions
      .filter((t) => t.type === 'income' && getMonthKey(t.date) === currentMonth)
      .reduce((s, t) => s + t.amount, 0);
    const monthExpenses = transactions
      .filter((t) => t.type === 'expense' && getMonthKey(t.date) === currentMonth)
      .reduce((s, t) => s + t.amount, 0);

    const prevMonthIncome = transactions
      .filter((t) => t.type === 'income' && getMonthKey(t.date) === prevMonth)
      .reduce((s, t) => s + t.amount, 0);
    const prevMonthExpenses = transactions
      .filter((t) => t.type === 'expense' && getMonthKey(t.date) === prevMonth)
      .reduce((s, t) => s + t.amount, 0);

    const monthlySavings = monthIncome - monthExpenses;
    const savingsRate = monthIncome > 0 ? Math.round((monthlySavings / monthIncome) * 100) : 0;

    const expenseChangePct =
      prevMonthExpenses > 0
        ? Math.round(((monthExpenses - prevMonthExpenses) / prevMonthExpenses) * 100)
        : null;
    const incomeChangePct =
      prevMonthIncome > 0
        ? Math.round(((monthIncome - prevMonthIncome) / prevMonthIncome) * 100)
        : null;

    return {
      totalBalance,
      monthIncome,
      monthExpenses,
      monthlySavings,
      savingsRate,
      expenseChangePct,
      incomeChangePct,
    };
  }, [transactions, currentMonth, prevMonth]);

  // Last 6 months data for charts
  const sixMonthSeries = useMemo(() => {
    const now = new Date();
    const months: Array<{ key: string; label: string; income: number; expenses: number }> = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-US', { month: 'short' });
      const income = transactions
        .filter((t) => t.type === 'income' && getMonthKey(t.date) === key)
        .reduce((s, t) => s + t.amount, 0);
      const expenses = transactions
        .filter((t) => t.type === 'expense' && getMonthKey(t.date) === key)
        .reduce((s, t) => s + t.amount, 0);
      months.push({ key, label, income, expenses });
    }
    return months;
  }, [transactions]);

  const recentTransactions = useMemo(() => {
    return [...transactions]
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt)
      .slice(0, 6);
  }, [transactions]);

  const budgetAlerts = useMemo(() => {
    const catTotals: Record<string, number> = {};
    transactions
      .filter((t) => t.type === 'expense' && getMonthKey(t.date) === currentMonth)
      .forEach((t) => {
        catTotals[t.category] = (catTotals[t.category] || 0) + t.amount;
      });

    return Object.entries(budgets.categoryLimits)
      .map(([cat, limit]) => {
        const spent = catTotals[cat] || 0;
        const pct = limit > 0 ? Math.round((spent / limit) * 100) : 0;
        return { category: cat as ExpenseCategory, spent, limit, pct };
      })
      .filter((item) => item.limit > 0)
      .sort((a, b) => b.pct - a.pct)
      .slice(0, 4);
  }, [transactions, budgets, currentMonth]);

  const insights = useMemo(
    () => generateRuleBasedInsights(transactions, budgets, currency, savingsTargetPct),
    [transactions, budgets, currency, savingsTargetPct]
  );

  const axisColor = theme === 'dark' ? '#94A3B8' : '#64748B';
  const gridColor = theme === 'dark' ? '#1E293B' : '#E2E8F0';
  const tooltipStyle = {
    backgroundColor: theme === 'dark' ? '#0F172A' : '#FFFFFF',
    borderColor: theme === 'dark' ? '#334155' : '#E2E8F0',
    borderRadius: '12px',
    color: theme === 'dark' ? '#F8FAFC' : '#0F172A',
    fontSize: '12px',
  };

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Financial Overview
          </h1>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            {formatMonthLabel(currentMonth)} · Real-time cashflow, budgets, and spending trends
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onAddTransaction('income')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Plus className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            Add Income
          </button>
          <button
            type="button"
            onClick={() => onAddTransaction('expense')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-opacity hover:opacity-95 whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            Add Expense
          </button>
        </div>
      </div>

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Total Balance */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131C31]">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Total Balance
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400">
              <Wallet className="h-4.5 w-4.5" />
            </div>
          </div>
          <p className="font-mono-num mt-3 text-2xl font-bold text-slate-900 dark:text-white">
            {formatCurrency(metrics.totalBalance, currency)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            Cumulative net balance across all records
          </p>
        </div>

        {/* Total Income */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131C31]">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Total Income
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
              <TrendingUp className="h-4.5 w-4.5" />
            </div>
          </div>
          <p className="font-mono-num mt-3 text-2xl font-bold text-slate-900 dark:text-white">
            {formatCurrency(metrics.monthIncome, currency)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            This month
            {metrics.incomeChangePct !== null && (
              <>
                {' · '}
                <span
                  className={
                    metrics.incomeChangePct >= 0
                      ? 'font-medium text-emerald-600 dark:text-emerald-400'
                      : 'font-medium text-amber-600 dark:text-amber-400'
                  }
                >
                  {metrics.incomeChangePct >= 0 ? `+${metrics.incomeChangePct}%` : `${metrics.incomeChangePct}%`} vs last mo
                </span>
              </>
            )}
          </p>
        </div>

        {/* Total Expenses */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131C31]">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Total Expenses
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400">
              <TrendingDown className="h-4.5 w-4.5" />
            </div>
          </div>
          <p className="font-mono-num mt-3 text-2xl font-bold text-slate-900 dark:text-white">
            {formatCurrency(metrics.monthExpenses, currency)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            This month
            {metrics.expenseChangePct !== null && (
              <>
                {' · '}
                <span
                  className={
                    metrics.expenseChangePct <= 0
                      ? 'font-medium text-emerald-600 dark:text-emerald-400'
                      : 'font-medium text-rose-600 dark:text-rose-400'
                  }
                >
                  {metrics.expenseChangePct >= 0 ? `+${metrics.expenseChangePct}%` : `${metrics.expenseChangePct}%`} vs last mo
                </span>
              </>
            )}
          </p>
        </div>

        {/* Monthly Savings */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131C31]">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Monthly Savings
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
              <PiggyBank className="h-4.5 w-4.5" />
            </div>
          </div>
          <p
            className={`font-mono-num mt-3 text-2xl font-bold ${
              metrics.monthlySavings >= 0
                ? 'text-slate-900 dark:text-white'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {formatCurrency(metrics.monthlySavings, currency)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            Savings rate:{' '}
            <span className="font-medium text-slate-700 dark:text-slate-200">
              {metrics.savingsRate}%
            </span>
            {' · '}Target {savingsTargetPct}%
          </p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Monthly Expense Graph */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131C31]">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Monthly Expense Trend
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                6-month spending trajectory
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('reports')}
              className="inline-flex items-center gap-1 text-xs font-medium text-violet-600 hover:text-violet-700 dark:text-violet-400 dark:hover:text-violet-300"
            >
              Detailed reports
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sixMonthSeries} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: axisColor, fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: axisColor, fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  width={56}
                  tickFormatter={(val) => formatCurrency(val, currency, { compact: true })}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value) => [formatCurrency(Number(value), currency), 'Expenses']}
                />
                <Area
                  type="monotone"
                  dataKey="expenses"
                  stroke="#7C3AED"
                  strokeWidth={2.5}
                  fill="url(#expenseGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Income vs Expense Chart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131C31]">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Income vs Expenses
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Monthly cashflow comparison
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-blue-600" />
                Income
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-violet-600" />
                Expenses
              </span>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sixMonthSeries} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: axisColor, fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: axisColor, fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  width={56}
                  tickFormatter={(val) => formatCurrency(val, currency, { compact: true })}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value, name) => [
                    formatCurrency(Number(value), currency),
                    name === 'income' ? 'Income' : 'Expenses',
                  ]}
                />
                <Bar dataKey="income" fill="#2563EB" radius={[6, 6, 0, 0]} maxBarSize={24} />
                <Bar dataKey="expenses" fill="#7C3AED" radius={[6, 6, 0, 0]} maxBarSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Lower Split: Recent Transactions + Budget/AI Watch */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Recent Transactions */}
        <div className="xl:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131C31]">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Recent Transactions
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Latest income and expense activity
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('expenses')}
              className="inline-flex items-center gap-1 text-xs font-medium text-violet-600 hover:text-violet-700 dark:text-violet-400 dark:hover:text-violet-300"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {recentTransactions.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No transactions recorded yet.
              </p>
              <button
                type="button"
                onClick={() => onAddTransaction('expense')}
                className="mt-3 rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-700"
              >
                Log First Expense
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-medium text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <th className="pb-2.5 pr-4">Description</th>
                    <th className="pb-2.5 pr-4">Category & Method</th>
                    <th className="pb-2.5 pr-4">Date</th>
                    <th className="pb-2.5 pr-4 text-right">Amount</th>
                    <th className="pb-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {recentTransactions.map((tx) => (
                    <tr
                      key={tx.id}
                      className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                    >
                      <td className="py-3 pr-4 font-medium text-slate-900 dark:text-slate-100">
                        <div className="max-w-[200px] truncate">{tx.description}</div>
                      </td>
                      <td className="py-3 pr-4 text-xs text-slate-500 dark:text-slate-400">
                        <span>{tx.category}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{tx.paymentMethod}</span>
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
                            onClick={() => onEditTransaction(tx)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                            aria-label={`Edit ${tx.description}`}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteTransaction(tx.id)}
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

        {/* Right Column: Budget Watch + Top AI Insight */}
        <div className="space-y-6">
          {/* Category Budgets Watch */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131C31]">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Budget Watch
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('budgets')}
                className="text-xs font-medium text-violet-600 hover:text-violet-700 dark:text-violet-400"
              >
                Manage
              </button>
            </div>
            <div className="space-y-3.5">
              {budgetAlerts.map((b) => {
                const isOver = b.pct >= 100;
                const isWarn = b.pct >= 80 && b.pct < 100;
                return (
                  <div key={b.category}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700 dark:text-slate-200">
                        {b.category}
                      </span>
                      <span className="font-mono-num text-slate-500 dark:text-slate-400">
                        {formatCurrency(b.spent, currency)} / {formatCurrency(b.limit, currency)}
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className={`h-full rounded-full transition-all ${
                          isOver
                            ? 'bg-rose-600'
                            : isWarn
                              ? 'bg-amber-500'
                              : 'bg-gradient-to-r from-violet-600 to-blue-600'
                        }`}
                        style={{ width: `${Math.min(100, b.pct)}%` }}
                      />
                    </div>
                    {isOver && (
                      <p className="mt-1 flex items-center gap-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                        Exceeded by {formatCurrency(b.spent - b.limit, currency)}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Smart AI Summary Highlight */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131C31]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4.5 w-4.5 text-violet-600 dark:text-violet-400" />
                <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  Smart Insight
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('insights')}
                className="text-xs font-medium text-violet-600 hover:text-violet-700 dark:text-violet-400"
              >
                All insights
              </button>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {insights.summary.narrative}
            </p>
            {insights.suggestions[0] && (
              <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
                <p className="text-xs font-medium text-violet-700 dark:text-violet-300">
                  Top Opportunity: {insights.suggestions[0].title}
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Est. impact: {formatCurrency(insights.suggestions[0].impactAmount, currency)}/mo
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
