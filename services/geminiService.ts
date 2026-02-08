
import { GoogleGenAI } from "@google/genai";
import { Transaction } from "../types";

export const getFinancialAdvice = async (transactions: Transaction[], currentMonth: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const summary = transactions.reduce((acc, t) => {
    const key = `${t.type === 'GELİR' ? 'Gelir' : 'Gider'} - ${t.category}`;
    acc[key] = (acc[key] || 0) + t.amount;
    return acc;
  }, {} as Record<string, number>);

  // Highlight top vendors
  const vendors = transactions.reduce((acc, t) => {
    acc[t.vendorName] = (acc[t.vendorName] || 0) + t.amount;
    return acc;
  }, {} as Record<string, number>);

  const topVendor = Object.entries(vendors).sort((a, b) => b[1] - a[1])[0];

  const prompt = `
    Aşağıdaki veriler bir küçük işletmenin ${currentMonth} ayına ait finansal özetidir. 
    Veriler (₺): ${JSON.stringify(summary)}
    En yüksek işlem hacimli Cari: ${topVendor ? topVendor[0] + ' (' + topVendor[1] + ' ₺)' : 'Yok'}
    
    Lütfen bu verileri analiz et ve işletme sahibine kısa, öz ve uygulanabilir 3 tavsiye ver.
    
    Format:
    - Analiz özeti (Tek cümle)
    - Tavsiye 1
    - Tavsiye 2
    - Tavsiye 3
    Lütfen profesyonel ama dostane bir ton kullan.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("AI Insight Error:", error);
    return "Finansal verileriniz analiz edilirken bir hata oluştu. Lütfen daha sonra tekrar deneyin.";
  }
};
