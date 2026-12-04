import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { NewStockMovement, StockMovement } from '../models/stock-movement.model';
import { businessUrl } from './business-url';

@Injectable({ providedIn: 'root' })
export class StockMovementRepository {
  private readonly http = inject(HttpClient);

  list(businessId: string, productId: string): Observable<StockMovement[]> {
    return this.http.get<StockMovement[]>(businessUrl(businessId, 'products', productId, 'stock-movements'));
  }

  create(businessId: string, productId: string, movement: NewStockMovement): Observable<StockMovement> {
    return this.http.post<StockMovement>(businessUrl(businessId, 'products', productId, 'stock-movements'), movement);
  }
}
