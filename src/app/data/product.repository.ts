import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { NewProduct, Product, ProductInput } from '../models/product.model';
import { businessUrl } from './business-url';

@Injectable({ providedIn: 'root' })
export class ProductRepository {
  private readonly http = inject(HttpClient);

  list(businessId: string): Observable<Product[]> { return this.http.get<Product[]>(businessUrl(businessId, 'products')); }
  get(businessId: string, id: string): Observable<Product> { return this.http.get<Product>(businessUrl(businessId, 'products', id)); }
  create(businessId: string, product: NewProduct): Observable<Product> { return this.http.post<Product>(businessUrl(businessId, 'products'), product); }
  update(businessId: string, id: string, product: ProductInput): Observable<Product> { return this.http.put<Product>(businessUrl(businessId, 'products', id), product); }
  delete(businessId: string, id: string): Observable<unknown> { return this.http.delete(businessUrl(businessId, 'products', id)); }
}
