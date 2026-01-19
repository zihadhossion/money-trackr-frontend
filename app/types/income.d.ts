import { Category } from './category.d';

export interface Income {
  _id: string;
  amount: number;
  category: string;
  source: string;
  date: string;
  notes: string;
}
