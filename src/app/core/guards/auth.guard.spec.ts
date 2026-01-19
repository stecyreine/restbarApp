import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { UrlTree } from '@angular/router';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { authGuard, noAuthGuard } from './auth.guard';

describe('AuthGuard', () => {
  beforeEach(() => {
    localStorage.clear();

    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
  });

  afterEach(() => {
    localStorage.clear();
  });

  describe('authGuard', () => {
    it('should redirect to login when not authenticated', () => {
      const result = TestBed.runInInjectionContext(() =>
        authGuard(
          {} as unknown as Parameters<typeof authGuard>[0],
          {} as unknown as Parameters<typeof authGuard>[1],
        ),
      );
      expect(result instanceof UrlTree).toBeTrue();
    });
  });

  describe('noAuthGuard', () => {
    it('should allow access when not authenticated', () => {
      const result = TestBed.runInInjectionContext(() =>
        noAuthGuard(
          {} as unknown as Parameters<typeof noAuthGuard>[0],
          {} as unknown as Parameters<typeof noAuthGuard>[1],
        ),
      );
      expect(result).toBeTrue();
    });
  });
});
