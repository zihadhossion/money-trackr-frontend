import { LendingType } from '../enums/lending-type.enum';
import { LendingStatus } from '../enums/lending-status.enum';

export interface Lending {
  _id: string;
  amount: number;
  personName: string;
  type: LendingType;
  date: string;
  dueDate?: string;
  status: LendingStatus;
  remainingAmount: number;
  notes: string;
}

export interface CreateLendingDto {
  amount: number;
  personName: string;
  type: LendingType;
  date: string;
  dueDate?: string;
  notes?: string;
}
