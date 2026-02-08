
import React from 'react';
import { 
  LayoutDashboard, 
  Receipt, 
  BarChart3, 
  Settings, 
  ArrowUpCircle, 
  ArrowDownCircle, 
  Wallet,
  FileText,
  Trash2,
  Edit2,
  Plus,
  Download,
  BrainCircuit
} from 'lucide-react';

export const MONTHS = [
  'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 
  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'
];

export const CATEGORIES = [
  'Kira', 'Maaş', 'Satış', 'Vergi', 'Fatura', 'Malzeme', 'Pazarlama', 'Diğer'
];

export const ICONS = {
  Dashboard: <LayoutDashboard className="w-5 h-5" />,
  Transactions: <Receipt className="w-5 h-5" />,
  Reports: <BarChart3 className="w-5 h-5" />,
  Settings: <Settings className="w-5 h-5" />,
  Income: <ArrowUpCircle className="w-5 h-5 text-green-500" />,
  Expense: <ArrowDownCircle className="w-5 h-5 text-red-500" />,
  Wallet: <Wallet className="w-5 h-5 text-amber-500" />,
  File: <FileText className="w-5 h-5" />,
  Delete: <Trash2 className="w-4 h-4" />,
  Edit: <Edit2 className="w-4 h-4" />,
  Plus: <Plus className="w-4 h-4" />,
  Download: <Download className="w-4 h-4" />,
  AI: <BrainCircuit className="w-5 h-5 text-amber-500" />
};

export const COLORS = {
  income: '#10b981',
  expense: '#ef4444',
  profit: '#f59e0b', // Altın sarısı (amber)
  categories: ['#f59e0b', '#10b981', '#3b82f6', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899', '#64748b']
};
