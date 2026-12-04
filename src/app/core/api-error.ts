import { HttpErrorResponse } from '@angular/common/http';
import { TimeoutError } from 'rxjs';

/** `true` si no hubo respuesta: no se sabe si el servidor alcanzó a procesar la petición. */
export function isConnectionError(error: unknown): boolean {
  if (error instanceof TimeoutError) return true;
  // Con HTTP nativo una falla de red puede llegar sin código de estado válido.
  return error instanceof HttpErrorResponse && (!error.status || error.status < 100);
}

/** Convierte una falla técnica en un mensaje para el usuario. */
export function describeError(error: unknown, fallback: string): string {
  if (isConnectionError(error)) return 'No se pudo conectar con POSNEX. Revisa tu conexión e intenta de nuevo.';
  if (!(error instanceof HttpErrorResponse)) return fallback;
  if (error.status === 401) return 'Tu sesión terminó. Inicia sesión de nuevo.';
  if (error.status === 403 || error.status === 404) return 'No tienes acceso a esta información.';
  if (error.status === 429) return 'Demasiados intentos. Espera un minuto y vuelve a intentarlo.';
  if (error.status >= 500) return 'POSNEX no está disponible en este momento. Intenta más tarde.';
  return fallback;
}
