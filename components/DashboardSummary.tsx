
import React from 'react';
import { Transaction, TransactionType } from '../types';
import { ICONS } from '../constants';
import { formatCurrency } from '../utils/formatters';

interface DashboardSummaryProps {
  transactions: Transaction[];
  selectedMonth: number;
  selectedYear: number;
}

const DashboardSummary: React.FC<DashboardSummaryProps> = ({ transactions, selectedMonth, selectedYear }) => {
  // Filter transactions for the selected period
  const periodTransactions = transactions.filter(t => {
    const isYearMatch = t.year === selectedYear;
    const isMonthMatch = selectedMonth === -1 ? true : t.month === selectedMonth;
    return isYearMatch && isMonthMatch;
  });
  
  const totalIncome = periodTransactions
    .filter(t => t.type === TransactionType.INCOME)
    .reduce((sum, t) => sum + t.amount, 0);
    
  const totalExpense = periodTransactions
    .filter(t => t.type === TransactionType.EXPENSE)
    .reduce((sum, t) => sum + t.amount, 0);

  const netProfit = totalIncome - totalExpense;

  // Always show yearly balance for context
  const yearlyTransactions = transactions.filter(t => t.year === selectedYear);

  const yearlyIncome = yearlyTransactions
    .filter(t => t.type === TransactionType.INCOME)
    .reduce((sum, t) => sum + t.amount, 0);

  const yearlyExpense = yearlyTransactions
    .filter(t => t.type === TransactionType.EXPENSE)
    .reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:border-amber-200 transition-colors">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-green-50 rounded-lg">{ICONS.Income}</div>
          <span className="text-sm font-medium text-slate-500">
            {selectedMonth === -1 ? 'Yıllık Toplam Gelir' : 'Aylık Toplam Gelir'}
          </span>
        </div>
        <p className="text-2xl font-black text-slate-800 tabular-nums">{formatCurrency(totalIncome)}</p>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:border-amber-200 transition-colors">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-red-50 rounded-lg">{ICONS.Expense}</div>
          <span className="text-sm font-medium text-slate-500">
            {selectedMonth === -1 ? 'Yıllık Toplam Gider' : 'Aylık Toplam Gider'}
          </span>
        </div>
        <p className="text-2xl font-black text-slate-800 tabular-nums">{formatCurrency(totalExpense)}</p>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:border-amber-200 transition-colors">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-blue-50 rounded-lg">{ICONS.Wallet}</div>
          <span className="text-sm font-medium text-slate-500">Net Durum (Kâr/Zarar)</span>
        </div>
        <p className={`text-2xl font-black tabular-nums ${netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
          {formatCurrency(netProfit)}
        </p>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:border-amber-200 transition-colors">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-purple-50 rounded-lg">{ICONS.File}</div>
          <span className="text-sm font-medium text-slate-500">{selectedYear} Yılı Genel Bakış</span>
        </div>
        <div className="flex flex-col">
          <span className="text-xs font-bold text-green-600 tabular-nums">Gelir: {formatCurrency(yearlyIncome)}</span>
          <span className="text-xs font-bold text-red-600 tabular-nums">Gider: {formatCurrency(yearlyExpense)}</span>
        </div>
      </div>
    </div>
  );
};

export default DashboardSummary;
