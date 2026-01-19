import { Injectable, inject, signal } from '@angular/core';
import {
  HttpClient,
  HttpParams,
  HttpErrorResponse,
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import {
  ApiResponse,
  PaginatedResponse,
  PaginationParams,
  ApiError,
} from '../models';

/**
 * Base API service for HTTP requests
 * All API calls go through this service
 */
@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private readonly http = inject(HttpClient);

  // Base URL for API - should be configured via environment
  private readonly baseUrl = signal('/api/v1');

  /**
   * Set the base URL for API calls
   */
  setBaseUrl(url: string): void {
    this.baseUrl.set(url);
  }

  /**
   * GET request
   */
  get<T>(
    endpoint: string,
    params?: Record<string, string | number | boolean>,
  ): Observable<T> {
    const httpParams = this.buildParams(params);
    return this.http
      .get<
        ApiResponse<T>
      >(`${this.baseUrl()}${endpoint}`, { params: httpParams })
      .pipe(
        map((response) => response.data),
        catchError(this.handleError),
      );
  }

  /**
   * GET request with pagination
   */
  getPaginated<T>(
    endpoint: string,
    pagination: PaginationParams,
    filters?: Record<string, string | number | boolean>,
  ): Observable<PaginatedResponse<T>> {
    const params = {
      ...filters,
      page: pagination.page,
      pageSize: pagination.pageSize,
      ...(pagination.sortBy && { sortBy: pagination.sortBy }),
      ...(pagination.sortOrder && { sortOrder: pagination.sortOrder }),
    };

    const httpParams = this.buildParams(params);
    return this.http
      .get<
        ApiResponse<PaginatedResponse<T>>
      >(`${this.baseUrl()}${endpoint}`, { params: httpParams })
      .pipe(
        map((response) => response.data),
        catchError(this.handleError),
      );
  }

  /**
   * POST request
   */
  post<T>(endpoint: string, body: unknown): Observable<T> {
    return this.http
      .post<ApiResponse<T>>(`${this.baseUrl()}${endpoint}`, body)
      .pipe(
        map((response) => response.data),
        catchError(this.handleError),
      );
  }

  /**
   * PUT request
   */
  put<T>(endpoint: string, body: unknown): Observable<T> {
    return this.http
      .put<ApiResponse<T>>(`${this.baseUrl()}${endpoint}`, body)
      .pipe(
        map((response) => response.data),
        catchError(this.handleError),
      );
  }

  /**
   * PATCH request
   */
  patch<T>(endpoint: string, body: unknown): Observable<T> {
    return this.http
      .patch<ApiResponse<T>>(`${this.baseUrl()}${endpoint}`, body)
      .pipe(
        map((response) => response.data),
        catchError(this.handleError),
      );
  }

  /**
   * DELETE request
   */
  delete<T>(endpoint: string): Observable<T> {
    return this.http
      .delete<ApiResponse<T>>(`${this.baseUrl()}${endpoint}`)
      .pipe(
        map((response) => response.data),
        catchError(this.handleError),
      );
  }

  /**
   * Build HTTP params from object
   */
  private buildParams(
    params?: Record<string, string | number | boolean>,
  ): HttpParams {
    let httpParams = new HttpParams();

    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          httpParams = httpParams.set(key, String(value));
        }
      });
    }

    return httpParams;
  }

  /**
   * Handle HTTP errors
   */
  private handleError(error: HttpErrorResponse): Observable<never> {
    let apiError: ApiError;

    if (error.error instanceof ErrorEvent) {
      // Client-side error
      apiError = {
        code: 'CLIENT_ERROR',
        message: error.error.message,
        timestamp: new Date(),
      };
    } else {
      // Server-side error
      apiError = {
        code: error.error?.code || `HTTP_${error.status}`,
        message:
          error.error?.message || error.message || 'Une erreur est survenue',
        details: error.error?.details,
        timestamp: new Date(),
      };
    }

    return throwError(() => apiError);
  }
}
