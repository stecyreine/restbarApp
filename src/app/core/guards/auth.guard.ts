import { inject } from '@angular/core';
import { Router, CanActivateFn, UrlTree } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * Guard to protect routes that require authentication
 * Redirects to login page if user is not authenticated
 */
export const authGuard: CanActivateFn = (): boolean | UrlTree => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    return true;
  }

  // Store the attempted URL for redirecting after login
  const currentUrl = router.routerState.snapshot.url;

  return router.createUrlTree(['/auth/login'], {
    queryParams: { returnUrl: currentUrl },
  });
};

/**
 * Guard to prevent authenticated users from accessing auth pages
 * Redirects to dashboard based on role
 */
export const noAuthGuard: CanActivateFn = (): boolean | UrlTree => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isAuthenticated()) {
    return true;
  }

  const role = authService.userRole();
  if (role) {
    const redirectUrl = authService.getRedirectUrlForRole(role);
    return router.createUrlTree([redirectUrl]);
  }

  return router.createUrlTree(['/']);
};
