import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  Wallet,
  WalletPage,
  CreateWalletRequest,
  DepositRequest,
  WithdrawRequest,
  TransferRequest,
  PayFactureRequest,
} from '../models/wallet.model';
import { Transaction } from '../models/transaction.model';

@Injectable({ providedIn: 'root' })
export class WalletApiService {
  private readonly http = inject(HttpClient);
  private readonly BASE = 'http://localhost:8080/api/wallets';

  getWallets(page = 0, size = 10, phone?: string): Observable<WalletPage> {
    let params = new HttpParams().set('page', page).set('size', size);
    if (phone) params = params.set('phone', phone);
    return this.http.get<WalletPage>(this.BASE, { params });
  }

  getWalletByPhone(phone: string): Observable<Wallet> {
    return this.http.get<Wallet>(`${this.BASE}/${phone}`);
  }

  getBalance(phone: string): Observable<{ balance: number; phone: string }> {
    return this.http.get<{ balance: number; phone: string }>(
      `${this.BASE}/${phone}/balance`
    );
  }

  createWallet(req: CreateWalletRequest): Observable<Wallet> {
    return this.http.post<Wallet>(this.BASE, req);
  }

  deposit(id: string, req: DepositRequest): Observable<Wallet> {
    return this.http.post<Wallet>(`${this.BASE}/${id}/deposit`, req);
  }

  withdraw(req: WithdrawRequest): Observable<Wallet> {
    return this.http.post<Wallet>(`${this.BASE}/withdraw`, req);
  }

  transfer(req: TransferRequest): Observable<unknown> {
    return this.http.post<unknown>(`${this.BASE}/pay`, req);
  }

  getTransactions(phone: string): Observable<Transaction[]> {
    return this.http.get<Transaction[]>(
      `${this.BASE}/transallets/${phone}/transactions`
    );
  }

  payFacture(req: PayFactureRequest): Observable<unknown> {
    return this.http.post<unknown>(`${this.BASE}/pay-factures`, req);
  }
}
