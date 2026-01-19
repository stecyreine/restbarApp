import { Injectable, signal, computed } from '@angular/core';

/**
 * Toast notification type
 */
export type ToastType = 'success' | 'error' | 'warning' | 'info';

/**
 * Toast notification
 */
export interface Toast {
  id: string;
  type: ToastType;
  message: string;
  duration: number;
  dismissible: boolean;
}

/**
 * Service for managing toast notifications
 */
@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  private readonly _toasts = signal<Toast[]>([]);
  private counter = 0;

  readonly toasts = this._toasts.asReadonly();
  readonly hasToasts = computed(() => this._toasts().length > 0);

  /**
   * Show a success notification
   */
  showSuccess(message: string, duration = 3000): void {
    this.show('success', message, duration);
  }

  /**
   * Show an error notification
   */
  showError(message: string, duration = 5000): void {
    this.show('error', message, duration);
  }

  /**
   * Show a warning notification
   */
  showWarning(message: string, duration = 4000): void {
    this.show('warning', message, duration);
  }

  /**
   * Show an info notification
   */
  showInfo(message: string, duration = 3000): void {
    this.show('info', message, duration);
  }

  /**
   * Show a notification
   */
  show(
    type: ToastType,
    message: string,
    duration = 3000,
    dismissible = true,
  ): void {
    const id = `toast-${++this.counter}`;

    const toast: Toast = {
      id,
      type,
      message,
      duration,
      dismissible,
    };

    this._toasts.update((toasts) => [...toasts, toast]);

    if (duration > 0) {
      setTimeout(() => this.dismiss(id), duration);
    }
  }

  /**
   * Dismiss a notification
   */
  dismiss(id: string): void {
    this._toasts.update((toasts) => toasts.filter((t) => t.id !== id));
  }

  /**
   * Dismiss all notifications
   */
  dismissAll(): void {
    this._toasts.set([]);
  }
}
