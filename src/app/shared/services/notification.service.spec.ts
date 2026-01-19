import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { NotificationService } from './notification.service';

describe('NotificationService', () => {
  let service: NotificationService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), NotificationService],
    });
    service = TestBed.inject(NotificationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should have no toasts initially', () => {
    expect(service.toasts().length).toBe(0);
    expect(service.hasToasts()).toBeFalse();
  });

  it('should show success toast', () => {
    service.showSuccess('Test message');
    expect(service.toasts().length).toBe(1);
    expect(service.toasts()[0].type).toBe('success');
    expect(service.toasts()[0].message).toBe('Test message');
  });

  it('should show error toast', () => {
    service.showError('Error message');
    expect(service.toasts().length).toBe(1);
    expect(service.toasts()[0].type).toBe('error');
  });

  it('should show warning toast', () => {
    service.showWarning('Warning message');
    expect(service.toasts().length).toBe(1);
    expect(service.toasts()[0].type).toBe('warning');
  });

  it('should show info toast', () => {
    service.showInfo('Info message');
    expect(service.toasts().length).toBe(1);
    expect(service.toasts()[0].type).toBe('info');
  });

  it('should dismiss toast by id', () => {
    service.showSuccess('Test');
    const id = service.toasts()[0].id;
    service.dismiss(id);
    expect(service.toasts().length).toBe(0);
  });

  it('should dismiss all toasts', () => {
    service.showSuccess('Test 1');
    service.showError('Test 2');
    service.showWarning('Test 3');
    expect(service.toasts().length).toBe(3);

    service.dismissAll();
    expect(service.toasts().length).toBe(0);
  });

  it('should auto-dismiss toast after duration', async () => {
    service.show('success', 'Test', 100);
    expect(service.toasts().length).toBe(1);

    await new Promise((resolve) => setTimeout(resolve, 150));
    expect(service.toasts().length).toBe(0);
  });
});
