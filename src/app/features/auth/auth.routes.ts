import { Routes } from '@angular/router';
import { noAuthGuard } from '../../core/guards';

export const authRoutes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login/login').then((m) => m.LoginComponent),
    canActivate: [noAuthGuard],
    title: 'Connexion - RestoBar',
  },
];
