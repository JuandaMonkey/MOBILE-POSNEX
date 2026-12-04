import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { NewSale, Sale } from '../models/sale.model';
import { businessUrl } from './business-url';

@Injectable({ providedIn: 'root' })
export class SaleRepository {
  private readonly http = inject(HttpClient);

  list(businessId: string): Observable<Sale[]> { return this.http.get<Sale[]>(businessUrl(businessId, 'sales')); }
  create(businessId: string, sale: NewSale): Observable<Sale> { return this.http.post<Sale>(businessUrl(businessId, 'sales'), sale); }
}
