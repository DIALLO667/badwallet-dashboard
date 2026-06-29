import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Injectable({ providedIn: 'root' })
export class BalanceStore {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  private readonly _balance = signal<number>(0);
  private readonly _phone = signal<string>(
    this.isBrowser ? (localStorage.getItem('bw_phone') ?? '') : ''
  );
  private readonly _loading = signal<boolean>(false);

  readonly balance = this._balance.asReadonly();
  readonly phone = this._phone.asReadonly();
  readonly loading = this._loading.asReadonly();

  readonly formattedBalance = computed(
    () => `${this._balance().toLocaleString('fr-FR')} XOF`
  );

  setBalance(val: number) {
    this._balance.set(val);
  }

  setPhone(val: string) {
    this._phone.set(val);
    if (this.isBrowser) localStorage.setItem('bw_phone', val);
  }

  setLoading(val: boolean) {
    this._loading.set(val);
  }

  clear() {
    this._phone.set('');
    this._balance.set(0);
    if (this.isBrowser) localStorage.removeItem('bw_phone');
  }
}
