import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  OnInit,
} from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';
import { RestaurantService } from '../../../../core/services/restaurant.service';
import { RestaurantStats } from '../../../../core/models';
import { AdminLayoutComponent } from '../../components/admin-layout/admin-layout';
import { StatCardComponent } from '../../components/stat-card/stat-card';

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, AdminLayoutComponent, StatCardComponent, DecimalPipe],
})
export class AdminDashboardComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly restaurantService = inject(RestaurantService);

  readonly user = this.authService.user;
  readonly restaurant = this.restaurantService.restaurant;
  readonly isLoading = signal(false);
  readonly stats = signal<RestaurantStats | null>(null);

  ngOnInit(): void {
    this.loadStats();
  }

  loadStats(): void {
    const user = this.user();
    if (!user) return;

    this.isLoading.set(true);
    this.restaurantService.getStats(user.restaurantId).subscribe({
      next: (stats) => {
        this.stats.set(stats);
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
      },
    });
  }

  toggleRestaurantStatus(): void {
    const user = this.user();
    if (!user) return;

    this.restaurantService.toggleOpenStatus(user.restaurantId).subscribe();
  }
}
