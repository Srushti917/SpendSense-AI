import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download } from 'lucide-react';
import { CATEGORY_COLORS, CurrencyCode, ExpenseCategory, Transaction } from '../types';
import { formatCurrency } from '../utils/currency';
import { getCurrentMonthKey, getMonthKey } from '../utils/insights';

interface ReportsViewProps {
  transactions: Transaction[];
  currency: CurrencyCode;
  theme: 'light' | 'dark';
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  transactions,
  currency,
  theme,
}) => {
  const [period, setPeriod] = useState<'weekly' | 'monthly'>('monthly');
  const currentMonth = getCurrentMonthKey();

  const expenses = useMemo(
    () => transactions.filter((t) => t.type === 'expense'),
    [transactions]
  );

  // Filter expenses for the selected report period
  const periodExpenses = useMemo(() => {
    if (period === 'weekly') {
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - 6);
      const cutoffStr = `${cutoff.getFullYear()}-${String(cutoff.getMonth() + 1).padStart(2, '0')}-${String(cutoff.getDate()).padStart(2, '0')}`;
      return expenses.filter((t) => t.date >= cutoffStr);
    }
    return expenses.filter((t) => getMonthKey(t.date) === currentMonth);
  }, [expenses, period, currentMonth]);

  // Period chart series
  const barSeries = useMemo(() => {
    if (period === 'weekly') {
      const days: Array<{ label: string; amount: number }> = [];
      const now = new Date();
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(now.getDate() - i);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        const label = d.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' });
        const amount = expenses
          .filter((t) => t.date === key)
          .reduce((s, t) => s + t.amount, 0);
        days.push({ label, amount });
      }
      return days;
    }

    // Monthly: last 6 months
    const months: Array<{ label: string; amount: number }> = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
      const amount = expenses
        .filter((t) => getMonthKey(t.date) === key)
        .reduce((s, t) => s + t.amount, 0);
      months.push({ label, amount });
    }
    return months;
  }, [expenses, period]);

  // Category-wise breakdown
  const categoryBreakdown = useMemo(() => {
    const map: Record<string, { amount: number; count: number }> = {};
    let total = 0;
    for (const t of periodExpenses) {
      if (!map[t.category]) map[t.category] = { amount: 0, count: 0 };
      map[t.category].amount += t.amount;
      map[t.category].count += 1;
      total += t.amount;
    }
    return Object.entries(map)
      .map(([category, info]) => ({
        category: category as ExpenseCategory,
        amount: info.amount,
        count: info.count,
        sharePct: total > 0 ? Math.round((info.amount / total) * 100) : 0,
        color: CATEGORY_COLORS[category as ExpenseCategory] || '#64748B',
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [periodExpenses]);

  const totalPeriodSpend = periodExpenses.reduce((s, t) => s + t.amount, 0);

  const handleDownloadCsv = () => {
    const header = ['Date', 'Type', 'Category', 'Description', 'Payment Method', `Amount (${currency})`];
    const rows = periodExpenses
      .slice()
      .sort((a, b) => b.date.localeCompare(a.date))
      .map((t) => [
        escapeCsvCell(t.date),
        escapeCsvCell(t.type),
        escapeCsvCell(t.category),
        escapeCsvCell(t.description),
        escapeCsvCell(t.paymentMethod),
        escapeCsvCell(t.amount),
      ]);

    const csvContent = '\uFEFF' + [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `spendsmart-${period}-expense-report.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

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
      {/* Header + Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Expense Reports
          </h1>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            Weekly and monthly spending breakdowns with CSV export
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Segmented Weekly / Monthly Toggle */}
          <div className="inline-flex rounded-xl bg-slate-200/70 p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setPeriod('weekly')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                period === 'weekly'
                  ? 'bg-white text-violet-700 shadow-xs dark:bg-slate-900 dark:text-violet-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              Weekly (7 Days)
            </button>
            <button
              type="button"
              onClick={() => setPeriod('monthly')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                period === 'monthly'
                  ? 'bg-white text-violet-700 shadow-xs dark:bg-slate-900 dark:text-violet-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              Monthly
            </button>
          </div>

          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-opacity hover:opacity-95 whitespace-nowrap"
          >
            <Download className="h-4 w-4" />
            Download CSV
          </button>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131C31]">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {period === 'weekly' ? 'Last 7 Days Total' : 'Current Month Total'}
          </p>
          <p className="font-mono-num mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {formatCurrency(totalPeriodSpend, currency)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131C31]">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Transactions in Period
          </p>
          <p className="font-mono-num mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {periodExpenses.length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131C31]">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Top Category Share
          </p>
          <p className="font-display mt-2 text-xl font-bold text-violet-600 dark:text-violet-400">
            {categoryBreakdown[0]
              ? `${categoryBreakdown[0].category} (${categoryBreakdown[0].sharePct}%)`
              : 'No data'}
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Bar Chart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131C31]">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            {period === 'weekly' ? 'Daily Spending (Last 7 Days)' : 'Monthly Spending (6 Months)'}
          </h2>
          <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
            Interactive expense distribution across time
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barSeries} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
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
                  tickFormatter={(v) => formatCurrency(v, currency, { compact: true })}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(v) => [formatCurrency(Number(v), currency), 'Spent']}
                />
                <Bar dataKey="amount" fill="#7C3AED" radius={[6, 6, 0, 0]} maxBarSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Donut Chart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131C31]">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Category-wise Breakdown
          </h2>
          <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
            Share of expenses by category
          </p>

          {categoryBreakdown.length === 0 ? (
            <div className="flex h-64 items-center justify-center text-sm text-slate-500 dark:text-slate-400">
              No expenses recorded in this period.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryBreakdown}
                    dataKey="amount"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    innerRadius={58}
                    outerRadius={92}
                    paddingAngle={2}
                  >
                    {categoryBreakdown.map((entry) => (
                      <Cell key={entry.category} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(v) => formatCurrency(Number(v), currency)}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Category Breakdown Table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131C31]">
        <h2 className="font-display mb-4 text-base font-semibold text-slate-900 dark:text-white">
          Category Summary Table
        </h2>
        {categoryBreakdown.length === 0 ? (
          <p className="py-6 text-sm text-slate-500 dark:text-slate-400">
            Add expenses to populate your category summary report.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-medium text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="pb-2.5 pr-4">Category</th>
                  <th className="pb-2.5 pr-4 text-right">Transactions</th>
                  <th className="pb-2.5 pr-4 text-right">Share</th>
                  <th className="pb-2.5 text-right">Total Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {categoryBreakdown.map((row) => (
                  <tr key={row.category}>
                    <td className="py-3 pr-4 font-medium text-slate-900 dark:text-slate-100">
                      <span className="inline-flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 rounded-xs shrink-0"
                          style={{ backgroundColor: row.color }}
                        />
                        {row.category}
                      </span>
                    </td>
                    <td className="font-mono-num py-3 pr-4 text-right text-slate-600 dark:text-slate-300">
                      {row.count}
                    </td>
                    <td className="font-mono-num py-3 pr-4 text-right text-slate-600 dark:text-slate-300">
                      {row.sharePct}%
                    </td>
                    <td className="font-mono-num py-3 text-right font-semibold text-slate-900 dark:text-slate-100">
                      {formatCurrency(row.amount, currency)}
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
