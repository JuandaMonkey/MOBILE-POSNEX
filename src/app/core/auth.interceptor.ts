import { inject } from '@angular/core';
import { HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError, timeout } from 'rxjs';
import { SessionService } from '../services/session.service';
import { API_BASE_URL, REQUEST_TIMEOUT_MS } from './api.config';
import { errorStatus } from './api-error';

/** Limita el tiempo de espera de todas las peticiones. */
export const timeoutInterceptor: HttpInterceptorFn = (request, next) => next(request).pipe(timeout(REQUEST_TIMEOUT_MS));

/** Adjunta el token solo a la API de POSNEX, nunca a otras direcciones. */
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  if (!request.url.startsWith(`${API_BASE_URL}/`) || request.url.startsWith(`${API_BASE_URL}/auth/`)) return next(request);
  const session = inject(SessionService);
  const token = session.token();
  return next(token ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : request).pipe(
    catchError(error => {
      // Una respuesta tardía de la sesión anterior no debe cerrar la nueva.
      if (errorStatus(error) === 401 && token === session.token()) session.close();
      return throwError(() => error);
    })
  );
};
