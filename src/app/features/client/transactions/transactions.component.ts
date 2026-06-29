import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BalanceStore } from '../../../core/services/balance-store.service';
import { WalletApiService } from '../../../core/services/wallet-api.service';
import { Transaction, TransactionType } from '../../../core/models/transaction.model';
import { XofPipe } from '../../../core/pipes/xof.pipe';
import { LoaderComponent } from '../../../shared/components/loader/loader.component';

@Component({
  selector: 'app-transactions',
  standalone: true,
  imports: [RouterLink, FormsModule, DatePipe, XofPipe, LoaderComponent],
  templateUrl: './transactions.component.html',
  styleUrl: './transactions.component.scss',
})
export class TransactionsComponent implements OnInit {
  readonly store = inject(BalanceStore);
  private readonly walletApi = inject(WalletApiService);

  loading = signal(false);
  transactions = signal<Transaction[]>([]);
  filterType = signal<TransactionType | ''>('');

  readonly filtered = computed(() => {
    const type = this.filterType();
    const all = this.transactions();
    return type ? all.filter(t => t.type === type) : all;
  });

  ngOnInit() {
    if (this.store.phone()) this.load();
  }

  load() {
    this.loading.set(true);
    this.walletApi.getTransactions(this.store.phone()).subscribe({
      next: list => {
        this.transactions.set(list);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  typeLabel(type: TransactionType): string {
    return (
      {
        DEPOSIT: 'Dépôt',
        WITHDRAWAL: 'Retrait',
        TRANSFER: 'Transfert',
        BILL_PAYMENT: 'Facture',
      }[type] ?? type
    );
  }

  statusClass(status: string): string {
    return (
      { SUCCESS: 'badge--success', FAILED: 'badge--error', PENDING: 'badge--pending' }[
        status
      ] ?? 'badge--info'
    );
  }

  isCredit(t: Transaction): boolean {
    return t.type === 'DEPOSIT';
  }
}
