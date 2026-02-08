
import React, { useState, useEffect } from 'react';
import { Transaction, TransactionType, Category } from '../types';
import { CATEGORIES, MONTHS, ICONS } from '../constants';

interface TransactionFormProps {
  // Fixed: Updated to Omit both 'id' and 'userId' to match handleAddOrEdit in App.tsx
  onSubmit: (transaction: Omit<Transaction, 'id' | 'userId'>) => void;
  initialData?: Transaction | null;
  onCancel: () => void;
}

const TransactionForm: React.FC<TransactionFormProps> = ({ onSubmit, initialData, onCancel }) => {
  const [formData, setFormData] = useState({
    year: new Date().getFullYear(),
    month: new Date().getMonth(),
    type: TransactionType.INCOME,
    description: '',
    category: Category.OTHER,
    amount: 0,
    date: new Date().toISOString().split('T')[0],
    vendorName: '',
    taxId: '',
    invoiceNo: ''
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        year: initialData.year,
        month: initialData.month,
        type: initialData.type,
        description: initialData.description,
        category: initialData.category,
        amount: initialData.amount,
        date: initialData.date,
        vendorName: initialData.vendorName || '',
        taxId: initialData.taxId || '',
        invoiceNo: initialData.invoiceNo || ''
      });
    }
  }, [initialData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.amount <= 0 || !formData.description || !formData.vendorName) {
      alert('Lütfen Cari Ünvan, Açıklama ve Tutar alanlarını doldurunuz.');
      return;
    }
    // Fixed: formData now correctly matches Omit<Transaction, 'id' | 'userId'>
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-xl border border-slate-200 max-h-[90vh] overflow-y-auto">
      <h3 className="text-xl font-bold mb-6 text-slate-800 border-b pb-4 flex items-center gap-2">
        {initialData ? ICONS.Edit : ICONS.Plus}
        {initialData ? 'Kaydı Düzenle' : 'Yeni Cari Kayıt Ekle'}
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
        <div className="md:col-span-2">
          <label className="block text-sm font-semibold text-slate-700 mb-1">Cari Ünvan (Firma / Kişi) *</label>
          <input 
            type="text"
            required
            className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            placeholder="Örn: ABC Teknoloji Ltd. Şti."
            value={formData.vendorName}
            onChange={(e) => setFormData({...formData, vendorName: e.target.value})}
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">TCKN / VKN</label>
          <input 
            type="text"
            className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            placeholder="10 veya 11 haneli numara"
            value={formData.taxId}
            onChange={(e) => setFormData({...formData, taxId: e.target.value})}
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">Fatura No</label>
          <input 
            type="text"
            className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            placeholder="Örn: ABC202400001"
            value={formData.invoiceNo}
            onChange={(e) => setFormData({...formData, invoiceNo: e.target.value})}
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">İşlem Tipi</label>
          <select 
            className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            value={formData.type}
            onChange={(e) => setFormData({...formData, type: e.target.value as TransactionType})}
          >
            <option value={TransactionType.INCOME}>Gelir (+)</option>
            <option value={TransactionType.EXPENSE}>Gider (-)</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">Kategori</label>
          <select 
            className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            value={formData.category}
            onChange={(e) => setFormData({...formData, category: e.target.value as Category})}
          >
            {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-semibold text-slate-700 mb-1">Açıklama *</label>
          <input 
            type="text"
            required
            className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            placeholder="İşlem detayı..."
            value={formData.description}
            onChange={(e) => setFormData({...formData, description: e.target.value})}
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">Tutar (₺) *</label>
          <input 
            type="number"
            required
            min="0.01"
            step="0.01"
            className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 font-bold text-blue-600 outline-none"
            value={formData.amount}
            onChange={(e) => setFormData({...formData, amount: parseFloat(e.target.value)})}
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">Tarih</label>
          <input 
            type="date"
            className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            value={formData.date}
            onChange={(e) => {
              const date = new Date(e.target.value);
              setFormData({
                ...formData, 
                date: e.target.value,
                year: date.getFullYear(),
                month: date.getMonth()
              });
            }}
          />
        </div>
      </div>

      <div className="mt-8 flex gap-3 justify-end border-t pt-6">
        <button 
          type="button"
          onClick={onCancel}
          className="px-6 py-2.5 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors font-medium"
        >
          İptal
        </button>
        <button 
          type="submit"
          className="px-8 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 font-bold shadow-lg shadow-blue-200"
        >
          {ICONS.Plus} {initialData ? 'Güncelle' : 'Kaydet'}
        </button>
      </div>
    </form>
  );
};

export default TransactionForm;
