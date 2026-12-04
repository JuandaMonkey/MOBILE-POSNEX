import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Category, CategoryInput } from '../models/category.model';
import { businessUrl } from './business-url';

@Injectable({ providedIn: 'root' })
export class CategoryRepository {
  private readonly http = inject(HttpClient);

  list(businessId: string): Observable<Category[]> { return this.http.get<Category[]>(businessUrl(businessId, 'categories')); }
  create(businessId: string, category: CategoryInput): Observable<Category> { return this.http.post<Category>(businessUrl(businessId, 'categories'), category); }
  update(businessId: string, id: string, category: CategoryInput): Observable<Category> { return this.http.put<Category>(businessUrl(businessId, 'categories', id), category); }
  delete(businessId: string, id: string): Observable<unknown> { return this.http.delete(businessUrl(businessId, 'categories', id)); }
}
