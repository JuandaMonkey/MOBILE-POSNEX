import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../core/api.config';
import { Business, NewBusiness } from '../models/business.model';

@Injectable({ providedIn: 'root' })
export class BusinessRepository {
  private readonly http = inject(HttpClient);

  list(): Observable<Business[]> { return this.http.get<Business[]>(`${API_BASE_URL}/businesses`); }
  create(business: NewBusiness): Observable<Business> { return this.http.post<Business>(`${API_BASE_URL}/businesses`, business); }
}
