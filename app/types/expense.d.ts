import { Category } from './category.d';

export interface Expense {
  _id: string;
  amount: number;
  category: string;
  date: string;
  notes: string;
  isRecurring: boolean;
}
