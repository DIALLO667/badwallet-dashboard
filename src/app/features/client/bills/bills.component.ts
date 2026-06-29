import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BalanceStore } from '../../../core/services/balance-store.service';
import { WalletApiService } from '../../../core/services/wallet-api.service';
import { BillingApiService } from '../../../core/services/billing-api.service';
import { ToastService } from '../../../core/services/toast.service';
import { Facture } from '../../../core/models/facture.model';
import { XofPipe } from '../../../core/pipes/xof.pipe';
import { LoaderComponent } from '../../../shared/components/loader/loader.component';

@Component({
  selector: 'app-bills',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule, XofPipe, LoaderComponent],
  templateUrl: './bills.component.html',
  styleUrl: './bills.component.scss',
})
export class BillsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  readonly store = inject(BalanceStore);
  private readonly walletApi = inject(WalletApiService);
  private readonly billingApi = inject(BillingApiService);
  private readonly toast = inject(ToastService);

  loading = signal(false);
  paying = signal(false);
  facture = signal<Facture | null>(null);
  paid = signal(false);

  searchForm = this.fb.group({
    code: ['', [Validators.required, Validators.minLength(2)]],
  });

  ngOnInit() {
    if (!this.store.phone()) {
      this.toast.warning('Veuillez d\'abord charger votre portefeuille sur le tableau de bord.');
    }
  }

  searchFacture() {
    if (this.searchForm.invalid) return;
    const code = this.searchForm.value.code!.trim().toUpperCase();
    this.loading.set(true);
    this.facture.set(null);
    this.paid.set(false);

    this.billingApi.getCurrent(code).subscribe({
      next: f => {
        this.facture.set(f);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  payFacture() {
    const f = this.facture();
    if (!f || !this.store.phone()) return;
    this.paying.set(true);

    this.walletApi
      .payFacture({ phone: this.store.phone(), code: f.code, amount: f.amount })
      .subscribe({
        next: () => {
          this.toast.success(`Facture ${f.code} payée — ${f.amount.toLocaleString('fr-FR')} XOF`);
          this.paid.set(true);
          this.paying.set(false);
          this.walletApi
            .getBalance(this.store.phone())
            .subscribe(res => this.store.setBalance(res.balance));
        },
        error: () => this.paying.set(false),
      });
  }

  reset() {
    this.facture.set(null);
    this.paid.set(false);
    this.searchForm.reset();
  }
}
