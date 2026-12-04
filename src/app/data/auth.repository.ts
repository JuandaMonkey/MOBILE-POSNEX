import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../core/api.config';
import { Credentials, LoginResponse } from '../models/auth.model';

@Injectable({ providedIn: 'root' })
export class AuthRepository {
  private readonly http = inject(HttpClient);

  login(credentials: Credentials): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${API_BASE_URL}/auth/login?useCookies=false`, credentials);
  }

  register(credentials: Credentials): Observable<unknown> {
    return this.http.post(`${API_BASE_URL}/auth/register`, credentials);
  }
}
