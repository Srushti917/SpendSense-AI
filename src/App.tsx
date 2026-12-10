import React, { useEffect, useState } from 'react';
import { Menu, Moon, Plus, Sun } from 'lucide-react';
import {
  AppSettings,
  BudgetConfig,
  EXPENSE_CATEGORIES,
  ExpenseCategory,
  NavTab,
  Transaction,
  TransactionType,
} from './types';
import {
  createSeedTransactions,
  DEFAULT_BUDGETS,
  loadBudgets,
  loadSettings,
  loadTransactions,
  saveBudgets,
  saveSettings,
  saveTransactions,
} from './utils/storage';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { TransactionsView } from './components/TransactionsView';
import { BudgetsView } from './components/BudgetsView';
import { InsightsView } from './components/InsightsView';
import { ReportsView } from './components/ReportsView';
import { SettingsView } from './components/SettingsView';
import { TransactionModal } from './components/TransactionModal';

const TAB_TITLES: Record<NavTab, string> = {
  dashboard: 'Dashboard',
  expenses: 'Expenses',
  income: 'Income',
  budgets: 'Budgets',
  insights: 'AI Insights',
  reports: 'Reports',
  settings: 'Settings',
};

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [transactions, setTransactions] = useState<Transaction[]>(() => loadTransactions());
  const [budgets, setBudgets] = useState<BudgetConfig>(() => loadBudgets());
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());

  // Transaction modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalInitialType, setModalInitialType] = useState<TransactionType>('expense');
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  // Persist to localStorage
  useEffect(() => {
    saveTransactions(transactions);
  }, [transactions]);

  useEffect(() => {
    saveBudgets(budgets);
  }, [budgets]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  const openAddModal = (type: TransactionType = 'expense') => {
    setEditingTx(null);
    setModalInitialType(type);
    setModalOpen(true);
  };

  const openEditModal = (tx: Transaction) => {
    setEditingTx(tx);
    setModalInitialType(tx.type);
    setModalOpen(true);
  };

  const handleSaveTransaction = (
    data: Omit<Transaction, 'id' | 'createdAt'>,
    existingId?: string
  ) => {
    if (existingId) {
      setTransactions((prev) =>
        prev.map((t) => (t.id === existingId ? { ...t, ...data } : t))
      );
    } else {
      const newTx: Transaction = {
        ...data,
        id: `tx_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        createdAt: Date.now(),
      };
      setTransactions((prev) => [newTx, ...prev]);
    }
  };

  const handleDeleteTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  };

  const handleResetSampleData = () => {
    setTransactions(createSeedTransactions());
    setBudgets(DEFAULT_BUDGETS);
  };

  const handleClearAllData = () => {
    const zeroLimits = EXPENSE_CATEGORIES.reduce(
      (acc, cat) => {
        acc[cat] = 0;
        return acc;
      },
      {} as Record<ExpenseCategory, number>
    );
    setTransactions([]);
    setBudgets({ monthlyLimit: 0, categoryLimits: zeroLimits });
  };

  const toggleTheme = () => {
    setSettings((prev) => ({
      ...prev,
      theme: prev.theme === 'light' ? 'dark' : 'light',
    }));
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-[#0B1120] dark:text-slate-100">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        profile={settings.profile}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8 dark:border-slate-800 dark:bg-[#0F172A]/90">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 lg:hidden dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm">
              <span className="hidden text-slate-400 sm:inline dark:text-slate-500">
                SpendSmart AI
              </span>
              <span className="hidden text-slate-300 sm:inline dark:text-slate-700">/</span>
              <span className="font-display font-semibold text-slate-900 dark:text-white">
                {TAB_TITLES[activeTab]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              className="flex h-9.5 w-9.5 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              aria-label={settings.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={settings.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {settings.theme === 'dark' ? (
                <Sun className="h-4.5 w-4.5" />
              ) : (
                <Moon className="h-4.5 w-4.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => openAddModal('expense')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-opacity hover:opacity-95 whitespace-nowrap sm:text-sm"
            >
              <Plus className="h-4 w-4" />
              Quick Add
            </button>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {activeTab === 'dashboard' && (
            <DashboardView
              transactions={transactions}
              budgets={budgets}
              currency={settings.currency}
              savingsTargetPct={settings.profile.monthlySavingsTargetPct}
              theme={settings.theme}
              onNavigate={setActiveTab}
              onAddTransaction={openAddModal}
              onEditTransaction={openEditModal}
              onDeleteTransaction={handleDeleteTransaction}
            />
          )}

          {activeTab === 'expenses' && (
            <TransactionsView
              mode="expense"
              transactions={transactions}
              currency={settings.currency}
              onAdd={openAddModal}
              onEdit={openEditModal}
              onDelete={handleDeleteTransaction}
            />
          )}

          {activeTab === 'income' && (
            <TransactionsView
              mode="income"
              transactions={transactions}
              currency={settings.currency}
              onAdd={openAddModal}
              onEdit={openEditModal}
              onDelete={handleDeleteTransaction}
            />
          )}

          {activeTab === 'budgets' && (
            <BudgetsView
              transactions={transactions}
              budgets={budgets}
              currency={settings.currency}
              onUpdateBudgets={setBudgets}
            />
          )}

          {activeTab === 'insights' && (
            <InsightsView
              transactions={transactions}
              budgets={budgets}
              currency={settings.currency}
              savingsTargetPct={settings.profile.monthlySavingsTargetPct}
            />
          )}

          {activeTab === 'reports' && (
            <ReportsView
              transactions={transactions}
              currency={settings.currency}
              theme={settings.theme}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              settings={settings}
              onUpdateSettings={setSettings}
              onResetSampleData={handleResetSampleData}
              onClearAllData={handleClearAllData}
            />
          )}
        </main>
      </div>

      <TransactionModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveTransaction}
        initialType={modalInitialType}
        editingTransaction={editingTx}
        currency={settings.currency}
      />
    </div>
  );
}
