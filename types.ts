
export enum TransactionType {
  INCOME = 'GELİR',
  EXPENSE = 'GİDER'
}

export enum Category {
  RENT = 'Kira',
  SALARY = 'Maaş',
  SALE = 'Satış',
  TAX = 'Vergi',
  UTILITIES = 'Fatura',
  SUPPLIES = 'Malzeme',
  MARKETING = 'Pazarlama',
  OTHER = 'Diğer'
}

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  password?: string;
}

export interface Transaction {
  id: string;
  userId: string; // Hangi kullanıcıya ait olduğu
  year: number;
  month: number;
  type: TransactionType;
  description: string;
  category: Category;
  amount: number;
  date: string;
  vendorName: string;
  taxId: string;
  invoiceNo: string;
}

export interface MonthlyStats {
  month: number;
  year: number;
  totalIncome: number;
  totalExpense: number;
  netProfit: number;
}
