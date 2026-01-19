import { Routes } from '@angular/router';
import { stockManagerGuard } from '../../core/guards';

export const stockRoutes: Routes = [
  {
    path: '',
    canActivate: [stockManagerGuard],
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./pages/dashboard/dashboard').then(
            (m) => m.StockDashboardComponent,
          ),
        title: 'Tableau de bord - Stock',
      },
      {
        path: 'orders',
        loadComponent: () =>
          import('./pages/orders/orders').then((m) => m.StockOrdersComponent),
        title: 'Commandes - Stock',
      },
      {
        path: 'inventory',
        loadComponent: () =>
          import('./pages/inventory/inventory').then(
            (m) => m.InventoryComponent,
          ),
        title: 'Inventaire - Stock',
      },
    ],
  },
];
