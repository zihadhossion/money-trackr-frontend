import axios from './api';

export interface Lending {
  _id: string;
  amount: number;
  personName: string;
  type: 'LENT' | 'BORROWED';
  date: string;
  dueDate?: string;
  status: 'PENDING' | 'PAID' | 'PARTIAL';
  remainingAmount: number;
  notes: string;
}

export interface CreateLendingDto {
  amount: number;
  personName: string;
  type: 'LENT' | 'BORROWED';
  date: string;
  dueDate?: string;
  notes?: string;
}

export const lendingService = {
  getAll: async () => {
    const response = await axios.get<Lending[]>('/lending');
    return response.data;
  },

  getSummary: async () => {
    const response = await axios.get<{ totalLent: number; totalBorrowed: number }>('/lending/summary');
    return response.data;
  },

  create: async (data: CreateLendingDto) => {
    const response = await axios.post<Lending>('/lending', data);
    return response.data;
  },

  update: async (id: string, data: Partial<Lending>) => {
    const response = await axios.patch<Lending>(`/lending/${id}`, data);
    return response.data;
  },

  addRepayment: async (id: string, amount: number) => {
    const response = await axios.post<Lending>(`/lending/${id}/repayment`, { amount });
    return response.data;
  },

  delete: async (id: string) => {
    await axios.delete(`/lending/${id}`);
  },
};
