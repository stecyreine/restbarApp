import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(() => {
    localStorage.clear();

    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        AuthService,
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
      ],
    });

    service = TestBed.inject(AuthService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should not be authenticated initially', () => {
    expect(service.isAuthenticated()).toBeFalse();
  });

  it('should return null user when not authenticated', () => {
    expect(service.user()).toBeNull();
  });

  it('should return null role when not authenticated', () => {
    expect(service.userRole()).toBeNull();
  });

  it('should return false for hasRole when not authenticated', () => {
    expect(service.hasRole('admin')).toBeFalse();
    expect(service.hasRole(['admin', 'waiter'])).toBeFalse();
  });

  it('should return correct redirect URL for admin role', () => {
    expect(service.getRedirectUrlForRole('admin')).toBe('/admin/dashboard');
  });

  it('should return correct redirect URL for waiter role', () => {
    expect(service.getRedirectUrlForRole('waiter')).toBe('/waiter/dashboard');
  });

  it('should return correct redirect URL for stock_manager role', () => {
    expect(service.getRedirectUrlForRole('stock_manager')).toBe(
      '/stock/dashboard',
    );
  });
});
