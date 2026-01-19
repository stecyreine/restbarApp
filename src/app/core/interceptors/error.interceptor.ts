import {
  HttpInterceptorFn,
  HttpRequest,
  HttpHandlerFn,
  HttpEvent,
  HttpErrorResponse,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { NotificationService } from '../../shared/services/notification.service';
import { ApiError } from '../models';

/**
 * HTTP interceptor to handle errors globally
 * Shows user-friendly error messages
 */
export const errorInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn,
): Observable<HttpEvent<unknown>> => {
  const notificationService = inject(NotificationService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      const apiError = parseError(error);

      // Don't show notification for 401 errors (handled by auth interceptor)
      if (error.status !== 401) {
        showErrorNotification(notificationService, apiError);
      }

      return throwError(() => apiError);
    }),
  );
};

/**
 * Parse HTTP error into ApiError format
 */
function parseError(error: HttpErrorResponse): ApiError {
  if (error.error instanceof ErrorEvent) {
    // Client-side error (network, etc.)
    return {
      code: 'NETWORK_ERROR',
      message: 'Erreur de connexion. Vérifiez votre connexion internet.',
      timestamp: new Date(),
    };
  }

  // Server-side error
  const serverError = error.error;

  switch (error.status) {
    case 0:
      return {
        code: 'NETWORK_ERROR',
        message: 'Impossible de contacter le serveur.',
        timestamp: new Date(),
      };

    case 400:
      return {
        code: serverError?.code || 'BAD_REQUEST',
        message: serverError?.message || 'Requête invalide.',
        details: serverError?.details,
        timestamp: new Date(),
      };

    case 403:
      return {
        code: 'FORBIDDEN',
        message: "Vous n'avez pas les permissions nécessaires.",
        timestamp: new Date(),
      };

    case 404:
      return {
        code: 'NOT_FOUND',
        message: serverError?.message || 'Ressource non trouvée.',
        timestamp: new Date(),
      };

    case 409:
      return {
        code: 'CONFLICT',
        message: serverError?.message || 'Conflit avec les données existantes.',
        timestamp: new Date(),
      };

    case 422:
      return {
        code: 'VALIDATION_ERROR',
        message: serverError?.message || 'Données de validation incorrectes.',
        details: serverError?.details,
        timestamp: new Date(),
      };

    case 500:
    case 502:
    case 503:
    case 504:
      return {
        code: 'SERVER_ERROR',
        message: 'Erreur serveur. Veuillez réessayer plus tard.',
        timestamp: new Date(),
      };

    default:
      return {
        code: `HTTP_${error.status}`,
        message: serverError?.message || 'Une erreur inattendue est survenue.',
        timestamp: new Date(),
      };
  }
}

/**
 * Show error notification to user
 */
function showErrorNotification(
  notificationService: NotificationService,
  error: ApiError,
): void {
  // Skip certain errors that are handled elsewhere
  const skipCodes = ['NETWORK_ERROR'];

  if (!skipCodes.includes(error.code)) {
    notificationService.showError(error.message);
  }
}
