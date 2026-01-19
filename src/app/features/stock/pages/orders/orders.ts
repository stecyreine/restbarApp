import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  OnInit,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { ApiService } from '../../../../core/services/api.service';
import { AuthService } from '../../../../core/services/auth.service';
import { NotificationService } from '../../../../shared/services/notification.service';
import { StockOrder } from '../../../../core/models';
import { StockLayoutComponent } from '../../components/stock-layout/stock-layout';

@Component({
  selector: 'app-stock-orders',
  templateUrl: './orders.html',
  styleUrl: './orders.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, StockLayoutComponent],
})
export class StockOrdersComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly authService = inject(AuthService);
  private readonly notificationService = inject(NotificationService);

  readonly orders = signal<StockOrder[]>([]);
  readonly isLoading = signal(false);
  readonly activeFilter = signal('pending');

  ngOnInit(): void {
    this.loadOrders();
  }

  private loadOrders(): void {
    this.isLoading.set(true);
    this.api.get<StockOrder[]>(`/stocks/my/orders`).subscribe({
      next: (orders) => {
        this.orders.set(orders);
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
      },
    });
  }

  setFilter(filter: string): void {
    this.activeFilter.set(filter);
  }

  get filteredOrders(): StockOrder[] {
    return this.orders().filter((o) => o.status === this.activeFilter());
  }

  markAsPreparing(orderItemId: string): void {
    this.api
      .patch(`/stocks/my/orders/${orderItemId}/status`, { status: 'preparing' })
      .subscribe({
        next: () => {
          this.orders.update((orders) =>
            orders.map((o) =>
              o.orderItemId === orderItemId ? { ...o, status: 'preparing' } : o,
            ),
          );
          this.notificationService.showSuccess('Article en préparation');
        },
      });
  }

  markAsReady(orderItemId: string): void {
    this.api
      .patch(`/stocks/my/orders/${orderItemId}/status`, { status: 'ready' })
      .subscribe({
        next: () => {
          this.orders.update((orders) =>
            orders.map((o) =>
              o.orderItemId === orderItemId ? { ...o, status: 'ready' } : o,
            ),
          );
          this.notificationService.showSuccess('Article prêt');
        },
      });
  }
}
