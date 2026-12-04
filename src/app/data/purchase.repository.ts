import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { NewPurchase, Purchase, PurchaseDetails } from '../models/purchase.model';
import { businessUrl } from './business-url';

@Injectable({ providedIn: 'root' })
export class PurchaseRepository {
  private readonly http = inject(HttpClient);

  list(businessId: string): Observable<Purchase[]> { return this.http.get<Purchase[]>(businessUrl(businessId, 'purchases')); }
  get(businessId: string, id: string): Observable<Purchase> { return this.http.get<Purchase>(businessUrl(businessId, 'purchases', id)); }
  create(businessId: string, purchase: NewPurchase): Observable<Purchase> { return this.http.post<Purchase>(businessUrl(businessId, 'purchases'), purchase); }
  update(businessId: string, id: string, details: PurchaseDetails): Observable<Purchase> { return this.http.put<Purchase>(businessUrl(businessId, 'purchases', id), details); }
  cancel(businessId: string, id: string): Observable<Purchase> { return this.http.post<Purchase>(businessUrl(businessId, 'purchases', id, 'cancel'), {}); }
}
