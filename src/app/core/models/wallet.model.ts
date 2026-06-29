export interface Wallet {
  id: string;
  phone: string;
  owner: string;
  balance: number;
  createdAt: string;
}

export interface WalletPage {
  content: Wallet[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface CreateWalletRequest {
  phone: string;
  owner: string;
  initialBalance?: number;
}

export interface DepositRequest {
  amount: number;
}

export interface WithdrawRequest {
  phone: string;
  amount: number;
}

export interface TransferRequest {
  fromPhone: string;
  toPhone: string;
  amount: number;
}

export interface PayFactureRequest {
  phone: string;
  code: string;
  amount: number;
}
