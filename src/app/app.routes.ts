import { Routes } from '@angular/router';
import { requireAuth, requireBusiness } from './core/auth.guards';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'businesses' },
  { path: 'login', loadComponent: () => import('./features/auth/auth.page').then(m => m.AuthPage) },
  { path: 'businesses', canActivate: [requireAuth], loadComponent: () => import('./features/businesses/businesses.page').then(m => m.BusinessesPage) },
  { path: 'businesses/new', canActivate: [requireAuth], loadComponent: () => import('./features/businesses/new-business.page').then(m => m.NewBusinessPage) },
  { path: 'products', canActivate: [requireBusiness], loadComponent: () => import('./features/products/products.page').then(m => m.ProductsPage) },
  { path: 'scan', canActivate: [requireBusiness], loadComponent: () => import('./features/products/scan.page').then(m => m.ScanPage) },
  { path: 'permissions', loadComponent: () => import('./features/permissions/permissions.page').then(m => m.PermissionsPage) },
  { path: '**', redirectTo: '' }
];
