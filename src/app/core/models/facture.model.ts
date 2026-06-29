export interface Facture {
  code: string;
  label: string;
  amount: number;
  period: string;
  dueDate?: string;
  isPaid?: boolean;
}
