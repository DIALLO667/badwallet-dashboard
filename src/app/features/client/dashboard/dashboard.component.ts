import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { BalanceStore } from '../../../core/services/balance-store.service';
import { WalletApiService } from '../../../core/services/wallet-api.service';
import { ToastService } from '../../../core/services/toast.service';
import { XofPipe } from '../../../core/pipes/xof.pipe';
import { PhonePipe } from '../../../core/pipes/phone.pipe';
import { LoaderComponent } from '../../../shared/components/loader/loader.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule, XofPipe, PhonePipe, LoaderComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  readonly store = inject(BalanceStore);
  private readonly walletApi = inject(WalletApiService);
  private readonly toast = inject(ToastService);

  loading = signal(false);

  phoneForm = this.fb.group({
    phone: [
      '',
      [Validators.required, Validators.pattern(/^\d{9}$/)],
    ],
  });

  ngOnInit() {
    const saved = this.store.phone();
    if (saved) {
      this.phoneForm.patchValue({ phone: saved });
      this.refreshBalance(saved);
    }
  }

  loadWallet() {
    if (this.phoneForm.invalid) return;
    const phone = this.phoneForm.value.phone!.trim();
    this.store.setPhone(phone);
    this.refreshBalance(phone);
  }

  clearWallet() {
    this.store.clear();
    this.phoneForm.reset();
  }

  private refreshBalance(phone: string) {
    this.loading.set(true);
    this.walletApi.getBalance(phone).subscribe({
      next: res => {
        this.store.setBalance(res.balance);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}
