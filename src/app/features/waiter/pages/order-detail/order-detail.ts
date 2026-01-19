import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  OnInit,
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DatePipe, DecimalPipe } from '@angular/common';
import { ApiService } from '../../../../core/services/api.service';
import { AuthService } from '../../../../core/services/auth.service';
import { NotificationService } from '../../../../shared/services/notification.service';
import { Order, OrderStatus, OrderItem } from '../../../../core/models';
import { WaiterLayoutComponent } from '../../components/waiter-layout/waiter-layout';

@Component({
  selector: 'app-order-detail',
  templateUrl: './order-detail.html',
  styleUrl: './order-detail.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, DecimalPipe, RouterLink, WaiterLayoutComponent],
})
export class OrderDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly api = inject(ApiService);
  private readonly authService = inject(AuthService);
  private readonly notificationService = inject(NotificationService);

  readonly order = signal<Order | null>(null);
  readonly isLoading = signal(false);
  readonly showCancelOrderConfirm = signal(false);
  readonly showCancelItemConfirm = signal(false);
  readonly itemToCancel = signal<OrderItem | null>(null);

  ngOnInit(): void {
    const orderId = this.route.snapshot.params['id'];
    if (orderId) {
      this.loadOrder(orderId);
    }
  }

  private loadOrder(orderId: string): void {
    const user = this.authService.user();
    if (!user) return;

    this.isLoading.set(true);
    this.api
      .get<Order>(`/restaurants/${user.restaurantId}/orders/${orderId}`)
      .subscribe({
        next: (order) => {
          this.order.set(order);
          this.isLoading.set(false);
        },
        error: () => {
          this.isLoading.set(false);
          this.router.navigate(['/waiter/orders']);
        },
      });
  }

  updateStatus(status: OrderStatus): void {
    const order = this.order();
    const user = this.authService.user();
    if (!order || !user) return;

    this.api
      .patch<Order>(
        `/restaurants/${user.restaurantId}/orders/${order.id}/status`,
        { status },
      )
      .subscribe({
        next: (updated) => {
          this.order.set(updated);
          this.notificationService.showSuccess('Statut mis à jour');
        },
        error: () => {
          this.notificationService.showError('Erreur lors de la mise à jour');
        },
      });
  }

  goBack(): void {
    this.router.navigate(['/waiter/orders']);
  }

  goToPayment(): void {
    const order = this.order();
    if (order) {
      this.router.navigate(['/waiter/orders', order.id, 'payment']);
    }
  }

  // Cancel order
  openCancelOrderConfirm(): void {
    this.showCancelOrderConfirm.set(true);
  }

  closeCancelOrderConfirm(): void {
    this.showCancelOrderConfirm.set(false);
  }

  cancelOrder(): void {
    const order = this.order();
    if (!order) return;

    this.api.post(`/orders/${order.id}/cancel`, {}).subscribe({
      next: () => {
        this.order.set({ ...order, status: 'cancelled' });
        this.closeCancelOrderConfirm();
        this.notificationService.showSuccess('Commande annulée');
      },
      error: () => {
        this.notificationService.showError("Erreur lors de l'annulation");
      },
    });
  }

  // Cancel item
  openCancelItemConfirm(item: OrderItem): void {
    this.itemToCancel.set(item);
    this.showCancelItemConfirm.set(true);
  }

  closeCancelItemConfirm(): void {
    this.itemToCancel.set(null);
    this.showCancelItemConfirm.set(false);
  }

  cancelItem(): void {
    const order = this.order();
    const item = this.itemToCancel();
    if (!order || !item) return;

    this.api.delete(`/orders/${order.id}/items/${item.id}`).subscribe({
      next: () => {
        // Update order items locally
        const updatedItems = order.items.filter((i) => i.id !== item.id);
        const subtotal = updatedItems.reduce(
          (sum, i) => sum + i.productPrice * i.quantity,
          0,
        );
        const tax = subtotal * 0.1;
        this.order.set({
          ...order,
          items: updatedItems,
          subtotal,
          tax,
          total: subtotal + tax,
        });
        this.closeCancelItemConfirm();
        this.notificationService.showSuccess('Article supprimé');
      },
      error: () => {
        this.notificationService.showError('Erreur lors de la suppression');
      },
    });
  }

  canCancelOrder(): boolean {
    const order = this.order();
    return (
      !!order && (order.status === 'pending' || order.status === 'preparing')
    );
  }

  canCancelItem(item: OrderItem): boolean {
    return item.status === 'pending';
  }

  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      pending: 'En attente',
      preparing: 'En préparation',
      ready: 'Prête',
      served: 'Servie',
      cancelled: 'Annulée',
    };
    return labels[status] || status;
  }

  getItemStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      pending: 'En attente',
      preparing: 'En préparation',
      ready: 'Prêt',
      served: 'Servi',
      cancelled: 'Annulé',
    };
    return labels[status] || status;
  }
}
