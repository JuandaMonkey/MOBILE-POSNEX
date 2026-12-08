import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Comanda, ComandaStatus, MenuItem, NewComanda, PayMethod, RestaurantSettings, SaveComanda, SaveWaiter, Waiter } from '../models/restaurant.model';
import { businessUrl } from './business-url';

/** Lo que hace el dueño en su restaurante: menú, meseros, comandas y cobro en caja. */
@Injectable({ providedIn: 'root' })
export class RestaurantRepository {
  private readonly http = inject(HttpClient);
  private url(businessId: string, ...parts: string[]): string { return businessUrl(businessId, 'restaurant', ...parts); }

  menu(businessId: string): Observable<MenuItem[]> { return this.http.get<MenuItem[]>(this.url(businessId, 'menu')); }

  waiters(businessId: string): Observable<Waiter[]> { return this.http.get<Waiter[]>(this.url(businessId, 'waiters')); }
  createWaiter(businessId: string, waiter: SaveWaiter): Observable<Waiter> { return this.http.post<Waiter>(this.url(businessId, 'waiters'), waiter); }
  updateWaiter(businessId: string, id: string, waiter: SaveWaiter): Observable<Waiter> {
    return this.http.put<Waiter>(this.url(businessId, 'waiters', id), waiter);
  }
  deleteWaiter(businessId: string, id: string): Observable<unknown> { return this.http.delete(this.url(businessId, 'waiters', id)); }

  orders(businessId: string): Observable<Comanda[]> { return this.http.get<Comanda[]>(this.url(businessId, 'orders')); }
  /** Repetir el envío con el mismo `clientRequestId` no duplica la comanda. */
  createOrder(businessId: string, order: NewComanda): Observable<Comanda> { return this.http.post<Comanda>(this.url(businessId, 'orders'), order); }
  updateOrder(businessId: string, id: string, order: SaveComanda): Observable<Comanda> { return this.http.put<Comanda>(this.url(businessId, 'orders', id), order); }
  changeStatus(businessId: string, id: string, status: ComandaStatus): Observable<Comanda> {
    return this.http.patch<Comanda>(this.url(businessId, 'orders', id, 'status'), { status });
  }
  checkout(businessId: string, id: string, method: PayMethod, amount: number, reference: string | null): Observable<Comanda> {
    return this.http.post<Comanda>(this.url(businessId, 'orders', id, 'checkout'), { payments: [{ method, amount, reference }] });
  }

  settings(businessId: string): Observable<RestaurantSettings> { return this.http.get<RestaurantSettings>(this.url(businessId, 'settings')); }
  saveSettings(businessId: string, settings: RestaurantSettings): Observable<RestaurantSettings> {
    return this.http.put<RestaurantSettings>(this.url(businessId, 'settings'), settings);
  }
}
