import React, { useMemo } from 'react';
import {
  Sparkles,
  Repeat,
  AlertCircle,
  Lightbulb,
  Scissors,
  TrendingUp,
  TrendingDown,
} from 'lucide-react';
import { BudgetConfig, CurrencyCode, Transaction } from '../types';
import { formatCurrency } from '../utils/currency';
import { generateRuleBasedInsights } from '../utils/insights';

interface InsightsViewProps {
  transactions: Transaction[];
  budgets: BudgetConfig;
  currency: CurrencyCode;
  savingsTargetPct: number;
}

export const InsightsView: React.FC<InsightsViewProps> = ({
  transactions,
  budgets,
  currency,
  savingsTargetPct,
}) => {
  const report = useMemo(
    () => generateRuleBasedInsights(transactions, budgets, currency, savingsTargetPct),
    [transactions, budgets, currency, savingsTargetPct]
  );

  const totalRecurringMonthly = report.recurring.reduce((s, r) => s + r.averageAmount, 0);
  const potentialSavingsTotal = report.suggestions.reduce((s, item) => s + item.impactAmount, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          AI Expense Insights
        </h1>
        <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
          Rule-based financial analysis computed locally from your transaction history
        </p>
      </div>

      {/* Monthly Spending Summary Card */}
      <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-violet-600 to-blue-600 p-6 text-white shadow-sm dark:border-slate-800">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-violet-100">
              <Sparkles className="h-4 w-4" />
              {report.summary.currentMonthLabel} Spending Summary
            </div>
            <p className="mt-2 text-base leading-relaxed text-white/95">
              {report.summary.narrative}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4 shrink-0 sm:grid-cols-3">
            <div className="rounded-xl bg-white/12 px-4 py-3 backdrop-blur-xs">
              <p className="text-xs text-violet-100">Spent This Month</p>
              <p className="font-mono-num mt-1 text-lg font-bold">
                {formatCurrency(report.summary.currentExpenses, currency)}
              </p>
            </div>
            <div className="rounded-xl bg-white/12 px-4 py-3 backdrop-blur-xs">
              <p className="text-xs text-violet-100">Savings Rate</p>
              <p className="font-mono-num mt-1 text-lg font-bold">
                {report.summary.savingsRatePct}%
              </p>
            </div>
            <div className="col-span-2 rounded-xl bg-white/12 px-4 py-3 backdrop-blur-xs sm:col-span-1">
              <p className="text-xs text-violet-100">Potential Savings</p>
              <p className="font-mono-num mt-1 text-lg font-bold">
                {formatCurrency(potentialSavingsTotal, currency)}/mo
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Two-Column Insights Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* 1. Actionable Saving Suggestions */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131C31]">
          <div className="mb-4 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
              <Lightbulb className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Smart Saving Suggestions
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Actionable steps ranked by monthly impact
              </p>
            </div>
          </div>

          {report.suggestions.length === 0 ? (
            <p className="py-6 text-sm text-slate-500 dark:text-slate-400">
              Add expenses and income to generate tailored saving recommendations.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {report.suggestions.map((sug) => (
                <div key={sug.id} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {sug.title}
                    </h3>
                    <span className="font-mono-num shrink-0 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      Save ~{formatCurrency(sug.impactAmount, currency)}/mo
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {sug.description}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 2. Unnecessary / Discretionary Spending */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131C31]">
          <div className="mb-4 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400">
              <Scissors className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Discretionary & Trimmable Spend
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Non-essential categories and frequent delivery/cafe orders
              </p>
            </div>
          </div>

          {report.unnecessary.length === 0 ? (
            <p className="py-6 text-sm text-slate-500 dark:text-slate-400">
              No heavy discretionary or impulse spending detected this month.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {report.unnecessary.map((item) => (
                <div key={item.category} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {item.category}
                    </span>
                    <div className="font-mono-num text-right text-xs">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {formatCurrency(item.amount, currency)}
                      </span>
                      <span className="text-slate-400"> · {item.sharePct}% of spend</span>
                    </div>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {item.note}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 3. Recurring Expenses Detected */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131C31]">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
                <Repeat className="h-4.5 w-4.5" />
              </div>
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  Recurring Expenses Detected
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Matched across multiple months
                </p>
              </div>
            </div>
            <span className="font-mono-num text-xs font-semibold text-slate-700 dark:text-slate-200">
              {formatCurrency(totalRecurringMonthly, currency)}/mo
            </span>
          </div>

          {report.recurring.length === 0 ? (
            <p className="py-6 text-sm text-slate-500 dark:text-slate-400">
              No multi-month recurring charges identified yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {report.recurring.map((rec) => (
                <div
                  key={rec.description}
                  className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                      {rec.description}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {rec.category} · {rec.occurrences} occurrences · Last {rec.lastDate}
                    </p>
                  </div>
                  <div className="font-mono-num text-right shrink-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {formatCurrency(rec.averageAmount, currency)}/mo
                    </p>
                    <p className="text-xs text-slate-400">
                      {formatCurrency(rec.estimatedAnnualCost, currency)}/yr
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 4. Unusual Spending Outliers */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131C31]">
          <div className="mb-4 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
              <AlertCircle className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Unusual Spending Alerts
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Transactions significantly above category norms
              </p>
            </div>
          </div>

          {report.unusual.length === 0 ? (
            <div className="flex items-center gap-2.5 py-6 text-sm text-slate-500 dark:text-slate-400">
              <TrendingDown className="h-4 w-4 text-emerald-500" />
              <span>All transactions this month fall within your normal spending range.</span>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {report.unusual.map((item) => (
                <div key={item.transaction.id} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <TrendingUp className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                      <span className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {item.transaction.description}
                      </span>
                    </div>
                    <span className="font-mono-num shrink-0 text-sm font-bold text-rose-600 dark:text-rose-400">
                      {formatCurrency(item.transaction.amount, currency)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    {item.transaction.category} · {item.transaction.date} — {item.reason}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
