import { Injectable, inject, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap, catchError, throwError } from 'rxjs';
import { ApiService } from './api.service';
import {
  User,
  UserRole,
  LoginCredentials,
  AuthResponse,
  TokenPayload,
} from '../models';

const TOKEN_KEY = 'restobar_access_token';
const REFRESH_TOKEN_KEY = 'restobar_refresh_token';
const USER_KEY = 'restobar_user';

/**
 * Authentication service
 * Handles login, logout, token management and user state
 */
@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);

  // User state
  private readonly _user = signal<User | null>(null);
  private readonly _isLoading = signal(false);

  // Public signals
  readonly user = this._user.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();
  readonly isAuthenticated = computed(() => this._user() !== null);
  readonly userRole = computed(() => this._user()?.role ?? null);

  constructor() {
    this.loadStoredUser();
  }

  /**
   * Load user from storage on app init
   */
  private loadStoredUser(): void {
    if (typeof window === 'undefined') return;

    const storedUser = localStorage.getItem(USER_KEY);
    const token = localStorage.getItem(TOKEN_KEY);

    if (storedUser && token && !this.isTokenExpired(token)) {
      try {
        this._user.set(JSON.parse(storedUser));
      } catch {
        this.clearStorage();
      }
    } else {
      this.clearStorage();
    }
  }

  /**
   * Login with email and password
   */
  login(credentials: LoginCredentials): Observable<AuthResponse> {
    this._isLoading.set(true);

    return this.api.post<AuthResponse>('/auth/login', credentials).pipe(
      tap((response) => {
        this.storeAuth(response);
        this._isLoading.set(false);
      }),
      catchError((error) => {
        this._isLoading.set(false);
        return throwError(() => error);
      }),
    );
  }

  /**
   * Logout and clear session
   */
  logout(): void {
    const refreshToken = this.getRefreshToken();

    if (refreshToken) {
      // Notify backend (fire and forget)
      this.api.post('/auth/logout', { refreshToken }).subscribe();
    }

    this.clearStorage();
    this._user.set(null);
    this.router.navigate(['/auth/login']);
  }

  /**
   * Refresh access token
   */
  refreshToken(): Observable<AuthResponse> {
    const refreshToken = this.getRefreshToken();

    if (!refreshToken) {
      return throwError(() => ({
        code: 'NO_REFRESH_TOKEN',
        message: 'No refresh token available',
      }));
    }

    return this.api.post<AuthResponse>('/auth/refresh', { refreshToken }).pipe(
      tap((response) => {
        this.storeAuth(response);
      }),
      catchError((error) => {
        this.logout();
        return throwError(() => error);
      }),
    );
  }

  /**
   * Check if user has a specific role
   */
  hasRole(role: UserRole | UserRole[]): boolean {
    const currentRole = this.userRole();
    if (!currentRole) return false;

    if (Array.isArray(role)) {
      return role.includes(currentRole);
    }
    return currentRole === role;
  }

  /**
   * Get access token
   */
  getAccessToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(TOKEN_KEY);
  }

  /**
   * Get refresh token
   */
  getRefreshToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  }

  /**
   * Check if token is expired
   */
  isTokenExpired(token: string): boolean {
    try {
      const payload = this.decodeToken(token);
      if (!payload) return true;

      const now = Math.floor(Date.now() / 1000);
      return payload.exp < now;
    } catch {
      return true;
    }
  }

  /**
   * Get redirect URL based on user role
   */
  getRedirectUrlForRole(role: UserRole): string {
    switch (role) {
      case 'admin':
        return '/admin/dashboard';
      case 'waiter':
        return '/waiter/dashboard';
      case 'stock_manager':
        return '/stock/dashboard';
      default:
        return '/';
    }
  }

  /**
   * Decode JWT token
   */
  private decodeToken(token: string): TokenPayload | null {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join(''),
      );
      return JSON.parse(jsonPayload);
    } catch {
      return null;
    }
  }

  /**
   * Store authentication data
   */
  private storeAuth(response: AuthResponse): void {
    if (typeof window === 'undefined') return;

    localStorage.setItem(TOKEN_KEY, response.accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, response.refreshToken);
    localStorage.setItem(USER_KEY, JSON.stringify(response.user));
    this._user.set(response.user);
  }

  /**
   * Clear stored authentication data
   */
  private clearStorage(): void {
    if (typeof window === 'undefined') return;

    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }
}
