import { Routes } from '@angular/router';
import { adminGuard } from '../../core/guards';

export const adminRoutes: Routes = [
  {
    path: '',
    canActivate: [adminGuard],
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
            (m) => m.AdminDashboardComponent,
          ),
        title: 'Tableau de bord - Admin',
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./pages/restaurant-settings/restaurant-settings').then(
            (m) => m.RestaurantSettingsComponent,
          ),
        title: 'Paramètres restaurant - Admin',
      },
      {
        path: 'tables',
        loadComponent: () =>
          import('./pages/tables/tables').then((m) => m.TablesComponent),
        title: 'Gestion des tables - Admin',
      },
      {
        path: 'staff',
        loadComponent: () =>
          import('./pages/staff/staff').then((m) => m.StaffComponent),
        title: 'Gestion du personnel - Admin',
      },
      {
        path: 'stocks',
        loadComponent: () =>
          import('./pages/stocks/stocks').then((m) => m.StocksComponent),
        title: 'Gestion des stocks - Admin',
      },
      {
        path: 'products',
        loadComponent: () =>
          import('./pages/products/products').then((m) => m.ProductsComponent),
        title: 'Gestion des produits - Admin',
      },
      {
        path: 'categories',
        loadComponent: () =>
          import('./pages/categories/categories').then(
            (m) => m.CategoriesComponent,
          ),
        title: 'Gestion des catégories - Admin',
      },
    ],
  },
];
