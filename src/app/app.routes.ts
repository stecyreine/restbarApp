import { Routes } from '@angular/router';

export const routes: Routes = [
  // Default redirect
  {
    path: '',
    redirectTo: 'auth/login',
    pathMatch: 'full',
  },

  // Client access via QR Code (table/:tableId)
  {
    path: 'table',
    loadChildren: () =>
      import('./features/client/client.routes').then((m) => m.clientRoutes),
  },

  // Authentication
  {
    path: 'auth',
    loadChildren: () =>
      import('./features/auth/auth.routes').then((m) => m.authRoutes),
  },

  // Admin dashboard
  {
    path: 'admin',
    loadChildren: () =>
      import('./features/admin/admin.routes').then((m) => m.adminRoutes),
  },

  // Waiter dashboard
  {
    path: 'waiter',
    loadChildren: () =>
      import('./features/waiter/waiter.routes').then((m) => m.waiterRoutes),
  },

  // Stock manager dashboard
  {
    path: 'stock',
    loadChildren: () =>
      import('./features/stock/stock.routes').then((m) => m.stockRoutes),
  },

  // Fallback
  {
    path: '**',
    redirectTo: 'auth/login',
  },
];
