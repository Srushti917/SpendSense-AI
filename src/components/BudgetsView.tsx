import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Pencil, Check, X } from 'lucide-react';
import {
  BudgetConfig,
  CurrencyCode,
  EXPENSE_CATEGORIES,
  ExpenseCategory,
  Transaction,
} from '../types';
import { formatCurrency, getCurrencySymbol } from '../utils/currency';
import { formatMonthLabel, getCurrentMonthKey, getMonthKey } from '../utils/insights';

interface BudgetsViewProps {
  transactions: Transaction[];
  budgets: BudgetConfig;
  currency: CurrencyCode;
  onUpdateBudgets: (next: BudgetConfig) => void;
}

export const BudgetsView: React.FC<BudgetsViewProps> = ({
  transactions,
  budgets,
  currency,
  onUpdateBudgets,
}) => {
  const currentMonth = getCurrentMonthKey();
  const [editingMonthly, setEditingMonthly] = useState(false);
  const [monthlyDraft, setMonthlyDraft] = useState(String(budgets.monthlyLimit));
  const [editingCategory, setEditingCategory] = useState<ExpenseCategory | null>(null);
  const [catDraft, setCatDraft] = useState('');

  const monthExpenses = useMemo(() => {
    return transactions.filter(
      (t) => t.type === 'expense' && getMonthKey(t.date) === currentMonth
    );
  }, [transactions, currentMonth]);

  const totalSpent = useMemo(
    () => monthExpenses.reduce((s, t) => s + t.amount, 0),
    [monthExpenses]
  );

  const categoryRows = useMemo(() => {
    const spentByCat: Record<string, number> = {};
    monthExpenses.forEach((t) => {
      spentByCat[t.category] = (spentByCat[t.category] || 0) + t.amount;
    });

    return EXPENSE_CATEGORIES.map((cat) => {
      const spent = spentByCat[cat] || 0;
      const limit = budgets.categoryLimits[cat] || 0;
      const pct = limit > 0 ? Math.round((spent / limit) * 100) : 0;
      const status: 'exceeded' | 'warning' | 'healthy' | 'unset' =
        limit <= 0
          ? 'unset'
          : pct >= 100
            ? 'exceeded'
            : pct >= 80
              ? 'warning'
              : 'healthy';
      return { category: cat, spent, limit, pct, status };
    });
  }, [monthExpenses, budgets]);

  const exceededCount = categoryRows.filter((r) => r.status === 'exceeded').length;
  const warningCount = categoryRows.filter((r) => r.status === 'warning').length;
  const overallPct =
    budgets.monthlyLimit > 0 ? Math.round((totalSpent / budgets.monthlyLimit) * 100) : 0;

  const saveMonthlyLimit = () => {
    const val = parseFloat(monthlyDraft);
    if (!Number.isNaN(val) && val >= 0) {
      onUpdateBudgets({ ...budgets, monthlyLimit: Math.round(val) });
    }
    setEditingMonthly(false);
  };

  const saveCategoryLimit = (cat: ExpenseCategory) => {
    const val = parseFloat(catDraft);
    if (!Number.isNaN(val) && val >= 0) {
      onUpdateBudgets({
        ...budgets,
        categoryLimits: {
          ...budgets.categoryLimits,
          [cat]: Math.round(val),
        },
      });
    }
    setEditingCategory(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Budget Management
        </h1>
        <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
          {formatMonthLabel(currentMonth)} · Set monthly spending caps and category-wise limits
        </p>
      </div>

      {/* Warning Banner if overall or categories exceeded */}
      {(overallPct >= 100 || exceededCount > 0) && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-900 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
          <div className="text-sm">
            <p className="font-semibold">Budget Limit Alert</p>
            <p className="mt-0.5 text-rose-800 dark:text-rose-300">
              {overallPct >= 100
                ? `Overall monthly spending has exceeded your ${formatCurrency(budgets.monthlyLimit, currency)} limit by ${formatCurrency(totalSpent - budgets.monthlyLimit, currency)}. `
                : ''}
              {exceededCount > 0
                ? `${exceededCount} ${exceededCount === 1 ? 'category has' : 'categories have'} exceeded their monthly limit.`
                : ''}
            </p>
          </div>
        </div>
      )}

      {/* Overall Monthly Budget Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#131C31]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Overall Monthly Budget
            </p>
            <div className="mt-1 flex flex-wrap items-baseline gap-2">
              <span className="font-mono-num text-2xl font-bold text-slate-900 dark:text-white">
                {formatCurrency(totalSpent, currency)}
              </span>
              <span className="text-sm text-slate-500 dark:text-slate-400">
                spent of{' '}
                <span className="font-mono-num font-semibold text-slate-700 dark:text-slate-200">
                  {formatCurrency(budgets.monthlyLimit, currency)}
                </span>
              </span>
            </div>
          </div>

          {editingMonthly ? (
            <div className="flex items-center gap-2">
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                  {getCurrencySymbol(currency)}
                </span>
                <input
                  type="number"
                  min="0"
                  value={monthlyDraft}
                  onChange={(e) => setMonthlyDraft(e.target.value)}
                  className="font-mono-num w-36 rounded-xl border border-violet-500 bg-white py-1.5 pl-7 pr-3 text-sm text-slate-900 outline-none dark:bg-slate-900 dark:text-slate-100"
                />
              </div>
              <button
                type="button"
                onClick={saveMonthlyLimit}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-600 text-white hover:bg-violet-700"
                aria-label="Save monthly limit"
              >
                <Check className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setEditingMonthly(false)}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                aria-label="Cancel"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMonthlyDraft(String(budgets.monthlyLimit));
                setEditingMonthly(true);
              }}
              className="inline-flex items-center gap-1.5 self-start rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit Monthly Limit
            </button>
          )}
        </div>

        <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className={`h-full rounded-full transition-all ${
              overallPct >= 100
                ? 'bg-rose-600'
                : overallPct >= 80
                  ? 'bg-amber-500'
                  : 'bg-gradient-to-r from-violet-600 to-blue-600'
            }`}
            style={{ width: `${Math.min(100, overallPct)}%` }}
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>
            <span className="font-mono-num font-semibold text-slate-700 dark:text-slate-200">
              {overallPct}%
            </span>{' '}
            utilized · {exceededCount} exceeded · {warningCount} approaching limit
          </span>
          <span className="font-mono-num">
            {budgets.monthlyLimit >= totalSpent
              ? `${formatCurrency(budgets.monthlyLimit - totalSpent, currency)} remaining`
              : `${formatCurrency(totalSpent - budgets.monthlyLimit, currency)} over budget`}
          </span>
        </div>
      </div>

      {/* Category-wise Budget Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {categoryRows.map((row) => {
          const isEditingThis = editingCategory === row.category;
          const remaining = row.limit - row.spent;

          return (
            <div
              key={row.category}
              className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131C31]"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                    {row.category}
                  </h3>
                  <p className="font-mono-num mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {formatCurrency(row.spent, currency)} spent
                    {row.limit > 0 ? ` of ${formatCurrency(row.limit, currency)}` : ' · No limit set'}
                  </p>
                </div>

                {isEditingThis ? (
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min="0"
                      value={catDraft}
                      onChange={(e) => setCatDraft(e.target.value)}
                      className="font-mono-num w-24 rounded-lg border border-violet-500 bg-white px-2.5 py-1 text-xs text-slate-900 outline-none dark:bg-slate-900 dark:text-slate-100"
                    />
                    <button
                      type="button"
                      onClick={() => saveCategoryLimit(row.category)}
                      className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-600 text-white hover:bg-violet-700"
                      aria-label={`Save ${row.category} limit`}
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingCategory(null)}
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
                      aria-label="Cancel"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCategory(row.category);
                      setCatDraft(String(row.limit));
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <Pencil className="h-3 w-3" />
                    Set Limit
                  </button>
                )}
              </div>

              <div className="mt-3.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className={`h-full rounded-full transition-all ${
                    row.status === 'exceeded'
                      ? 'bg-rose-600'
                      : row.status === 'warning'
                        ? 'bg-amber-500'
                        : 'bg-gradient-to-r from-violet-600 to-blue-600'
                  }`}
                  style={{ width: `${row.limit > 0 ? Math.min(100, row.pct) : 0}%` }}
                />
              </div>

              <div className="mt-2.5 flex items-center justify-between text-xs">
                {row.status === 'exceeded' ? (
                  <span className="inline-flex items-center gap-1 font-medium text-rose-600 dark:text-rose-400">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Exceeded by {formatCurrency(Math.abs(remaining), currency)}
                  </span>
                ) : row.status === 'warning' ? (
                  <span className="inline-flex items-center gap-1 font-medium text-amber-600 dark:text-amber-400">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Approaching limit ({row.pct}% used)
                  </span>
                ) : row.status === 'healthy' ? (
                  <span className="inline-flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    On track ({formatCurrency(remaining, currency)} left)
                  </span>
                ) : (
                  <span className="text-slate-400">Set a monthly cap to track progress</span>
                )}

                {row.limit > 0 && (
                  <span className="font-mono-num text-slate-500 dark:text-slate-400">
                    {row.pct}%
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
