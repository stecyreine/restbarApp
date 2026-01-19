import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  OnInit,
  OnDestroy,
} from '@angular/core';
import { Subscription, interval } from 'rxjs';
import { ApiService } from '../../../../core/services/api.service';
import { AuthService } from '../../../../core/services/auth.service';
import { StockDashboardStats, StockOrder } from '../../../../core/models';
import { StockLayoutComponent } from '../../components/stock-layout/stock-layout';

const POLLING_INTERVAL = 30000; // 30 seconds

@Component({
  selector: 'app-stock-dashboard',
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [StockLayoutComponent],
})
export class StockDashboardComponent implements OnInit, OnDestroy {
  private readonly api = inject(ApiService);
  private readonly authService = inject(AuthService);
  private pollingSubscription?: Subscription;

  readonly stats = signal<StockDashboardStats | null>(null);
  readonly pendingOrders = signal<StockOrder[]>([]);
  readonly isLoading = signal(false);
  readonly lastUpdated = signal<Date | null>(null);

  ngOnInit(): void {
    this.loadDashboard();
    this.startPolling();
  }

  ngOnDestroy(): void {
    this.stopPolling();
  }

  private startPolling(): void {
    this.pollingSubscription = interval(POLLING_INTERVAL).subscribe(() => {
      this.loadDashboard(true);
    });
  }

  private stopPolling(): void {
    this.pollingSubscription?.unsubscribe();
  }

  private loadDashboard(silent = false): void {
    const user = this.authService.user();
    if (!user) return;

    if (!silent) {
      this.isLoading.set(true);
    }

    this.api.get<StockDashboardStats>(`/stocks/my/stats`).subscribe({
      next: (stats) => {
        this.stats.set(stats);
      },
    });

    this.api.get<StockOrder[]>(`/stocks/my/orders?status=pending`).subscribe({
      next: (orders) => {
        this.pendingOrders.set(orders);
        this.lastUpdated.set(new Date());
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
      },
    });
  }

  refreshDashboard(): void {
    this.loadDashboard();
  }
}
