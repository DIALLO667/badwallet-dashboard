import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Facture } from '../models/facture.model';

@Injectable({ providedIn: 'root' })
export class BillingApiService {
  private readonly http = inject(HttpClient);
  private readonly BASE = 'http://localhost:8080/api/external/factures';

  getCurrent(code: string): Observable<Facture> {
    return this.http.get<Facture>(`${this.BASE}/${code}/current`);
  }

  getPeriode(code: string): Observable<{ periode: string }> {
    return this.http.get<{ periode: string }>(`${this.BASE}/${code}/periode`);
  }
}
