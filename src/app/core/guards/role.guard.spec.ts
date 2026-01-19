import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { UrlTree } from '@angular/router';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import {
  roleGuard,
  adminGuard,
  waiterGuard,
  stockManagerGuard,
} from './role.guard';

describe('RoleGuard', () => {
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

  describe('roleGuard', () => {
    it('should redirect to login when not authenticated', () => {
      const mockRoute = {
        data: { roles: ['admin'] },
      } as unknown as Parameters<typeof roleGuard>[0];
      const result = TestBed.runInInjectionContext(() =>
        roleGuard(mockRoute, {} as unknown as Parameters<typeof roleGuard>[1]),
      );
      expect(result instanceof UrlTree).toBeTrue();
    });
  });

  describe('adminGuard', () => {
    it('should redirect to login when not authenticated', () => {
      const result = TestBed.runInInjectionContext(() =>
        adminGuard(
          {} as unknown as Parameters<typeof adminGuard>[0],
          {} as unknown as Parameters<typeof adminGuard>[1],
        ),
      );
      expect(result instanceof UrlTree).toBeTrue();
    });
  });

  describe('waiterGuard', () => {
    it('should redirect to login when not authenticated', () => {
      const result = TestBed.runInInjectionContext(() =>
        waiterGuard(
          {} as unknown as Parameters<typeof waiterGuard>[0],
          {} as unknown as Parameters<typeof waiterGuard>[1],
        ),
      );
      expect(result instanceof UrlTree).toBeTrue();
    });
  });

  describe('stockManagerGuard', () => {
    it('should redirect to login when not authenticated', () => {
      const result = TestBed.runInInjectionContext(() =>
        stockManagerGuard(
          {} as unknown as Parameters<typeof stockManagerGuard>[0],
          {} as unknown as Parameters<typeof stockManagerGuard>[1],
        ),
      );
      expect(result instanceof UrlTree).toBeTrue();
    });
  });
});
