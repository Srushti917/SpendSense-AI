import {
  BudgetConfig,
  CurrencyCode,
  ExpenseCategory,
  Transaction,
} from '../types';
import { formatCurrency } from './currency';

export interface RecurringItem {
  description: string;
  category: ExpenseCategory;
  averageAmount: number;
  occurrences: number;
  estimatedAnnualCost: number;
  lastDate: string;
}

export interface UnusualSpendItem {
  transaction: Transaction;
  categoryAverage: number;
  multiplier: number;
  reason: string;
}

export interface UnnecessarySpendItem {
  category: ExpenseCategory;
  amount: number;
  sharePct: number;
  potentialMonthlySavings: number;
  note: string;
}

export interface SavingSuggestion {
  id: string;
  title: string;
  impactAmount: number;
  priority: 'high' | 'medium' | 'low';
  description: string;
}

export interface MonthlySummaryInsight {
  currentMonthLabel: string;
  currentIncome: number;
  currentExpenses: number;
  previousExpenses: number;
  expenseDeltaPct: number | null;
  savingsRatePct: number;
  topCategory: { name: string; amount: number } | null;
  narrative: string;
}

export interface InsightsReport {
  summary: MonthlySummaryInsight;
  recurring: RecurringItem[];
  unusual: UnusualSpendItem[];
  unnecessary: UnnecessarySpendItem[];
  suggestions: SavingSuggestion[];
}

export function getMonthKey(dateStr: string): string {
  return dateStr.slice(0, 7);
}

export function getCurrentMonthKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export function getPreviousMonthKey(monthKey: string): string {
  const [y, m] = monthKey.split('-').map(Number);
  const d = new Date(y, m - 2, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function formatMonthLabel(monthKey: string): string {
  const [y, m] = monthKey.split('-').map(Number);
  const d = new Date(y, m - 1, 1);
  return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

const DISCRETIONARY_CATEGORIES: ExpenseCategory[] = [
  'Food & Dining',
  'Shopping',
  'Entertainment',
  'Travel',
];

const DELIVERY_OR_IMPULSE_KEYWORDS = [
  'swiggy', 'zomato', 'starbucks', 'coffee', 'cafe', 'uber eats',
  'amazon', 'myntra', 'flipkart', 'cinema', 'movie', 'biryani',
];

export function generateRuleBasedInsights(
  transactions: Transaction[],
  budgets: BudgetConfig,
  currency: CurrencyCode,
  savingsTargetPct: number
): InsightsReport {
  const currentMonth = getCurrentMonthKey();
  const prevMonth = getPreviousMonthKey(currentMonth);

  const expenses = transactions.filter((t) => t.type === 'expense');
  const incomes = transactions.filter((t) => t.type === 'income');

  const currentExpensesList = expenses.filter((t) => getMonthKey(t.date) === currentMonth);
  const prevExpensesList = expenses.filter((t) => getMonthKey(t.date) === prevMonth);
  const currentIncomeList = incomes.filter((t) => getMonthKey(t.date) === currentMonth);

  const currentExpenses = currentExpensesList.reduce((s, t) => s + t.amount, 0);
  const previousExpenses = prevExpensesList.reduce((s, t) => s + t.amount, 0);
  const currentIncome = currentIncomeList.reduce((s, t) => s + t.amount, 0);

  const expenseDeltaPct =
    previousExpenses > 0
      ? Math.round(((currentExpenses - previousExpenses) / previousExpenses) * 100)
      : null;

  const savingsRatePct =
    currentIncome > 0
      ? Math.round(((currentIncome - currentExpenses) / currentIncome) * 100)
      : 0;

  // Top category this month
  const catTotals: Record<string, number> = {};
  for (const t of currentExpensesList) {
    catTotals[t.category] = (catTotals[t.category] || 0) + t.amount;
  }
  const sortedCats = Object.entries(catTotals).sort((a, b) => b[1] - a[1]);
  const topCategory = sortedCats.length > 0 ? { name: sortedCats[0][0], amount: sortedCats[0][1] } : null;

  let narrative = '';
  if (currentExpensesList.length === 0 && currentIncomeList.length === 0) {
    narrative = `No transactions recorded yet for ${formatMonthLabel(currentMonth)}. Add your income and expenses to unlock monthly spending intelligence.`;
  } else {
    const deltaPhrase =
      expenseDeltaPct === null
        ? 'This is your first active tracked month.'
        : expenseDeltaPct > 5
          ? `Spending is up ${expenseDeltaPct}% compared to last month (${formatCurrency(previousExpenses, currency)}).`
          : expenseDeltaPct < -5
            ? `Spending decreased by ${Math.abs(expenseDeltaPct)}% compared to last month (${formatCurrency(previousExpenses, currency)}).`
            : `Spending is tracking steady within 5% of last month (${formatCurrency(previousExpenses, currency)}).`;

    const topPhrase = topCategory
      ? `Your largest expense driver is ${topCategory.name} at ${formatCurrency(topCategory.amount, currency)}.`
      : '';

    const savingsPhrase =
      currentIncome > 0
        ? `You are currently saving ${Math.max(0, savingsRatePct)}% of monthly income against your ${savingsTargetPct}% goal.`
        : 'Add your monthly income sources to calculate your net savings rate.';

    narrative = `${deltaPhrase} ${topPhrase} ${savingsPhrase}`.trim();
  }

  // 1. Recurring Expense Detection (grouped by normalized description across >= 2 distinct months or >= 2 times)
  const descGroups: Record<string, Transaction[]> = {};
  for (const t of expenses) {
    const key = t.description.trim().toLowerCase().replace(/\s+/g, ' ');
    if (!key) continue;
    descGroups[key] = descGroups[key] || [];
    descGroups[key].push(t);
  }

  const recurring: RecurringItem[] = [];
  for (const group of Object.values(descGroups)) {
    const distinctMonths = new Set(group.map((g) => getMonthKey(g.date)));
    if (group.length >= 2 && distinctMonths.size >= 2) {
      const avg = group.reduce((s, g) => s + g.amount, 0) / group.length;
      // Check amount consistency within 25%
      const consistent = group.every((g) => Math.abs(g.amount - avg) <= avg * 0.25 + 1);
      if (consistent) {
        const sorted = [...group].sort((a, b) => b.date.localeCompare(a.date));
        recurring.push({
          description: sorted[0].description,
          category: sorted[0].category as ExpenseCategory,
          averageAmount: Math.round(avg),
          occurrences: group.length,
          estimatedAnnualCost: Math.round(avg * 12),
          lastDate: sorted[0].date,
        });
      }
    }
  }
  recurring.sort((a, b) => b.averageAmount - a.averageAmount);

  // 2. Unusual Spending Outliers (transactions >= 1.6x their category average and above a meaningful threshold)
  const allCatStats: Record<string, { sum: number; count: number }> = {};
  for (const t of expenses) {
    if (!allCatStats[t.category]) allCatStats[t.category] = { sum: 0, count: 0 };
    allCatStats[t.category].sum += t.amount;
    allCatStats[t.category].count += 1;
  }

  const unusual: UnusualSpendItem[] = [];
  for (const t of currentExpensesList) {
    const stat = allCatStats[t.category];
    if (!stat || stat.count < 2) continue;
    const avgOther = (stat.sum - t.amount) / (stat.count - 1);
    if (avgOther > 0 && t.amount >= avgOther * 1.6 && t.amount > 1000) {
      const multiplier = Number((t.amount / avgOther).toFixed(1));
      unusual.push({
        transaction: t,
        categoryAverage: Math.round(avgOther),
        multiplier,
        reason: `${multiplier}× higher than your typical ${t.category} purchase (${formatCurrency(Math.round(avgOther), currency)} avg).`,
      });
    }
  }
  // Also flag single high-ticket non-rent expenses above 40% of monthly spending
  for (const t of currentExpensesList) {
    if (
      t.category !== 'Housing & Rent' &&
      currentExpenses > 0 &&
      t.amount / currentExpenses >= 0.22 &&
      !unusual.some((u) => u.transaction.id === t.id)
    ) {
      unusual.push({
        transaction: t,
        categoryAverage: Math.round(currentExpenses / Math.max(1, currentExpensesList.length)),
        multiplier: Number((t.amount / (currentExpenses / Math.max(1, currentExpensesList.length))).toFixed(1)),
        reason: `Accounts for ${Math.round((t.amount / currentExpenses) * 100)}% of your entire ${formatMonthLabel(currentMonth)} expenses.`,
      });
    }
  }
  unusual.sort((a, b) => b.transaction.amount - a.transaction.amount);

  // 3. Unnecessary / Discretionary Spending Identification
  const unnecessary: UnnecessarySpendItem[] = [];
  if (currentExpenses > 0) {
    // Check food delivery & coffee frequency
    const impulseFood = currentExpensesList.filter(
      (t) =>
        t.category === 'Food & Dining' &&
        DELIVERY_OR_IMPULSE_KEYWORDS.some((kw) => t.description.toLowerCase().includes(kw))
    );
    const impulseFoodTotal = impulseFood.reduce((s, t) => s + t.amount, 0);
    if (impulseFoodTotal > 0) {
      unnecessary.push({
        category: 'Food & Dining',
        amount: impulseFoodTotal,
        sharePct: Math.round((impulseFoodTotal / currentExpenses) * 100),
        potentialMonthlySavings: Math.round(impulseFoodTotal * 0.35),
        note: `${impulseFood.length} takeout, delivery, or cafe purchases detected this month. Cooking at home twice more per week could save ~35%.`,
      });
    }

    for (const cat of DISCRETIONARY_CATEGORIES) {
      if (cat === 'Food & Dining' && impulseFoodTotal > 0) continue;
      const catSum = catTotals[cat] || 0;
      const limit = budgets.categoryLimits[cat] || 0;
      if (catSum > 0 && (catSum / currentExpenses >= 0.12 || (limit > 0 && catSum > limit * 0.85))) {
        unnecessary.push({
          category: cat,
          amount: catSum,
          sharePct: Math.round((catSum / currentExpenses) * 100),
          potentialMonthlySavings: Math.round(catSum * 0.2),
          note:
            limit > 0 && catSum > limit
              ? `Exceeded your ${formatCurrency(limit, currency)} ${cat} limit by ${formatCurrency(catSum - limit, currency)}.`
              : `Represents ${Math.round((catSum / currentExpenses) * 100)}% of monthly outflow; a 20% trim adds direct savings.`,
        });
      }
    }
  }

  // 4. Actionable Saving Suggestions
  const suggestions: SavingSuggestion[] = [];

  // Over-budget categories
  for (const [cat, spent] of sortedCats) {
    const limit = budgets.categoryLimits[cat as ExpenseCategory];
    if (limit && spent > limit) {
      const over = spent - limit;
      suggestions.push({
        id: `sug_budget_${cat}`,
        title: `Cap ${cat} back within budget`,
        impactAmount: over,
        priority: 'high',
        description: `You exceeded your ${cat} limit by ${formatCurrency(over, currency)}. Pause non-essential ${cat.toLowerCase()} purchases for the rest of the month.`,
      });
    }
  }

  // Recurring subscription optimization
  const subscriptionCost = recurring
    .filter((r) => r.category === 'Entertainment' || r.category === 'Bills & Utilities')
    .reduce((s, r) => s + r.averageAmount, 0);
  if (subscriptionCost > 1000) {
    suggestions.push({
      id: 'sug_subs',
      title: 'Audit recurring subscriptions & plans',
      impactAmount: Math.round(subscriptionCost * 0.25),
      priority: 'medium',
      description: `Recurring subscriptions and plans cost ${formatCurrency(subscriptionCost, currency)}/mo (${formatCurrency(subscriptionCost * 12, currency)}/yr). Switching to annual billing or pausing unused services saves ~25%.`,
    });
  }

  // Savings goal gap
  if (currentIncome > 0 && savingsRatePct < savingsTargetPct) {
    const targetAmt = Math.round((currentIncome * savingsTargetPct) / 100);
    const currentSaved = currentIncome - currentExpenses;
    const gap = Math.max(0, targetAmt - currentSaved);
    if (gap > 0) {
      suggestions.push({
        id: 'sug_goal',
        title: `Bridge your ${savingsTargetPct}% monthly savings target`,
        impactAmount: gap,
        priority: 'high',
        description: `You need ${formatCurrency(gap, currency)} more in savings this month to hit your ${savingsTargetPct}% goal (${formatCurrency(targetAmt, currency)}).`,
      });
    }
  }

  // Discretionary 20% trim
  const discretionaryTotal = unnecessary.reduce((s, u) => s + u.potentialMonthlySavings, 0);
  if (discretionaryTotal > 0) {
    suggestions.push({
      id: 'sug_discretionary',
      title: 'Trim discretionary delivery & impulse buys',
      impactAmount: discretionaryTotal,
      priority: 'medium',
      description: `Applying a 20–35% reduction across discretionary categories frees up ${formatCurrency(discretionaryTotal, currency)} monthly (${formatCurrency(discretionaryTotal * 12, currency)}/yr).`,
    });
  }

  if (suggestions.length === 0 && currentExpenses > 0) {
    suggestions.push({
      id: 'sug_healthy',
      title: 'Automate your surplus into investments',
      impactAmount: Math.max(0, Math.round((currentIncome - currentExpenses) * 0.5)),
      priority: 'low',
      description: `Your spending is well-balanced across categories. Consider moving 50% of your monthly surplus into an index fund or high-yield savings account.`,
    });
  }

  return {
    summary: {
      currentMonthLabel: formatMonthLabel(currentMonth),
      currentIncome,
      currentExpenses,
      previousExpenses,
      expenseDeltaPct,
      savingsRatePct,
      topCategory,
      narrative,
    },
    recurring,
    unusual,
    unnecessary,
    suggestions,
  };
}
