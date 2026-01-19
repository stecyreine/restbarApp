import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { ApiService } from '../../../../core/services/api.service';
import { NotificationService } from '../../../../shared/services/notification.service';
import { CartService } from '../../services/cart.service';
import { ClientLayoutComponent } from '../../components/client-layout/client-layout';

@Component({
  selector: 'app-checkout',
  templateUrl: './checkout.html',
  styleUrl: './checkout.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, DecimalPipe, ClientLayoutComponent],
})
export class CheckoutComponent {
  private readonly router = inject(Router);
  private readonly api = inject(ApiService);
  private readonly notificationService = inject(NotificationService);
  readonly cartService = inject(CartService);

  readonly isSubmitting = signal(false);
  readonly orderPlaced = signal(false);

  readonly items = this.cartService.items;
  readonly tableId = this.cartService.tableId;
  readonly total = this.cartService.total;

  placeOrder(): void {
    const tableId = this.tableId();
    if (!tableId || this.items().length === 0) return;

    this.isSubmitting.set(true);

    const orderData = {
      tableId,
      items: this.items().map((item) => ({
        productId: item.product.id,
        quantity: item.quantity,
        notes: item.notes,
      })),
    };

    this.api.post(`/tables/${tableId}/orders`, orderData).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.orderPlaced.set(true);
        this.cartService.clear();
        this.notificationService.showSuccess('Commande envoyée !');
      },
      error: () => {
        this.isSubmitting.set(false);
        this.notificationService.showError('Erreur lors de la commande');
      },
    });
  }

  backToMenu(): void {
    this.router.navigate(['/table', this.tableId(), 'menu']);
  }
}
