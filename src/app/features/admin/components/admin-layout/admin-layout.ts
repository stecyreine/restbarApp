import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';
import { RestaurantService } from '../../../../core/services/restaurant.service';

@Component({
  selector: 'app-admin-layout',
  templateUrl: './admin-layout.html',
  styleUrl: './admin-layout.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive],
})
export class AdminLayoutComponent {
  private readonly authService = inject(AuthService);
  private readonly restaurantService = inject(RestaurantService);

  readonly user = this.authService.user;
  readonly restaurantName = this.restaurantService.restaurantName;
  readonly logoUrl = this.restaurantService.logoUrl;

  logout(): void {
    this.authService.logout();
  }
}
