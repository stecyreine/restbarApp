import {
  ApplicationConfig,
  provideZonelessChangeDetection,
  isDevMode,
} from '@angular/core';
import {
  provideRouter,
  withComponentInputBinding,
  withViewTransitions,
} from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';

import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { errorInterceptor } from './core/interceptors/error.interceptor';
import { mockApiInterceptor } from './core/mocks/mock-api.interceptor';

/**
 * Enable mock API for development
 * Set to false to use real backend API
 */
const USE_MOCK_API = true;

export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    provideRouter(routes, withComponentInputBinding(), withViewTransitions()),
    provideHttpClient(
      withInterceptors([
        // Mock API interceptor (first in chain, only in dev mode)
        ...(USE_MOCK_API && isDevMode() ? [mockApiInterceptor] : []),
        authInterceptor,
        errorInterceptor,
      ]),
    ),
  ],
};
