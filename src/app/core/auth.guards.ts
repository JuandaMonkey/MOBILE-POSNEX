import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SessionService } from '../services/session.service';

export const requireAuth: CanActivateFn = () =>
  inject(SessionService).isAuthenticated() || inject(Router).parseUrl('/login');

export const requireBusiness: CanActivateFn = () => {
  const session = inject(SessionService);
  if (!session.isAuthenticated()) return inject(Router).parseUrl('/login');
  return !!session.business() || inject(Router).parseUrl('/businesses');
};

/** La API solo registra ventas en negocios de comercio; los restaurantes usan comandas. */
export const requireStore: CanActivateFn = () => {
  const business = inject(SessionService).business();
  return business?.type === 'Ecommerce' || inject(Router).parseUrl(business ? '/business/inventory' : '/businesses');
};
