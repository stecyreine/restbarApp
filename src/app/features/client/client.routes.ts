import { Routes } from '@angular/router';

export const clientRoutes: Routes = [
  {
    path: ':tableId',
    children: [
      {
        path: '',
        redirectTo: 'menu',
        pathMatch: 'full',
      },
      {
        path: 'menu',
        loadComponent: () =>
          import('./pages/menu/menu').then((m) => m.MenuComponent),
        title: 'Menu',
      },
      {
        path: 'cart',
        loadComponent: () =>
          import('./pages/cart/cart').then((m) => m.CartComponent),
        title: 'Panier',
      },
      {
        path: 'checkout',
        loadComponent: () =>
          import('./pages/checkout/checkout').then((m) => m.CheckoutComponent),
        title: 'Confirmation',
      },
      {
        path: 'bill',
        loadComponent: () =>
          import('./pages/bill/bill').then((m) => m.BillComponent),
        title: 'Facture',
      },
      {
        path: 'order/:orderId',
        loadComponent: () =>
          import('./pages/order-status/order-status').then(
            (m) => m.OrderStatusComponent,
          ),
        title: 'Suivi commande',
      },
    ],
  },
];
