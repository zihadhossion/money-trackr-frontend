export interface Overview {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  budgetUsed: number;
  budgetLimit: number;
}

export interface CategoryData {
  category: string;
  total: number;
  percentage: number;
}

export interface TrendData {
  month: string;
  income: number;
  expenses: number;
}
