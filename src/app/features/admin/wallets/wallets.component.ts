import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { startWith } from 'rxjs/operators';
import { WalletApiService } from '../../../core/services/wallet-api.service';
import { ToastService } from '../../../core/services/toast.service';
import { Wallet } from '../../../core/models/wallet.model';
import { XofPipe } from '../../../core/pipes/xof.pipe';
import { PhonePipe } from '../../../core/pipes/phone.pipe';
import { LoaderComponent } from '../../../shared/components/loader/loader.component';

type ActionMode = 'deposit' | 'withdraw' | 'create' | null;

@Component({
  selector: 'app-wallets',
  standalone: true,
  imports: [ReactiveFormsModule, DatePipe, XofPipe, PhonePipe, LoaderComponent],
  templateUrl: './wallets.component.html',
  styleUrl: './wallets.component.scss',
})
export class WalletsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly walletApi = inject(WalletApiService);
  private readonly toast = inject(ToastService);

  /* State */
  loading = signal(false);
  actionLoading = signal(false);
  wallets = signal<Wallet[]>([]);
  total = signal(0);
  totalPages = signal(0);
  page = signal(0);
  readonly pageSize = 10;

  selectedWallet = signal<Wallet | null>(null);
  actionMode = signal<ActionMode>(null);

  /* Search */
  searchForm = this.fb.group({ phone: [''] });

  /* Create */
  createForm = this.fb.group({
    phone: ['', [Validators.required, Validators.pattern(/^\d{9}$/)]],
    owner: ['', Validators.required],
    initialBalance: [0, Validators.min(0)],
  });

  /* Deposit */
  depositForm = this.fb.group({
    amount: [0, [Validators.required, Validators.min(1)]],
  });

  /* Withdraw */
  withdrawForm = this.fb.group({
    amount: [0, [Validators.required, Validators.min(1)]],
  });

  private readonly withdrawAmountSig = toSignal(
    this.withdrawForm.get('amount')!.valueChanges.pipe(startWith(0)),
    { initialValue: 0 }
  );

  readonly withdrawFee = computed(() =>
    Math.min((this.withdrawAmountSig() ?? 0) * 0.01, 5000)
  );

  readonly withdrawTotal = computed(
    () => (this.withdrawAmountSig() ?? 0) + this.withdrawFee()
  );

  readonly pages = computed(() => Array.from({ length: this.totalPages() }, (_, i) => i));

  ngOnInit() {
    this.loadWallets();
  }

  loadWallets() {
    this.loading.set(true);
    const phone = this.searchForm.value.phone?.trim() || undefined;
    this.walletApi.getWallets(this.page(), this.pageSize, phone).subscribe({
      next: res => {
        this.wallets.set(res.content);
        this.total.set(res.totalElements);
        this.totalPages.set(res.totalPages);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  search() {
    this.page.set(0);
    this.loadWallets();
  }

  clearSearch() {
    this.searchForm.reset();
    this.page.set(0);
    this.loadWallets();
  }

  goToPage(p: number) {
    if (p < 0 || p >= this.totalPages()) return;
    this.page.set(p);
    this.loadWallets();
  }

  openAction(wallet: Wallet, mode: ActionMode) {
    if (this.selectedWallet()?.id === wallet.id && this.actionMode() === mode) {
      this.closeAction();
      return;
    }
    this.selectedWallet.set(wallet);
    this.actionMode.set(mode);
    this.depositForm.reset({ amount: 0 });
    this.withdrawForm.reset({ amount: 0 });
  }

  openCreate() {
    this.actionMode.set(this.actionMode() === 'create' ? null : 'create');
    this.createForm.reset({ initialBalance: 0 });
  }

  closeAction() {
    this.selectedWallet.set(null);
    this.actionMode.set(null);
  }

  createWallet() {
    if (this.createForm.invalid) return;
    const { phone, owner, initialBalance } = this.createForm.value;
    this.actionLoading.set(true);
    this.walletApi.createWallet({ phone: phone!, owner: owner!, initialBalance: initialBalance ?? 0 }).subscribe({
      next: w => {
        this.toast.success(`Portefeuille créé pour ${w.phone}`);
        this.actionLoading.set(false);
        this.actionMode.set(null);
        this.loadWallets();
      },
      error: () => this.actionLoading.set(false),
    });
  }

  deposit() {
    const wallet = this.selectedWallet();
    if (!wallet || this.depositForm.invalid) return;
    this.actionLoading.set(true);
    this.walletApi.deposit(wallet.id, { amount: this.depositForm.value.amount! }).subscribe({
      next: updated => {
        this.toast.success(`Dépôt effectué — nouveau solde : ${updated.balance.toLocaleString('fr-FR')} XOF`);
        this.actionLoading.set(false);
        this.closeAction();
        this.loadWallets();
      },
      error: () => this.actionLoading.set(false),
    });
  }

  withdraw() {
    const wallet = this.selectedWallet();
    if (!wallet || this.withdrawForm.invalid) return;
    this.actionLoading.set(true);
    this.walletApi.withdraw({ phone: wallet.phone, amount: this.withdrawForm.value.amount! }).subscribe({
      next: updated => {
        this.toast.success(`Retrait effectué — nouveau solde : ${updated.balance.toLocaleString('fr-FR')} XOF`);
        this.actionLoading.set(false);
        this.closeAction();
        this.loadWallets();
      },
      error: () => this.actionLoading.set(false),
    });
  }
}
