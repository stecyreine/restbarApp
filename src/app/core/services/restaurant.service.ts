import { Injectable, inject, signal, computed, effect } from '@angular/core';
import { Observable, tap, catchError, of } from 'rxjs';
import { ApiService } from './api.service';
import { PwaService } from './pwa.service';
import {
  Restaurant,
  UpdateRestaurantRequest,
  RestaurantStats,
  DailyStats,
} from '../models';

const BRANDING_STORAGE_KEY = 'restobar_branding';

interface BrandingData {
  logoUrl: string | null;
  primaryColor: string;
  name: string;
}

/**
 * Restaurant service
 * Manages restaurant data and branding with localStorage persistence
 */
@Injectable({
  providedIn: 'root',
})
export class RestaurantService {
  private readonly api = inject(ApiService);
  private readonly pwa = inject(PwaService);

  // Restaurant state
  private readonly _restaurant = signal<Restaurant | null>(null);
  private readonly _isLoading = signal(false);
  private readonly _error = signal<string | null>(null);

  // Public signals
  readonly restaurant = this._restaurant.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();
  readonly error = this._error.asReadonly();

  // Computed values with localStorage fallback
  readonly restaurantName = computed(
    () =>
      this._restaurant()?.name ?? this.getCachedBranding()?.name ?? 'RestoBar',
  );
  readonly logoUrl = computed(
    () =>
      this._restaurant()?.logoUrl ?? this.getCachedBranding()?.logoUrl ?? null,
  );
  readonly primaryColor = computed(
    () =>
      this._restaurant()?.primaryColor ??
      this.getCachedBranding()?.primaryColor ??
      '#c4704f',
  );
  readonly isOpen = computed(() => this._restaurant()?.isOpen ?? false);

  constructor() {
    // Auto-apply cached branding on startup
    this.applyCachedBranding();

    // Persist branding whenever restaurant changes
    effect(() => {
      const restaurant = this._restaurant();
      if (restaurant) {
        this.cacheBranding({
          logoUrl: restaurant.logoUrl,
          primaryColor: restaurant.primaryColor,
          name: restaurant.name,
        });
        this.applyBrandingStyles(restaurant.primaryColor);
      }
    });
  }

  /**
   * Get cached branding from localStorage
   */
  private getCachedBranding(): BrandingData | null {
    try {
      const cached = localStorage.getItem(BRANDING_STORAGE_KEY);
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  }

  /**
   * Cache branding to localStorage
   */
  private cacheBranding(data: BrandingData): void {
    try {
      localStorage.setItem(BRANDING_STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage errors
    }
  }

  /**
   * Apply cached branding on startup
   */
  private applyCachedBranding(): void {
    const cached = this.getCachedBranding();
    if (cached) {
      this.applyBrandingStyles(cached.primaryColor);
    }
  }

  /**
   * Apply branding styles to the document
   */
  private applyBrandingStyles(primaryColor: string): void {
    // Apply primary color CSS variable
    document.documentElement.style.setProperty('--color-primary', primaryColor);

    // Also update PWA theme
    this.pwa.updatePrimaryColor(primaryColor);
  }

  /**
   * Load restaurant data
   */
  loadRestaurant(restaurantId: string): Observable<Restaurant> {
    this._isLoading.set(true);
    this._error.set(null);

    return this.api.get<Restaurant>(`/restaurants/${restaurantId}`).pipe(
      tap((restaurant) => {
        // Merge with any local overrides from cache
        const cached = this.getCachedBranding();
        const mergedRestaurant = cached
          ? {
              ...restaurant,
              // Keep cached values if they were locally changed
              primaryColor: cached.primaryColor || restaurant.primaryColor,
              logoUrl: cached.logoUrl ?? restaurant.logoUrl,
              name: cached.name || restaurant.name,
            }
          : restaurant;

        this._restaurant.set(mergedRestaurant);
        this._isLoading.set(false);
      }),
      catchError((error) => {
        this._isLoading.set(false);
        this._error.set(error.message);
        throw error;
      }),
    );
  }

  /**
   * Load restaurant by table ID (for client access via QR code)
   */
  loadRestaurantByTable(tableId: string): Observable<Restaurant> {
    this._isLoading.set(true);
    this._error.set(null);

    return this.api.get<Restaurant>(`/tables/${tableId}/restaurant`).pipe(
      tap((restaurant) => {
        this._restaurant.set(restaurant);
        this._isLoading.set(false);
        // Branding will be applied automatically via effect
      }),
      catchError((error) => {
        this._isLoading.set(false);
        this._error.set(error.message);
        throw error;
      }),
    );
  }

  /**
   * Update restaurant settings (admin only)
   */
  updateRestaurant(
    restaurantId: string,
    data: UpdateRestaurantRequest,
  ): Observable<Restaurant> {
    const current = this._restaurant();

    // Optimistic update to prevent UI reset
    if (current) {
      const optimisticUpdate = { ...current, ...data, updatedAt: new Date() };
      this._restaurant.set(optimisticUpdate);
    }

    return this.api
      .patch<Restaurant>(`/restaurants/${restaurantId}`, data)
      .pipe(
        tap(() => {
          // Keep the optimistically updated state
          this._isLoading.set(false);
        }),
        catchError((error) => {
          // Rollback on error
          if (current) {
            this._restaurant.set(current);
          }
          this._isLoading.set(false);
          throw error;
        }),
      );
  }

  /**
   * Get restaurant statistics (admin only)
   */
  getStats(restaurantId: string): Observable<RestaurantStats> {
    return this.api.get<RestaurantStats>(`/restaurants/${restaurantId}/stats`);
  }

  /**
   * Get daily statistics for a date range
   */
  getDailyStats(
    restaurantId: string,
    startDate: Date,
    endDate: Date,
  ): Observable<DailyStats[]> {
    return this.api.get<DailyStats[]>(
      `/restaurants/${restaurantId}/stats/daily`,
      {
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
      },
    );
  }

  /**
   * Toggle restaurant open/closed status
   * Uses optimistic update to preserve local state (like primaryColor)
   */
  toggleOpenStatus(restaurantId: string): Observable<Restaurant> {
    const current = this._restaurant();
    if (!current) return of(null as unknown as Restaurant);

    const newStatus = !current.isOpen;
    // Optimistic update to preserve local state
    this._restaurant.set({
      ...current,
      isOpen: newStatus,
      updatedAt: new Date(),
    });

    return this.api
      .patch<Restaurant>(`/restaurants/${restaurantId}`, { isOpen: newStatus })
      .pipe(
        tap(() => {
          // Keep the local state (already updated optimistically)
        }),
        catchError((error) => {
          // Rollback on error
          this._restaurant.set(current);
          throw error;
        }),
      );
  }

  /**
   * Upload restaurant logo
   */
  uploadLogo(
    restaurantId: string,
    file: File,
  ): Observable<{ logoUrl: string }> {
    const formData = new FormData();
    formData.append('logo', file);

    return this.api
      .post<{ logoUrl: string }>(`/restaurants/${restaurantId}/logo`, formData)
      .pipe(
        tap((response) => {
          const current = this._restaurant();
          if (current) {
            this._restaurant.set({ ...current, logoUrl: response.logoUrl });
          }
        }),
      );
  }

  /**
   * Clear restaurant state
   */
  clear(): void {
    this._restaurant.set(null);
    this._error.set(null);
  }
}
