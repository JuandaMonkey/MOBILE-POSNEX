import { API_BASE_URL } from '../core/api.config';

/** Ruta de un recurso del negocio. Cada parte se codifica para que no pueda alterar la dirección. */
export function businessUrl(businessId: string, ...parts: string[]): string {
  return [`${API_BASE_URL}/businesses`, ...[businessId, ...parts].map(encodeURIComponent)].join('/');
}
