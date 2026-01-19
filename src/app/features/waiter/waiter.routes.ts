import { Routes } from '@angular/router';
import { waiterGuard } from '../../core/guards';

export const waiterRoutes: Routes = [
  {
    path: '',
    canActivate: [waiterGuard],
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
            (m) => m.WaiterDashboardComponent,
          ),
        title: 'Tableau de bord - Serveur',
      },
      {
        path: 'orders',
        loadComponent: () =>
          import('./pages/orders/orders').then((m) => m.OrdersComponent),
        title: 'Commandes - Serveur',
      },
      {
        path: 'orders/:id',
        loadComponent: () =>
          import('./pages/order-detail/order-detail').then(
            (m) => m.OrderDetailComponent,
          ),
        title: 'Détail commande - Serveur',
      },
      {
        path: 'orders/:id/payment',
        loadComponent: () =>
          import('./pages/payment/payment').then((m) => m.PaymentComponent),
        title: 'Encaissement - Serveur',
      },
      {
        path: 'new-order',
        loadComponent: () =>
          import('./pages/manual-order/manual-order').then(
            (m) => m.ManualOrderComponent,
          ),
        title: 'Nouvelle commande - Serveur',
      },
      {
        path: 'wallet',
        loadComponent: () =>
          import('./pages/wallet/wallet').then((m) => m.WalletComponent),
        title: 'Portefeuille - Serveur',
      },
    ],
  },
];
