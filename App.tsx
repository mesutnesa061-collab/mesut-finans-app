
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Transaction, TransactionType, User, Category } from './types';
import { ICONS, MONTHS } from './constants';
import { formatCurrency } from './utils/formatters';
import TransactionForm from './components/TransactionForm';
import DashboardSummary from './components/DashboardSummary';
import FinancialCharts from './components/FinancialCharts';
import AiInsights from './components/AiInsights';
import * as XLSX from 'xlsx';
import { 
  LogOut, 
  User as UserIcon, 
  Mail, 
  Lock, 
  UserPlus, 
  LogIn, 
  Upload, 
  Download as DownloadIcon, 
  Receipt, 
  CheckCircle,
  ShieldCheck,
  ArrowLeft,
  KeyRound
} from 'lucide-react';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authView, setAuthView] = useState<'login' | 'register' | 'forgot_password' | 'verify_code' | 'reset_password'>('login');
  const [isRegisterSuccess, setIsRegisterSuccess] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [showForm, setShowForm] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [newPassword, setNewPassword] = useState('');
  
  // Forgot Password states
  const [generatedCode, setGeneratedCode] = useState('');
  const [enteredCode, setEnteredCode] = useState('');
  const [targetUserEmail, setTargetUserEmail] = useState('');

  // Initial Load
  useEffect(() => {
    const savedUser = localStorage.getItem('mf_session');
    if (savedUser) setCurrentUser(JSON.parse(savedUser));
    
    const savedTx = localStorage.getItem('mf_transactions');
    if (savedTx) setTransactions(JSON.parse(savedTx));
  }, []);

  // Save Transactions whenever they change
  useEffect(() => {
    localStorage.setItem('mf_transactions', JSON.stringify(transactions));
  }, [transactions]);

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || !firstName || !lastName) {
      alert('Lütfen tüm alanları doldurunuz.');
      return;
    }

    const users = JSON.parse(localStorage.getItem('mf_users') || '[]');
    if (users.find((u: User) => u.email === email)) {
      alert('Bu e-posta adresi zaten kayıtlı.');
      return;
    }

    const newUser: User = { 
      id: Math.random().toString(36).substr(2, 9), 
      firstName, 
      lastName, 
      email, 
      password 
    };

    users.push(newUser);
    localStorage.setItem('mf_users', JSON.stringify(users));
    
    setIsRegisterSuccess(true);
    setTimeout(() => {
      setIsRegisterSuccess(false);
      setAuthView('login');
      setPassword('');
      setFirstName('');
      setLastName('');
    }, 2000);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const users = JSON.parse(localStorage.getItem('mf_users') || '[]');
    const user = users.find((u: User) => u.email === email && u.password === password);
    
    if (user) {
      const sessionUser = { ...user };
      delete sessionUser.password;
      setCurrentUser(sessionUser);
      localStorage.setItem('mf_session', JSON.stringify(sessionUser));
    } else {
      alert('E-posta veya şifre hatalı.');
    }
  };

  const handleForgotPassword = (e: React.FormEvent) => {
    e.preventDefault();
    const users = JSON.parse(localStorage.getItem('mf_users') || '[]');
    const user = users.find((u: User) => u.email === email);
    
    if (user) {
      const code = Math.floor(1000 + Math.random() * 9000).toString();
      setGeneratedCode(code);
      setTargetUserEmail(email);
      setAuthView('verify_code');
      alert(`Güvenlik Kodu: ${code}\n(Bu kod e-postanıza gönderildi varsayılmıştır)`);
    } else {
      alert('Bu e-posta adresine ait kayıt bulunamadı. Kayıt sayfasına yönlendiriliyorsunuz.');
      setAuthView('register');
    }
  };

  const handleVerifyCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (enteredCode === generatedCode) {
      setAuthView('reset_password');
    } else {
      alert('Kod yanlıştır, tekrar deneyin.');
    }
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 4) {
      alert('Şifre en az 4 karakter olmalıdır.');
      return;
    }
    const users = JSON.parse(localStorage.getItem('mf_users') || '[]');
    const userIndex = users.findIndex((u: User) => u.email === targetUserEmail);
    
    if (userIndex !== -1) {
      users[userIndex].password = newPassword;
      localStorage.setItem('mf_users', JSON.stringify(users));
      alert('Şifreniz başarıyla güncellendi! Yeni şifrenizle giriş yapabilirsiniz.');
      setAuthView('login');
      setEmail(targetUserEmail);
      setPassword('');
      setNewPassword('');
    }
  };

  const handleLogout = () => {
    if (window.confirm('Oturumu kapatmak istediğinize emin misiniz?')) {
      setCurrentUser(null);
      localStorage.removeItem('mf_session');
    }
  };

  const deleteTransaction = (id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  const handleAddOrEdit = (data: Omit<Transaction, 'id' | 'userId'>) => {
    if (!currentUser) return;
    if (editingTransaction) {
      setTransactions(prev => prev.map(t => t.id === editingTransaction.id ? { ...data, id: t.id, userId: currentUser.id } : t));
    } else {
      const newTx: Transaction = {
        ...data,
        id: Math.random().toString(36).substr(2, 9),
        userId: currentUser.id
      };
      setTransactions(prev => [...prev, newTx]);
    }
    setShowForm(false);
    setEditingTransaction(null);
  };

  const exportToExcel = () => {
    const dataToExport = userTransactions.map(t => ({
      'Tarih': t.date,
      'Cari Ünvan': t.vendorName,
      'VKN/TCKN': t.taxId,
      'Fatura No': t.invoiceNo,
      'İşlem Tipi': t.type,
      'Kategori': t.category,
      'Açıklama': t.description,
      'Tutar': t.amount
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "İşlemler");
    XLSX.writeFile(workbook, `MesutFinans_Rapor_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const importFromExcel = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !currentUser) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const bstr = event.target?.result;
        const workbook = XLSX.read(bstr, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const data = XLSX.utils.sheet_to_json(worksheet) as any[];

        const importedTransactions: Transaction[] = data.map(item => {
          const date = item['Tarih'] ? new Date(item['Tarih']) : new Date();
          return {
            id: Math.random().toString(36).substr(2, 9),
            userId: currentUser.id,
            date: date.toISOString().split('T')[0],
            year: date.getFullYear(),
            month: date.getMonth(),
            vendorName: item['Cari Ünvan'] || '',
            taxId: item['VKN/TCKN'] || '',
            invoiceNo: item['Fatura No'] || '',
            type: item['İşlem Tipi'] === 'GELİR' ? TransactionType.INCOME : TransactionType.EXPENSE,
            category: (item['Kategori'] as Category) || Category.OTHER,
            description: item['Açıklama'] || '',
            amount: parseFloat(item['Tutar']) || 0
          };
        });

        setTransactions(prev => [...prev, ...importedTransactions]);
        alert(`${importedTransactions.length} kayıt başarıyla içe aktarıldı.`);
        if (fileInputRef.current) fileInputRef.current.value = '';
      } catch (err) {
        console.error("İçe aktarma hatası:", err);
        alert("Dosya okunamadı veya format hatalı.");
      }
    };
    reader.readAsBinaryString(file);
  };

  const years = useMemo(() => {
    const startYear = 2024;
    const endYear = 2030;
    const yearRange = [];
    for (let y = startYear; y <= endYear; y++) yearRange.push(y);
    const txYears = transactions.map(t => t.year);
    return Array.from(new Set([...yearRange, ...txYears])).sort((a, b) => b - a);
  }, [transactions]);

  const userTransactions = useMemo(() => {
    return transactions.filter(t => t.userId === currentUser?.id);
  }, [transactions, currentUser]);

  const filteredTransactions = useMemo(() => {
    const normalizedSearch = searchTerm.toLocaleLowerCase('tr-TR').trim();
    return userTransactions
      .filter(t => selectedYear === -1 ? true : t.year === selectedYear)
      .filter(t => selectedMonth === -1 ? true : t.month === selectedMonth)
      .filter(t => {
        if (!normalizedSearch) return true;
        return (t.vendorName || "").toLocaleLowerCase('tr-TR').includes(normalizedSearch) || 
               (t.description || "").toLocaleLowerCase('tr-TR').includes(normalizedSearch);
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [userTransactions, selectedMonth, selectedYear, searchTerm]);

  const yearlyTransactionsSet = useMemo(() => {
    return selectedYear === -1 ? userTransactions : userTransactions.filter(t => t.year === selectedYear);
  }, [userTransactions, selectedYear]);

  // AUTH VIEWS
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6 relative overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-amber-500/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 rounded-full blur-[100px]" />

        <div className="max-w-md w-full bg-white/80 backdrop-blur-xl rounded-[2.5rem] shadow-2xl overflow-hidden border border-white relative z-10 transition-all duration-500">
          <div className="p-10 text-center bg-neutral-900 text-white relative">
            {authView !== 'login' && authView !== 'register' && (
               <button 
                onClick={() => setAuthView('login')}
                className="absolute left-6 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-amber-500 transition-colors"
               >
                 <ArrowLeft size={24} />
               </button>
            )}
            <div className="w-20 h-20 mx-auto mb-6 rounded-3xl border-2 border-amber-500 p-1 flex items-center justify-center bg-white shadow-2xl transform rotate-3 transition-transform hover:rotate-0 duration-500">
              <span className="text-3xl font-black text-neutral-900 -rotate-3 hover:rotate-0">MF</span>
            </div>
            <h1 className="text-3xl font-black tracking-tighter text-amber-500 uppercase">Mesut Finans</h1>
            <p className="text-neutral-400 text-[10px] mt-1 uppercase tracking-[0.3em] font-black">Dijital Yönetim & Yazılım</p>
          </div>
          
          <div className="p-10 min-h-[420px] flex flex-col justify-center">
            {isRegisterSuccess ? (
              <div className="flex flex-col items-center justify-center space-y-4 animate-in zoom-in-90 duration-300">
                <CheckCircle className="text-green-500 w-24 h-24 drop-shadow-lg" strokeWidth={3} />
                <h2 className="text-2xl font-black text-neutral-800">Kayıt Başarılı!</h2>
                <p className="text-slate-500 font-bold text-sm text-center">İşleminiz tamamlandı, giriş sayfasına yönlendiriliyorsunuz...</p>
              </div>
            ) : authView === 'forgot_password' ? (
              <div className="animate-in slide-in-from-right-4 duration-300">
                <h2 className="text-2xl font-black text-neutral-800 mb-2 text-center">Şifremi Unuttum</h2>
                <p className="text-slate-500 text-xs font-bold text-center mb-8 uppercase tracking-widest leading-relaxed">
                  E-posta adresinizi girin, doğrulama kodunu size iletelim.
                </p>
                <form onSubmit={handleForgotPassword} className="space-y-6">
                   <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-slate-400 ml-1">E-Posta Adresi</label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <input type="email" required className="w-full pl-12 pr-4 py-3.5 border-2 border-slate-100 rounded-2xl outline-none focus:border-amber-500 transition-all text-sm font-bold" value={email} onChange={e => setEmail(e.target.value)} />
                    </div>
                  </div>
                  <button type="submit" className="w-full bg-neutral-900 text-amber-500 py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-neutral-200 hover:bg-black transition-all transform active:scale-95 flex items-center justify-center gap-2">
                    Kod Gönder
                  </button>
                </form>
              </div>
            ) : authView === 'verify_code' ? (
              <div className="animate-in slide-in-from-right-4 duration-300">
                <div className="flex justify-center mb-6">
                  <div className="p-4 bg-amber-50 rounded-full text-amber-500">
                    <ShieldCheck size={48} />
                  </div>
                </div>
                <h2 className="text-2xl font-black text-neutral-800 mb-2 text-center">Kodu Doğrula</h2>
                <p className="text-slate-500 text-xs font-bold text-center mb-8 uppercase tracking-widest leading-relaxed">
                  {targetUserEmail} adresine gönderilen kodu girin.
                </p>
                <form onSubmit={handleVerifyCode} className="space-y-6">
                   <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-slate-400 text-center block mb-2">4 Haneli Kod</label>
                    <input 
                      type="text" 
                      maxLength={4} 
                      required 
                      autoFocus
                      className="w-full text-center tracking-[1em] p-4 border-2 border-slate-100 rounded-2xl outline-none focus:border-amber-500 transition-all text-2xl font-black text-neutral-800" 
                      value={enteredCode} 
                      onChange={e => setEnteredCode(e.target.value.replace(/\D/g, ''))} 
                    />
                  </div>
                  <button type="submit" className="w-full bg-neutral-900 text-amber-500 py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-neutral-200 hover:bg-black transition-all transform active:scale-95">
                    Kodu Doğrula
                  </button>
                </form>
              </div>
            ) : authView === 'reset_password' ? (
              <div className="animate-in slide-in-from-right-4 duration-300">
                <div className="flex justify-center mb-6">
                  <div className="p-4 bg-amber-50 rounded-full text-amber-500">
                    <KeyRound size={48} />
                  </div>
                </div>
                <h2 className="text-2xl font-black text-neutral-800 mb-2 text-center">Yeni Şifre Belirle</h2>
                <p className="text-slate-500 text-xs font-bold text-center mb-8 uppercase tracking-widest leading-relaxed">
                  Lütfen hesabınız için yeni bir şifre giriniz.
                </p>
                <form onSubmit={handleResetPassword} className="space-y-6">
                   <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Yeni Şifre</label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <input 
                        type="password" 
                        required 
                        className="w-full pl-12 pr-4 py-3.5 border-2 border-slate-100 rounded-2xl outline-none focus:border-amber-500 transition-all text-sm font-bold" 
                        value={newPassword} 
                        onChange={e => setNewPassword(e.target.value)} 
                        placeholder="••••••••"
                      />
                    </div>
                  </div>
                  <button type="submit" className="w-full bg-neutral-900 text-amber-500 py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-neutral-200 hover:bg-black transition-all transform active:scale-95">
                    Şifreyi Güncelle
                  </button>
                </form>
              </div>
            ) : (
              <>
                <h2 className="text-2xl font-black text-neutral-800 mb-8 text-center">
                  {authView === 'login' ? 'Yönetim Paneline Giriş' : 'Yeni İşletme Kaydı'}
                </h2>
                <form onSubmit={authView === 'login' ? handleLogin : handleRegister} className="space-y-5">
                  {authView === 'register' && (
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-black uppercase text-slate-400 ml-1">İsim</label>
                        <input type="text" required className="w-full p-3.5 border-2 border-slate-100 rounded-2xl outline-none focus:border-amber-500 transition-all text-sm font-bold" value={firstName} onChange={e => setFirstName(e.target.value)} />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Soyisim</label>
                        <input type="text" required className="w-full p-3.5 border-2 border-slate-100 rounded-2xl outline-none focus:border-amber-500 transition-all text-sm font-bold" value={lastName} onChange={e => setLastName(e.target.value)} />
                      </div>
                    </div>
                  )}
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-slate-400 ml-1">E-Posta Adresi</label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <input type="email" required className="w-full pl-12 pr-4 py-3.5 border-2 border-slate-100 rounded-2xl outline-none focus:border-amber-500 transition-all text-sm font-bold" value={email} onChange={e => setEmail(e.target.value)} />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Şifre</label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <input type="password" required className="w-full pl-12 pr-4 py-3.5 border-2 border-slate-100 rounded-2xl outline-none focus:border-amber-500 transition-all text-sm font-bold" value={password} onChange={e => setPassword(e.target.value)} />
                    </div>
                  </div>
                  {authView === 'login' && (
                    <div className="flex justify-end">
                      <button 
                        type="button" 
                        onClick={() => { setAuthView('forgot_password'); setEnteredCode(''); }}
                        className="text-[10px] font-black text-slate-400 hover:text-amber-600 transition-colors uppercase tracking-tight"
                      >
                        Şifremi Unuttum
                      </button>
                    </div>
                  )}
                  <button type="submit" className="w-full bg-neutral-900 text-amber-500 py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-neutral-200 hover:bg-black transition-all transform active:scale-95 flex items-center justify-center gap-2">
                    {authView === 'login' ? <LogIn size={20} /> : <UserPlus size={20} />}
                    {authView === 'login' ? 'Oturum Aç' : 'Kayıt İşlemini Tamamla'}
                  </button>
                </form>
                
                <div className="mt-8 pt-6 border-t border-slate-100 text-center">
                  <button onClick={() => setAuthView(authView === 'login' ? 'register' : 'login')} className="text-xs font-black text-slate-500 hover:text-amber-600 transition-colors uppercase tracking-tight">
                    {authView === 'login' ? 'Bir hesabınız yok mu? Hemen Kaydolun' : 'Zaten bir hesabınız var mı? Giriş Yapın'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  // APP VIEW
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <nav className="bg-neutral-900 border-b border-neutral-800 sticky top-0 z-30 shadow-2xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl border border-amber-500 bg-white flex items-center justify-center shadow-lg transform rotate-6">
                <span className="font-black text-neutral-900 -rotate-6">MF</span>
              </div>
              <div className="flex flex-col">
                <span className="font-black text-2xl text-amber-500 tracking-tighter leading-none">MESUT FİNANS</span>
                <span className="text-[10px] text-neutral-400 uppercase font-black tracking-widest">Digital Solutions</span>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="hidden md:flex items-center gap-2 pr-6 border-r border-neutral-700">
                <button onClick={() => fileInputRef.current?.click()} className="p-2 text-neutral-400 hover:text-amber-500 flex items-center gap-2 text-[10px] font-black uppercase transition-all">
                  <Upload size={16} /> İçe Aktar
                </button>
                <input type="file" ref={fileInputRef} onChange={importFromExcel} accept=".xlsx, .xls, .csv" className="hidden" />
                <button onClick={exportToExcel} className="p-2 text-neutral-400 hover:text-amber-500 flex items-center gap-2 text-[10px] font-black uppercase transition-all">
                  <DownloadIcon size={16} /> Dışa Aktar
                </button>
              </div>

              <div className="flex items-center gap-3 pl-2">
                <div className="flex flex-col text-right hidden sm:flex">
                  <span className="text-[10px] font-black text-amber-500 uppercase leading-none">Hoş Geldiniz</span>
                  <span className="text-sm font-bold text-white">{currentUser.firstName} {currentUser.lastName}</span>
                </div>
                <div className="relative group">
                  <button className="w-10 h-10 rounded-xl bg-neutral-800 border border-neutral-700 flex items-center justify-center text-amber-500 hover:bg-neutral-700 transition-all">
                    <UserIcon size={20} />
                  </button>
                  <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-2xl shadow-2xl border border-slate-100 p-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                    <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-red-500 hover:bg-red-50 rounded-xl transition-colors">
                      <LogOut size={18} /> Çıkış Yap
                    </button>
                  </div>
                </div>
              </div>

              <button onClick={() => { setEditingTransaction(null); setShowForm(true); }} className="bg-amber-500 text-neutral-900 px-6 py-2.5 rounded-xl hover:bg-amber-400 font-black shadow-lg transition-transform active:scale-95">Yeni Kayıt</button>
            </div>
          </div>
        </div>
      </nav>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
          <div className="space-y-1">
            <h1 className="text-4xl font-black text-slate-900 tracking-tight">Finansal Gösterge Paneli</h1>
            <p className="text-slate-500 font-bold uppercase text-xs tracking-widest">{MONTHS[selectedMonth === -1 ? 0 : selectedMonth]} {selectedYear} Dönemi Verileri</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <input type="text" placeholder="Hızlı işlem ara..." className="bg-white border-2 border-slate-100 rounded-2xl px-5 py-3 outline-none focus:border-amber-500 shadow-sm font-bold text-sm w-full sm:w-64" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
            <select value={selectedMonth} onChange={(e) => setSelectedMonth(parseInt(e.target.value))} className="bg-white border-2 border-slate-100 rounded-2xl px-4 py-3 font-black text-xs uppercase cursor-pointer shadow-sm hover:border-slate-300 transition-all">
              <option value={-1}>Tüm Aylar</option>
              {MONTHS.map((m, i) => <option key={m} value={i}>{m}</option>)}
            </select>
            <select value={selectedYear} onChange={(e) => setSelectedYear(parseInt(e.target.value))} className="bg-white border-2 border-slate-100 rounded-2xl px-4 py-3 font-black text-xs uppercase cursor-pointer shadow-sm hover:border-slate-300 transition-all">
              <option value={-1}>Tüm Yıllar</option>
              {years.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
        </div>

        <DashboardSummary transactions={userTransactions} selectedMonth={selectedMonth} selectedYear={selectedYear} />
        
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          <div className="xl:col-span-2"><FinancialCharts transactions={yearlyTransactionsSet} /></div>
          <AiInsights transactions={userTransactions} selectedMonth={selectedMonth === -1 ? 0 : selectedMonth} selectedYear={selectedYear === -1 ? new Date().getFullYear() : selectedYear} />
        </div>

        <div className="mt-12 bg-white rounded-[2.5rem] shadow-2xl border border-slate-100 overflow-hidden">
          <div className="p-8 border-b flex justify-between items-center bg-slate-50/50 backdrop-blur-sm">
            <h3 className="text-2xl font-black flex items-center gap-3 text-black">
              <div className="p-2 bg-amber-500 rounded-xl text-white shadow-lg"><Receipt size={24} /></div>
              İşlem Listesi
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-slate-400 text-[10px] uppercase font-black tracking-[0.15em] border-b">
                <tr>
                  <th className="px-8 py-5">İşlem Tarihi</th>
                  <th className="px-8 py-5">Cari Ünvan / VKN</th>
                  <th className="px-8 py-5">Fatura Bilgisi</th>
                  <th className="px-8 py-5">Kategori</th>
                  <th className="px-8 py-5 text-right">Tutar (Net)</th>
                  <th className="px-8 py-5 text-center">Yönetim</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTransactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-amber-50/30 transition-all group border-l-4 border-l-transparent hover:border-l-amber-500">
                    <td className="px-8 py-6 text-sm text-slate-500 font-bold">{new Date(tx.date).toLocaleDateString('tr-TR')}</td>
                    <td className="px-8 py-6">
                      <div className="flex flex-col">
                        <span className="text-base font-black text-neutral-800">{tx.vendorName}</span>
                        <span className="text-[10px] text-slate-400 font-mono tracking-tighter">{tx.taxId || 'BELİRTİLMEDİ'}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className="text-xs font-mono bg-slate-100 px-3 py-1.5 rounded-lg text-slate-600 font-bold">{tx.invoiceNo || 'Faturasız İşlem'}</span>
                    </td>
                    <td className="px-8 py-6">
                      <span className="px-3 py-1.5 bg-neutral-900 rounded-xl text-[10px] font-black text-amber-500 uppercase tracking-widest">{tx.category}</span>
                    </td>
                    <td className={`px-8 py-6 text-lg font-black text-right tabular-nums ${tx.type === TransactionType.INCOME ? 'text-green-600' : 'text-neutral-900'}`}>
                      {tx.type === TransactionType.EXPENSE && '- '}{formatCurrency(tx.amount)}
                    </td>
                    <td className="px-8 py-6 text-center">
                      <div className="flex justify-center gap-2">
                        <button type="button" onClick={() => { setEditingTransaction(tx); setShowForm(true); }} className="p-3 text-slate-400 hover:text-amber-600 hover:bg-white rounded-2xl shadow-sm transition-all" title="Düzenle">{ICONS.Edit}</button>
                        <button type="button" onClick={() => deleteTransaction(tx.id)} className="p-3 text-red-300 hover:text-red-600 hover:bg-white rounded-2xl shadow-sm transition-all" title="Sil">{ICONS.Delete}</button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredTransactions.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-8 py-32 text-center">
                      <div className="flex flex-col items-center gap-4">
                        <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center text-slate-200">
                          <Receipt size={40} />
                        </div>
                        <p className="text-slate-400 font-bold italic">Kayıt bulunamadı.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/40 backdrop-blur-xl">
            <div className="max-w-2xl w-full animate-in zoom-in-95 duration-200">
              <TransactionForm onSubmit={handleAddOrEdit} onCancel={() => { setShowForm(false); setEditingTransaction(null); }} initialData={editingTransaction} />
            </div>
          </div>
        )}
      </main>

      <footer className="bg-neutral-900 py-16 mt-20 border-t border-neutral-800">
        <div className="max-w-7xl mx-auto px-8 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex flex-col items-center md:items-start gap-4">
            <div className="flex items-center gap-3">
              <div className="bg-amber-500 p-2 rounded-xl text-neutral-900 shadow-xl"><span className="font-black text-sm">MF</span></div>
              <span className="font-black text-2xl text-white uppercase tracking-tighter">Mesut Finans</span>
            </div>
            <p className="text-neutral-500 text-xs font-bold max-w-xs text-center md:text-left">Profesyonel muhasebe ve finansal takip asistanı.</p>
          </div>
          <div className="text-center md:text-right">
            <span className="text-[10px] uppercase font-black tracking-[0.3em] text-neutral-600 block mb-2">Developed by Mesut Finans</span>
            <span className="text-xs font-bold text-neutral-400 uppercase">© 2024 Tüm Hakları Saklıdır.</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
