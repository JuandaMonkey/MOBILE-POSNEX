import { Routes } from '@angular/router';
import { requireAuth, requireBusiness, requireRestaurant, requireStore, requireWaiter } from './core/auth.guards';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'businesses' },
  { path: 'login', loadComponent: () => import('./features/auth/auth.page').then(m => m.AuthPage) },
  { path: 'mesero', canActivate: [requireWaiter], loadComponent: () => import('./features/waiter/waiter.page').then(m => m.WaiterPage) },
  { path: 'businesses', canActivate: [requireAuth], loadComponent: () => import('./features/businesses/businesses.page').then(m => m.BusinessesPage) },
  { path: 'businesses/new', canActivate: [requireAuth], loadComponent: () => import('./features/businesses/new-business.page').then(m => m.NewBusinessPage) },
  {
    path: 'business', canActivate: [requireBusiness], loadComponent: () => import('./features/tabs/tabs.page').then(m => m.TabsPage),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'inventory' },
      { path: 'inventory', loadComponent: () => import('./features/inventory/inventory.page').then(m => m.InventoryPage) },
      { path: 'purchases', loadComponent: () => import('./features/purchases/purchases.page').then(m => m.PurchasesPage) },
      { path: 'sales', canActivate: [requireStore], loadComponent: () => import('./features/sales/sales.page').then(m => m.SalesPage) },
      { path: 'orders', loadComponent: () => import('./features/orders/orders.page').then(m => m.OrdersPage) },
      { path: 'pos', canActivate: [requireRestaurant], loadComponent: () => import('./features/restaurant/pos.page').then(m => m.PosPage) },
      { path: 'comandas', canActivate: [requireRestaurant], loadComponent: () => import('./features/restaurant/comandas.page').then(m => m.ComandasPage) },
      { path: 'waiters', canActivate: [requireRestaurant], loadComponent: () => import('./features/restaurant/waiters.page').then(m => m.WaitersPage) }
    ]
  },
  { path: 'products/new', canActivate: [requireBusiness], loadComponent: () => import('./features/inventory/product-form.page').then(m => m.ProductFormPage) },
  { path: 'products/:id', canActivate: [requireBusiness], loadComponent: () => import('./features/inventory/product-form.page').then(m => m.ProductFormPage) },
  { path: 'products/:id/stock', canActivate: [requireBusiness], loadComponent: () => import('./features/inventory/stock.page').then(m => m.StockPage) },
  { path: 'categories', canActivate: [requireBusiness], loadComponent: () => import('./features/inventory/categories.page').then(m => m.CategoriesPage) },
  { path: 'purchases/new', canActivate: [requireBusiness], loadComponent: () => import('./features/purchases/new-purchase.page').then(m => m.NewPurchasePage) },
  { path: 'purchases/:id', canActivate: [requireBusiness], loadComponent: () => import('./features/purchases/purchase-detail.page').then(m => m.PurchaseDetailPage) },
  { path: 'sales/new', canActivate: [requireStore], loadComponent: () => import('./features/sales/new-sale.page').then(m => m.NewSalePage) },
  { path: 'orders/:id', canActivate: [requireBusiness], loadComponent: () => import('./features/orders/order-detail.page').then(m => m.OrderDetailPage) },
  { path: 'payment-settings', canActivate: [requireBusiness], loadComponent: () => import('./features/orders/payment-settings.page').then(m => m.PaymentSettingsPage) },
  { path: 'order-link', canActivate: [requireBusiness], loadComponent: () => import('./features/orders/order-link.page').then(m => m.OrderLinkPage) },
  { path: 'scan', canActivate: [requireBusiness], loadComponent: () => import('./features/scan/scan.page').then(m => m.ScanPage) },
  { path: 'permissions', loadComponent: () => import('./features/permissions/permissions.page').then(m => m.PermissionsPage) },
  { path: '**', redirectTo: '' }
];
