import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { API_BASE_URL } from '../core/api.config';
import { Product } from '../models/product.model';

@Injectable({ providedIn: 'root' })
export class ProductRepository {
  private readonly http = inject(HttpClient);

  listActive(businessId: string): Observable<Product[]> {
    return this.http.get<Product[]>(`${API_BASE_URL}/businesses/${businessId}/products`)
      .pipe(map(products => products.filter(product => product.isActive)));
  }
}
