import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CustomerOrder, OrderAction, OrderLink, PaymentSettings, UpdatePaymentSettings } from '../models/customer-order.model';
import { businessUrl } from './business-url';

@Injectable({ providedIn: 'root' })
export class CustomerOrderRepository {
  private readonly http = inject(HttpClient);

  list(businessId: string): Observable<CustomerOrder[]> { return this.http.get<CustomerOrder[]>(businessUrl(businessId, 'customer-orders')); }
  get(businessId: string, id: string): Observable<CustomerOrder> { return this.http.get<CustomerOrder>(businessUrl(businessId, 'customer-orders', id)); }
  /** Repetir una acción ya aplicada devuelve el pedido sin cambiarlo. */
  change(businessId: string, id: string, action: OrderAction): Observable<CustomerOrder> {
    return this.http.post<CustomerOrder>(businessUrl(businessId, 'customer-orders', id, action), {});
  }

  /** Comprobante que subió el cliente (imagen o PDF). */
  receipt(businessId: string, id: string): Observable<Blob> {
    return this.http.get(businessUrl(businessId, 'customer-orders', id, 'payment-receipt'), { responseType: 'blob' });
  }
  confirmPayment(businessId: string, id: string): Observable<CustomerOrder> {
    return this.http.post<CustomerOrder>(businessUrl(businessId, 'customer-orders', id, 'payment', 'confirm'), {});
  }
  rejectPayment(businessId: string, id: string, reason: string): Observable<CustomerOrder> {
    return this.http.post<CustomerOrder>(businessUrl(businessId, 'customer-orders', id, 'payment', 'reject'), { reason });
  }

  paymentSettings(businessId: string): Observable<PaymentSettings> { return this.http.get<PaymentSettings>(businessUrl(businessId, 'payment-settings')); }
  savePaymentSettings(businessId: string, settings: UpdatePaymentSettings): Observable<PaymentSettings> {
    return this.http.put<PaymentSettings>(businessUrl(businessId, 'payment-settings'), settings);
  }

  getLink(businessId: string): Observable<OrderLink> { return this.http.get<OrderLink>(businessUrl(businessId, 'order-link')); }
  /** Genera un link nuevo; el anterior deja de funcionar. */
  createLink(businessId: string): Observable<OrderLink> { return this.http.post<OrderLink>(businessUrl(businessId, 'order-link'), {}); }
  deleteLink(businessId: string): Observable<unknown> { return this.http.delete(businessUrl(businessId, 'order-link')); }
}
