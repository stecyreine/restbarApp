import { inject } from '@angular/core';
import {
  Router,
  CanActivateFn,
  UrlTree,
  ActivatedRouteSnapshot,
} from '@angular/router';
import { AuthService } from '../services/auth.service';
import { UserRole } from '../models';

/**
 * Factory function to create a role-based guard
 * Use in route configuration with data.roles
 */
export const roleGuard: CanActivateFn = (
  route: ActivatedRouteSnapshot,
): boolean | UrlTree => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // First check if authenticated
  if (!authService.isAuthenticated()) {
    return router.createUrlTree(['/auth/login']);
  }

  // Get required roles from route data
  const requiredRoles = route.data['roles'] as UserRole[] | undefined;

  // If no roles specified, allow access (authentication is enough)
  if (!requiredRoles || requiredRoles.length === 0) {
    return true;
  }

  // Check if user has one of the required roles
  if (authService.hasRole(requiredRoles)) {
    return true;
  }

  // Redirect to appropriate dashboard based on actual role
  const userRole = authService.userRole();
  if (userRole) {
    const redirectUrl = authService.getRedirectUrlForRole(userRole);
    return router.createUrlTree([redirectUrl]);
  }

  // Fallback to login
  return router.createUrlTree(['/auth/login']);
};

/**
 * Guard for admin-only routes
 */
export const adminGuard: CanActivateFn = (): boolean | UrlTree => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isAuthenticated()) {
    return router.createUrlTree(['/auth/login']);
  }

  if (authService.hasRole('admin')) {
    return true;
  }

  const userRole = authService.userRole();
  if (userRole) {
    return router.createUrlTree([authService.getRedirectUrlForRole(userRole)]);
  }

  return router.createUrlTree(['/auth/login']);
};

/**
 * Guard for waiter-only routes
 */
export const waiterGuard: CanActivateFn = (): boolean | UrlTree => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isAuthenticated()) {
    return router.createUrlTree(['/auth/login']);
  }

  if (authService.hasRole(['waiter', 'admin'])) {
    return true;
  }

  const userRole = authService.userRole();
  if (userRole) {
    return router.createUrlTree([authService.getRedirectUrlForRole(userRole)]);
  }

  return router.createUrlTree(['/auth/login']);
};

/**
 * Guard for stock manager routes
 */
export const stockManagerGuard: CanActivateFn = (): boolean | UrlTree => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isAuthenticated()) {
    return router.createUrlTree(['/auth/login']);
  }

  if (authService.hasRole(['stock_manager', 'admin'])) {
    return true;
  }

  const userRole = authService.userRole();
  if (userRole) {
    return router.createUrlTree([authService.getRedirectUrlForRole(userRole)]);
  }

  return router.createUrlTree(['/auth/login']);
};
