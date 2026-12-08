import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../core/api.config';
import { Comanda, MenuItem, SaveComanda, WaiterSession } from '../models/restaurant.model';

/** Lo que el mesero puede hacer con su cuenta: ver el menú y manejar sus comandas. */
@Injectable({ providedIn: 'root' })
export class WaiterRepository {
  private readonly http = inject(HttpClient);
  private readonly base = `${API_BASE_URL}/waiter`;
  private order(id: string, action?: string): string { return [this.base, 'orders', encodeURIComponent(id), ...(action ? [action] : [])].join('/'); }

  me(): Observable<WaiterSession> { return this.http.get<WaiterSession>(`${this.base}/me`); }
  menu(): Observable<MenuItem[]> { return this.http.get<MenuItem[]>(`${this.base}/menu`); }
  orders(): Observable<Comanda[]> { return this.http.get<Comanda[]>(`${this.base}/orders`); }
  create(order: SaveComanda): Observable<Comanda> { return this.http.post<Comanda>(`${this.base}/orders`, order); }
  update(id: string, order: SaveComanda): Observable<Comanda> { return this.http.put<Comanda>(this.order(id), order); }
  cancel(id: string): Observable<Comanda> { return this.http.post<Comanda>(this.order(id, 'cancel'), null); }
  served(id: string): Observable<Comanda> { return this.http.post<Comanda>(this.order(id, 'served'), null); }
  checkout(id: string, method: 'cash' | 'transfer', reference: string | null): Observable<Comanda> {
    return this.http.post<Comanda>(this.order(id, 'checkout'), { method, reference });
  }
}
