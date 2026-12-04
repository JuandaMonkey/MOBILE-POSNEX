import { HttpErrorResponse } from '@angular/common/http';
import { TimeoutError } from 'rxjs';

/** `true` si no hubo respuesta: no se sabe si el servidor alcanzó a procesar la petición. */
export function isConnectionError(error: unknown): boolean {
  if (error instanceof TimeoutError) return true;
  // Con HTTP nativo una falla de red puede llegar sin código de estado válido.
  return error instanceof HttpErrorResponse && (!error.status || error.status < 100);
}

export function errorStatus(error: unknown): number {
  return error instanceof HttpErrorResponse ? error.status : 0;
}

/** Motivo que la API redacta para el usuario, por ejemplo un SKU repetido. */
export function errorDetail(error: unknown): string | null {
  const detail: unknown = error instanceof HttpErrorResponse ? error.error?.detail : null;
  return typeof detail === 'string' && detail ? detail : null;
}

/** Códigos de validación, por ejemplo `DuplicateUserName`. */
export function errorCodes(error: unknown): string[] {
  return error instanceof HttpErrorResponse ? Object.keys(error.error?.errors ?? {}) : [];
}

/** Convierte una falla técnica en un mensaje para el usuario. */
export function describeError(error: unknown, fallback: string): string {
  if (isConnectionError(error)) return 'No se pudo conectar con POSNEX. Revisa tu conexión e intenta de nuevo.';
  const status = errorStatus(error);
  if (status === 400) return errorDetail(error) ?? fallback;
  if (status === 401) return 'Tu sesión terminó. Inicia sesión de nuevo.';
  if (status === 403 || status === 404) return 'Esta información ya no existe o no tienes acceso.';
  if (status === 429) return 'Demasiados intentos. Espera un minuto y vuelve a intentarlo.';
  if (status >= 500) return 'POSNEX no está disponible en este momento. Intenta más tarde.';
  return fallback;
}

/** Para operaciones con `RequestKey`: repetirlas con los mismos datos no las duplica. */
export function describeRetryableError(error: unknown, fallback: string): string {
  return isConnectionError(error)
    ? 'No hubo respuesta de POSNEX. Revisa tu conexión y vuelve a intentarlo sin cambiar los datos: no se duplicará.'
    : describeError(error, fallback);
}
