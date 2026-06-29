import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { startWith } from 'rxjs/operators';
import { RouterLink } from '@angular/router';
import { BalanceStore } from '../../../core/services/balance-store.service';
import { WalletApiService } from '../../../core/services/wallet-api.service';
import { ToastService } from '../../../core/services/toast.service';
import { XofPipe } from '../../../core/pipes/xof.pipe';
import { PhonePipe } from '../../../core/pipes/phone.pipe';
import { LoaderComponent } from '../../../shared/components/loader/loader.component';

@Component({
  selector: 'app-transfer',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule, XofPipe, PhonePipe, LoaderComponent],
  templateUrl: './transfer.component.html',
  styleUrl: './transfer.component.scss',
})
export class TransferComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  readonly store = inject(BalanceStore);
  private readonly walletApi = inject(WalletApiService);
  private readonly toast = inject(ToastService);

  loading = signal(false);
  success = signal(false);

  form = this.fb.group({
    toPhone: ['', [Validators.required, Validators.pattern(/^\d{9}$/)]],
    amount: [0, [Validators.required, Validators.min(1)]],
  });

  private readonly amountSignal = toSignal(
    this.form.get('amount')!.valueChanges.pipe(startWith(0)),
    { initialValue: 0 }
  );

  readonly withdrawFee = computed(() =>
    Math.min((this.amountSignal() ?? 0) * 0.01, 5000)
  );

  readonly totalDeducted = computed(
    () => (this.amountSignal() ?? 0) + this.withdrawFee()
  );

  ngOnInit() {
    if (!this.store.phone()) {
      this.toast.warning('Veuillez d\'abord charger votre portefeuille sur le tableau de bord.');
    }
  }

  submit() {
    if (this.form.invalid || !this.store.phone()) return;
    this.loading.set(true);
    const { toPhone, amount } = this.form.value;

    this.walletApi
      .transfer({
        fromPhone: this.store.phone(),
        toPhone: toPhone!,
        amount: amount!,
      })
      .subscribe({
        next: () => {
          this.toast.success(`Transfert de ${amount?.toLocaleString('fr-FR')} XOF effectué !`);
          this.refreshBalance();
          this.success.set(true);
          this.form.reset({ toPhone: '', amount: 0 });
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
  }

  newTransfer() {
    this.success.set(false);
  }

  private refreshBalance() {
    this.walletApi
      .getBalance(this.store.phone())
      .subscribe(res => this.store.setBalance(res.balance));
  }
}
