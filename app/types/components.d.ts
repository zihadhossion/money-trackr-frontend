import type { ReactNode } from 'react';
import type { CategoryData, TrendData } from './dashboard';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  title?: string;
  subtitle?: string;
  maxWidth?: string;
}

export interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'warning' | 'info';
}

export interface StatCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
    invertColor?: boolean;
  };
  color?: 'primary' | 'success' | 'danger' | 'warning';
}

export interface ExpenseChartProps {
  data: CategoryData[];
  currency?: string;
}

export interface IncomeExpenseChartProps {
  data: TrendData[];
  currency?: string;
}
