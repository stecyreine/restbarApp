import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';
import { RestaurantService } from '../../../../core/services/restaurant.service';

@Component({
  selector: 'app-waiter-layout',
  templateUrl: './waiter-layout.html',
  styleUrl: './waiter-layout.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive],
})
export class WaiterLayoutComponent {
  private readonly authService = inject(AuthService);
  private readonly restaurantService = inject(RestaurantService);

  readonly user = this.authService.user;
  readonly restaurantName = this.restaurantService.restaurantName;

  logout(): void {
    this.authService.logout();
  }
}
