import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SessionService } from '../services/session.service';

/** El mesero no entra a las pantallas del dueño: siempre vuelve a sus mesas. */
export const requireAuth: CanActivateFn = () => {
  const session = inject(SessionService);
  if (!session.isAuthenticated()) return inject(Router).parseUrl('/login');
  return !session.isWaiter() || inject(Router).parseUrl('/mesero');
};

export const requireWaiter: CanActivateFn = () => {
  const session = inject(SessionService);
  return session.isWaiter() || inject(Router).parseUrl(session.isAuthenticated() ? '/businesses' : '/login?mesero=1');
};

export const requireBusiness: CanActivateFn = () => {
  const session = inject(SessionService);
  if (!session.isAuthenticated()) return inject(Router).parseUrl('/login');
  if (session.isWaiter()) return inject(Router).parseUrl('/mesero');
  return !!session.business() || inject(Router).parseUrl('/businesses');
};

/** La API solo registra ventas en negocios de comercio; los restaurantes usan comandas. */
export const requireStore: CanActivateFn = () => {
  const business = inject(SessionService).business();
  return business?.type === 'Ecommerce' || inject(Router).parseUrl(business ? '/business/inventory' : '/businesses');
};

/** Comandas, meseros y cobro en caja son solo de restaurantes. */
export const requireRestaurant: CanActivateFn = () => {
  const business = inject(SessionService).business();
  return business?.type === 'Restaurant' || inject(Router).parseUrl(business ? '/business/inventory' : '/businesses');
};
