import { Component, OnInit, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { interval } from 'rxjs';
import { startWith, switchMap } from 'rxjs/operators';
import { BalanceStore } from '../../../core/services/balance-store.service';
import { WalletApiService } from '../../../core/services/wallet-api.service';
import { XofPipe } from '../../../core/pipes/xof.pipe';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, XofPipe],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent implements OnInit {
  readonly store = inject(BalanceStore);
  private readonly walletApi = inject(WalletApiService);

  ngOnInit() {
    const phone = this.store.phone();
    if (!phone) return;
    interval(30_000)
      .pipe(
        startWith(0),
        switchMap(() => this.walletApi.getBalance(phone))
      )
      .subscribe(res => this.store.setBalance(res.balance));
  }
}
