import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  OnInit,
  ApplicationRef,
} from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { AuthService } from '../../../../core/services/auth.service';
import { RestaurantService } from '../../../../core/services/restaurant.service';
import { NotificationService } from '../../../../shared/services/notification.service';
import { AdminLayoutComponent } from '../../components/admin-layout/admin-layout';

@Component({
  selector: 'app-restaurant-settings',
  templateUrl: './restaurant-settings.html',
  styleUrl: './restaurant-settings.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, AdminLayoutComponent],
})
export class RestaurantSettingsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly restaurantService = inject(RestaurantService);
  private readonly notificationService = inject(NotificationService);
  private readonly appRef = inject(ApplicationRef);

  readonly restaurant = this.restaurantService.restaurant;
  readonly isLoading = this.restaurantService.isLoading;
  readonly isSaving = signal(false);
  readonly isUploadingLogo = signal(false);
  readonly logoPreview = signal<string | null>(null);

  readonly settingsForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    primaryColor: ['#c4704f', [Validators.required]],
    address: [''],
    phone: [''],
    email: ['', [Validators.email]],
    currency: ['EUR', [Validators.required]],
    timezone: ['Europe/Paris', [Validators.required]],
  });

  ngOnInit(): void {
    this.loadRestaurant();
  }

  private loadRestaurant(): void {
    const user = this.authService.user();
    if (!user) return;

    this.restaurantService.loadRestaurant(user.restaurantId).subscribe({
      next: (restaurant) => {
        this.settingsForm.patchValue({
          name: restaurant.name,
          primaryColor: restaurant.primaryColor,
          address: restaurant.address || '',
          phone: restaurant.phone || '',
          email: restaurant.email || '',
          currency: restaurant.currency,
          timezone: restaurant.timezone,
        });
        if (restaurant.logoUrl) {
          this.logoPreview.set(restaurant.logoUrl);
        }
        this.appRef.tick();
      },
    });
  }

  onLogoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      this.notificationService.showError('Veuillez sélectionner une image');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      this.notificationService.showError("L'image ne doit pas dépasser 5 Mo");
      return;
    }

    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      this.logoPreview.set(e.target?.result as string);
      this.appRef.tick();
    };
    reader.readAsDataURL(file);

    // Upload logo
    const user = this.authService.user();
    if (!user) return;

    this.isUploadingLogo.set(true);
    this.restaurantService.uploadLogo(user.restaurantId, file).subscribe({
      next: (response) => {
        this.logoPreview.set(response.logoUrl);
        this.isUploadingLogo.set(false);
        this.notificationService.showSuccess('Logo mis à jour');
        this.appRef.tick();
      },
      error: () => {
        this.isUploadingLogo.set(false);
        this.notificationService.showError("Erreur lors de l'upload");
      },
    });
  }

  removeLogo(): void {
    this.logoPreview.set(null);
    // Update restaurant to remove logo
    const user = this.authService.user();
    if (!user) return;

    this.restaurantService
      .updateRestaurant(user.restaurantId, { logoUrl: null })
      .subscribe({
        next: () => {
          this.notificationService.showSuccess('Logo supprimé');
        },
      });
  }

  onSubmit(): void {
    if (this.settingsForm.invalid) {
      this.settingsForm.markAllAsTouched();
      return;
    }

    const user = this.authService.user();
    if (!user) return;

    this.isSaving.set(true);
    const data = this.settingsForm.getRawValue();

    this.restaurantService.updateRestaurant(user.restaurantId, data).subscribe({
      next: () => {
        this.isSaving.set(false);
        this.notificationService.showSuccess('Paramètres enregistrés');
      },
      error: () => {
        this.isSaving.set(false);
        this.notificationService.showError("Erreur lors de l'enregistrement");
      },
    });
  }
}
