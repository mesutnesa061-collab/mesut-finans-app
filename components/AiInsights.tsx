
import React, { useState } from 'react';
import { getFinancialAdvice } from '../services/geminiService';
import { Transaction } from '../types';
import { ICONS, MONTHS } from '../constants';

interface AiInsightsProps {
  transactions: Transaction[];
  selectedMonth: number;
  selectedYear: number;
}

const AiInsights: React.FC<AiInsightsProps> = ({ transactions, selectedMonth, selectedYear }) => {
  const [advice, setAdvice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGetAdvice = async () => {
    setLoading(true);
    const monthTx = transactions.filter(t => t.month === selectedMonth && t.year === selectedYear);
    const result = await getFinancialAdvice(monthTx, `${MONTHS[selectedMonth]} ${selectedYear}`);
    setAdvice(result || "Tavsiye alınamadı.");
    setLoading(false);
  };

  return (
    <div className="bg-gradient-to-br from-purple-50 to-blue-50 p-6 rounded-xl border border-purple-100 shadow-sm mt-8">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-white rounded-lg shadow-sm">
            {ICONS.AI}
          </div>
          <div>
            <h3 className="font-bold text-slate-800">Akıllı Finansal Asistan</h3>
            <p className="text-sm text-slate-600">Verilerinize göre yapay zeka analizleri</p>
          </div>
        </div>
        <button 
          onClick={handleGetAdvice}
          disabled={loading || transactions.length === 0}
          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-all disabled:opacity-50 flex items-center gap-2 text-sm font-medium"
        >
          {loading ? 'Analiz Ediliyor...' : 'Analiz Et'}
        </button>
      </div>

      {advice && (
        <div className="bg-white/80 backdrop-blur-sm p-4 rounded-lg border border-purple-100 text-slate-700 leading-relaxed whitespace-pre-wrap animate-in fade-in slide-in-from-top-4">
          {advice}
        </div>
      )}

      {!advice && !loading && (
        <p className="text-sm text-slate-500 italic">
          {transactions.some(t => t.month === selectedMonth && t.year === selectedYear)
            ? `${MONTHS[selectedMonth]} ${selectedYear} verilerini analiz etmek için tıklayın.` 
            : "Bu ay için henüz kayıt bulunmuyor."}
        </p>
      )}
    </div>
  );
};

export default AiInsights;
