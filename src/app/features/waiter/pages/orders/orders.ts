import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  OnInit,
} from '@angular/core';
import { ApiService } from '../../../../core/services/api.service';
import { AuthService } from '../../../../core/services/auth.service';
import { OrderSummary } from '../../../../core/models';
import { WaiterLayoutComponent } from '../../components/waiter-layout/waiter-layout';
import { OrderCardComponent } from '../../components/order-card/order-card';

@Component({
  selector: 'app-orders',
  templateUrl: './orders.html',
  styleUrl: './orders.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [WaiterLayoutComponent, OrderCardComponent],
})
export class OrdersComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly authService = inject(AuthService);

  readonly orders = signal<OrderSummary[]>([]);
  readonly isLoading = signal(false);
  readonly activeFilter = signal<string>('all');

  readonly filters = [
    { value: 'all', label: 'Toutes' },
    { value: 'pending', label: 'En attente' },
    { value: 'preparing', label: 'En préparation' },
    { value: 'ready', label: 'Prêtes' },
    { value: 'served', label: 'Servies' },
  ];

  ngOnInit(): void {
    this.loadOrders();
  }

  private loadOrders(): void {
    const user = this.authService.user();
    if (!user) return;

    this.isLoading.set(true);
    this.api
      .get<OrderSummary[]>(`/restaurants/${user.restaurantId}/orders`)
      .subscribe({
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

  get filteredOrders(): OrderSummary[] {
    const filter = this.activeFilter();
    if (filter === 'all') {
      return this.orders();
    }
    return this.orders().filter((o) => o.status === filter);
  }
}
