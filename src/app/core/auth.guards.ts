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
