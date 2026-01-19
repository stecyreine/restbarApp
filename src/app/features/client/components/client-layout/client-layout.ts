import {
  Component,
  ChangeDetectionStrategy,
  inject,
  input,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { RestaurantService } from '../../../../core/services/restaurant.service';
import { NotificationService } from '../../../../shared/services/notification.service';
import { ApiService } from '../../../../core/services/api.service';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-client-layout',
  templateUrl: './client-layout.html',
  styleUrl: './client-layout.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
})
export class ClientLayoutComponent {
  private readonly restaurantService = inject(RestaurantService);
  private readonly cartService = inject(CartService);
  private readonly api = inject(ApiService);
  private readonly notificationService = inject(NotificationService);

  readonly showCart = input(true);
  readonly tableId = input<string>('');

  readonly restaurantName = this.restaurantService.restaurantName;
  readonly logoUrl = this.restaurantService.logoUrl;
  readonly cartTableId = this.cartService.tableId;
  readonly cartItemsCount = this.cartService.itemsCount;
  readonly showCallWaiterModal = signal(false);
  readonly isCallingWaiter = signal(false);
  readonly waiterCalled = signal(false);

  openCallWaiterModal(): void {
    this.showCallWaiterModal.set(true);
  }

  closeCallWaiterModal(): void {
    this.showCallWaiterModal.set(false);
  }

  callWaiter(): void {
    const currentTableId = this.tableId() || this.cartTableId();
    if (!currentTableId) return;

    this.isCallingWaiter.set(true);
    this.api.post(`/tables/${currentTableId}/call-waiter`, {}).subscribe({
      next: () => {
        this.isCallingWaiter.set(false);
        this.waiterCalled.set(true);
        this.notificationService.showSuccess('Serveur appelé !');

        // Auto close modal after 3 seconds
        setTimeout(() => {
          this.closeCallWaiterModal();
          this.waiterCalled.set(false);
        }, 3000);
      },
      error: () => {
        this.isCallingWaiter.set(false);
        this.notificationService.showError("Erreur lors de l'appel");
      },
    });
  }

  getActiveTableId(): string {
    return this.tableId() || this.cartTableId() || '';
  }
}
