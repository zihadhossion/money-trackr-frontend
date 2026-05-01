import api from './api';
import type { Lending, CreateLendingDto } from '../types/lending.d';

export { LendingType } from '../enums/lending-type.enum';
export { LendingStatus } from '../enums/lending-status.enum';

export const lendingService = {
  getAll: async (startDate?: string, endDate?: string, page = 1, limit = 10) => {
    let url = `/lending?page=${page}&limit=${limit}`;
    if (startDate) url += `&startDate=${startDate}`;
    if (endDate) url += `&endDate=${endDate}`;
    
    const response = await api.get<{ lendings: Lending[]; total: number; page: number; totalPages: number }>(url);
    return response.data;
  },

  getSummary: async () => {
    const response = await api.get<{ totalLent: number; totalBorrowed: number }>('/lending/summary');
    return response.data;
  },

  create: async (data: CreateLendingDto) => {
    const response = await api.post<Lending>('/lending', data);
    return response.data;
  },

  update: async (id: string, data: Partial<Lending>) => {
    // Sanitize payload to remove immutable fields that cause 400 Bad Request
    const { amount, personName, type, date, dueDate, status, remainingAmount, notes } = data;
    const cleanData = { amount, personName, type, date, dueDate, status, remainingAmount, notes };
    
    // Remove undefined keys so we don't send explicit undefined values (though JSON.stringify handles this, it's cleaner)
    Object.keys(cleanData).forEach(key => cleanData[key as keyof typeof cleanData] === undefined && delete cleanData[key as keyof typeof cleanData]);

    const response = await api.patch<Lending>(`/lending/${id}`, cleanData);
    return response.data;
  },

  addRepayment: async (id: string, amount: number) => {
    const response = await api.post<Lending>(`/lending/${id}/repayment`, { amount });
    return response.data;
  },

  delete: async (id: string) => {
    await api.delete(`/lending/${id}`);
  },
};
