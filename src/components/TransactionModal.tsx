import React, { useEffect, useState } from 'react';
import { X, Wand2 } from 'lucide-react';
import {
  CurrencyCode,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  PAYMENT_METHODS,
  PaymentMethod,
  Transaction,
  TransactionCategory,
  TransactionType,
} from '../types';
import { autoCategorizeDescription } from '../utils/categorize';
import { getCurrencySymbol } from '../utils/currency';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Omit<Transaction, 'id' | 'createdAt'>, existingId?: string) => void;
  initialType?: TransactionType;
  editingTransaction?: Transaction | null;
  currency: CurrencyCode;
}

function getTodayDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const TransactionModal: React.FC<TransactionModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialType = 'expense',
  editingTransaction,
  currency,
}) => {
  const [type, setType] = useState<TransactionType>(initialType);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<TransactionCategory>('Food & Dining');
  const [date, setDate] = useState(getTodayDate());
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [manualCategorySelected, setManualCategorySelected] = useState(false);
  const [autoMatched, setAutoMatched] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (editingTransaction) {
      setType(editingTransaction.type);
      setAmount(String(editingTransaction.amount));
      setDescription(editingTransaction.description);
      setCategory(editingTransaction.category);
      setDate(editingTransaction.date);
      setPaymentMethod(editingTransaction.paymentMethod);
      setManualCategorySelected(true);
      setAutoMatched(false);
    } else {
      setType(initialType);
      setAmount('');
      setDescription('');
      setCategory(initialType === 'expense' ? 'Food & Dining' : 'Salary');
      setDate(getTodayDate());
      setPaymentMethod(initialType === 'expense' ? 'UPI' : 'Net Banking');
      setManualCategorySelected(false);
      setAutoMatched(false);
    }
  }, [isOpen, editingTransaction, initialType]);

  if (!isOpen) return null;

  const categories = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  const handleTypeSwitch = (nextType: TransactionType) => {
    setType(nextType);
    setManualCategorySelected(false);
    setAutoMatched(false);
    setCategory(nextType === 'expense' ? 'Food & Dining' : 'Salary');
    const detected = autoCategorizeDescription(description, nextType);
    if (detected) {
      setCategory(detected);
      setAutoMatched(true);
    }
  };

  const handleDescriptionChange = (val: string) => {
    setDescription(val);
    if (!manualCategorySelected) {
      const detected = autoCategorizeDescription(val, type);
      if (detected) {
        setCategory(detected);
        setAutoMatched(true);
      } else {
        setAutoMatched(false);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (Number.isNaN(numAmount) || numAmount <= 0) {
      setError('Please enter a valid amount greater than 0.');
      return;
    }
    if (!description.trim()) {
      setError('Please enter a short description.');
      return;
    }
    if (!date) {
      setError('Please select a transaction date.');
      return;
    }

    onSave(
      {
        type,
        amount: Math.round(numAmount * 100) / 100,
        category,
        date,
        description: description.trim(),
        paymentMethod,
      },
      editingTransaction?.id
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tx-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-[#131C31]">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <h2
            id="tx-modal-title"
            className="text-lg font-semibold text-slate-900 dark:text-slate-100"
          >
            {editingTransaction ? 'Edit Transaction' : 'New Transaction'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Segmented Type Selector */}
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-900/70">
            <button
              type="button"
              onClick={() => handleTypeSwitch('expense')}
              className={`rounded-lg py-2 text-sm font-medium transition-colors ${
                type === 'expense'
                  ? 'bg-white text-violet-700 shadow-xs dark:bg-slate-800 dark:text-violet-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              Expense
            </button>
            <button
              type="button"
              onClick={() => handleTypeSwitch('income')}
              className={`rounded-lg py-2 text-sm font-medium transition-colors ${
                type === 'income'
                  ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-800 dark:text-blue-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              Income
            </button>
          </div>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
              {error}
            </div>
          )}

          {/* Amount */}
          <div>
            <label
              htmlFor="tx-amount"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Amount ({getCurrencySymbol(currency)})
            </label>
            <div className="relative mt-1.5">
              <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-base font-medium text-slate-500 dark:text-slate-400">
                {getCurrencySymbol(currency)}
              </span>
              <input
                id="tx-amount"
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="font-mono-num w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-4 text-base text-slate-900 outline-none transition-colors focus:border-violet-600 focus:ring-2 focus:ring-violet-600/15 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-violet-400"
                required
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="tx-description"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Description
            </label>
            <input
              id="tx-description"
              type="text"
              placeholder={
                type === 'expense'
                  ? 'e.g. Swiggy dinner, Uber ride, Netflix'
                  : 'e.g. Monthly salary, Client invoice'
              }
              value={description}
              onChange={(e) => handleDescriptionChange(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-colors focus:border-violet-600 focus:ring-2 focus:ring-violet-600/15 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-violet-400"
              required
            />
          </div>

          {/* Category + Auto-detect note */}
          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="tx-category"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Category
              </label>
              {autoMatched && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-violet-600 dark:text-violet-400">
                  <Wand2 className="h-3.5 w-3.5" />
                  Auto-categorized
                </span>
              )}
            </div>
            <select
              id="tx-category"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value as TransactionCategory);
                setManualCategorySelected(true);
                setAutoMatched(false);
              }}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-colors focus:border-violet-600 focus:ring-2 focus:ring-violet-600/15 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-violet-400"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Date & Payment Method */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="tx-date"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Date
              </label>
              <input
                id="tx-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition-colors focus:border-violet-600 focus:ring-2 focus:ring-violet-600/15 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-violet-400"
                required
              />
            </div>

            <div>
              <label
                htmlFor="tx-payment"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Payment Method
              </label>
              <select
                id="tx-payment"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition-colors focus:border-violet-600 focus:ring-2 focus:ring-violet-600/15 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-violet-400"
              >
                {PAYMENT_METHODS.map((pm) => (
                  <option key={pm} value={pm}>
                    {pm}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-5 py-2 text-sm font-medium text-white shadow-sm transition-opacity hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600"
            >
              {editingTransaction ? 'Save Changes' : type === 'expense' ? 'Add Expense' : 'Add Income'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
