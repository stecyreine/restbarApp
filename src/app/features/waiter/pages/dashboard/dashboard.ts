import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  OnInit,
  OnDestroy,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Subscription, interval } from 'rxjs';
import { ApiService } from '../../../../core/services/api.service';
import { AuthService } from '../../../../core/services/auth.service';
import { OrdersByStatus } from '../../../../core/models';
import { WaiterLayoutComponent } from '../../components/waiter-layout/waiter-layout';
import { OrderCardComponent } from '../../components/order-card/order-card';

const POLLING_INTERVAL = 30000; // 30 seconds

@Component({
  selector: 'app-waiter-dashboard',
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, WaiterLayoutComponent, OrderCardComponent],
})
export class WaiterDashboardComponent implements OnInit, OnDestroy {
  private readonly api = inject(ApiService);
  private readonly authService = inject(AuthService);
  private pollingSubscription?: Subscription;

  readonly user = this.authService.user;
  readonly isLoading = signal(false);
  readonly ordersByStatus = signal<OrdersByStatus | null>(null);
  readonly lastUpdated = signal<Date | null>(null);

  ngOnInit(): void {
    this.loadOrders();
    this.startPolling();
  }

  ngOnDestroy(): void {
    this.stopPolling();
  }

  private startPolling(): void {
    this.pollingSubscription = interval(POLLING_INTERVAL).subscribe(() => {
      this.loadOrders(true);
    });
  }

  private stopPolling(): void {
    this.pollingSubscription?.unsubscribe();
  }

  private loadOrders(silent = false): void {
    const user = this.user();
    if (!user) return;

    if (!silent) {
      this.isLoading.set(true);
    }

    this.api
      .get<OrdersByStatus>(`/restaurants/${user.restaurantId}/orders/by-status`)
      .subscribe({
        next: (orders) => {
          this.ordersByStatus.set(orders);
          this.lastUpdated.set(new Date());
          this.isLoading.set(false);
        },
        error: () => {
          this.isLoading.set(false);
        },
      });
  }

  get pendingCount(): number {
    return this.ordersByStatus()?.pending.length ?? 0;
  }

  get preparingCount(): number {
    return this.ordersByStatus()?.preparing.length ?? 0;
  }

  get readyCount(): number {
    return this.ordersByStatus()?.ready.length ?? 0;
  }

  refreshOrders(): void {
    this.loadOrders();
  }
}
