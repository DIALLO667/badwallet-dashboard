export type TransactionType = 'DEPOSIT' | 'WITHDRAWAL' | 'TRANSFER' | 'BILL_PAYMENT';
export type TransactionStatus = 'SUCCESS' | 'FAILED' | 'PENDING';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  fee?: number;
  timestamp: string;
  description?: string;
  counterparty?: string;
  status: TransactionStatus;
}
