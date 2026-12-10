import React, { useState } from 'react';
import { Sun, Moon, RotateCcw, Trash2, Check } from 'lucide-react';
import { AppSettings, CurrencyCode } from '../types';
import { CURRENCIES } from '../utils/currency';

interface SettingsViewProps {
  settings: AppSettings;
  onUpdateSettings: (next: AppSettings) => void;
  onResetSampleData: () => void;
  onClearAllData: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  onResetSampleData,
  onClearAllData,
}) => {
  const [name, setName] = useState(settings.profile.name);
  const [email, setEmail] = useState(settings.profile.email);
  const [savingsGoal, setSavingsGoal] = useState(String(settings.profile.monthlySavingsTargetPct));
  const [savedBanner, setSavedBanner] = useState(false);
  const [confirmAction, setConfirmAction] = useState<'sample' | 'clear' | null>(null);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedGoal = Math.max(0, Math.min(90, Number(savingsGoal) || 0));
    onUpdateSettings({
      ...settings,
      profile: {
        name: name.trim() || 'User',
        email: email.trim() || 'user@example.com',
        monthlySavingsTargetPct: parsedGoal,
      },
    });
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2500);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Settings
        </h1>
        <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
          Manage your profile, currency preferences, appearance, and stored data
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* User Profile */}
        <form
          onSubmit={handleSaveProfile}
          className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#131C31]"
        >
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            User Profile
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Personalize your workspace and savings target
          </p>

          <div className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="profile-name"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Full Name
              </label>
              <input
                id="profile-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-violet-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="profile-email"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Email Address
              </label>
              <input
                id="profile-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-violet-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="profile-goal"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Monthly Savings Goal (%)
              </label>
              <input
                id="profile-goal"
                type="number"
                min="0"
                max="90"
                value={savingsGoal}
                onChange={(e) => setSavingsGoal(e.target.value)}
                className="font-mono-num mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-violet-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              {savedBanner ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  <Check className="h-4 w-4" />
                  Profile updated
                </span>
              ) : (
                <span />
              )}
              <button
                type="submit"
                className="rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-5 py-2 text-sm font-medium text-white shadow-sm transition-opacity hover:opacity-95"
              >
                Save Profile
              </button>
            </div>
          </div>
        </form>

        {/* Preferences & Data Reset */}
        <div className="space-y-6">
          {/* Currency & Theme */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#131C31]">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Preferences
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Choose display currency and color theme
            </p>

            <div className="mt-5 space-y-5">
              <div>
                <label
                  htmlFor="currency-select"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  Display Currency
                </label>
                <select
                  id="currency-select"
                  value={settings.currency}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      currency: e.target.value as CurrencyCode,
                    })
                  }
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-violet-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  {Object.values(CURRENCIES).map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Appearance Mode
                </span>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ ...settings, theme: 'light' })}
                    className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors ${
                      settings.theme === 'light'
                        ? 'border-violet-600 bg-violet-50 text-violet-700 dark:border-violet-500 dark:bg-violet-950/50 dark:text-violet-300'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Sun className="h-4 w-4" />
                    Light Mode
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ ...settings, theme: 'dark' })}
                    className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors ${
                      settings.theme === 'dark'
                        ? 'border-violet-600 bg-violet-50 text-violet-700 dark:border-violet-500 dark:bg-violet-950/50 dark:text-violet-300'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Moon className="h-4 w-4" />
                    Dark Mode
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Data Reset */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#131C31]">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Data Management
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              All data is stored locally in your browser via localStorage
            </p>

            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setConfirmAction('sample')}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <RotateCcw className="h-4 w-4" />
                Reset to Demo Data
              </button>
              <button
                type="button"
                onClick={() => setConfirmAction('clear')}
                className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-medium text-rose-700 transition-colors hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-950/70"
              >
                <Trash2 className="h-4 w-4" />
                Clear All Data
              </button>
            </div>

            {confirmAction && (
              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/80">
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  {confirmAction === 'sample'
                    ? 'Restore default sample transactions and budgets?'
                    : 'Delete all transactions and reset budgets to zero?'}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  This action updates your local browser storage immediately.
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (confirmAction === 'sample') onResetSampleData();
                      else onClearAllData();
                      setConfirmAction(null);
                    }}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white ${
                      confirmAction === 'clear'
                        ? 'bg-rose-600 hover:bg-rose-700'
                        : 'bg-violet-600 hover:bg-violet-700'
                    }`}
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmAction(null)}
                    className="rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
