import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../core/api.config';

/** Teléfonos a los que la API envía avisos de pedidos. */
@Injectable({ providedIn: 'root' })
export class PushRepository {
  private readonly http = inject(HttpClient);

  register(token: string): Observable<unknown> { return this.http.post(`${API_BASE_URL}/push/devices`, { token }); }
  unregister(token: string): Observable<unknown> { return this.http.post(`${API_BASE_URL}/push/unregister`, { endpoint: token }); }
}
